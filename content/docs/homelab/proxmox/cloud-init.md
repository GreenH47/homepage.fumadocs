---
title: Provision Proxmox VMs with cloud-init
description: Automate Ubuntu VM setup with a reusable 26.04 cloud-init template on Proxmox VE, then verify SSH keys, DHCP and the guest agent on a fresh clone.
tags: [Proxmox, Linux, Automation]
keywords: ["golden image", "ubuntu template", "vm provisioning", "clone ubuntu", "first boot configuration"]
---

I wanted to bring up Ubuntu VMs without repeating the installer and the same account setup every time. I used an Ubuntu cloud image, a Proxmox cloud-init drive and a reusable configuration file for the first boot.

The [VM console output](#vm-validation) shows cloud-init finishing its final stage and Ubuntu reaching the login prompt.

The important choice comes [before the first boot](#clone-the-template). Leave VM `401` powered off if you want to clone it. Boot the clone to [check the result](#vm-validation). The console output in my original single-VM test came from `401` itself.

# Preparation [#perparation]

## Download the Ubuntu cloud image [#download-cloud-image]

On the Proxmox host, download the preinstalled image to the local ISO directory.

```bash
cd /var/lib/vz/template/iso/
wget https://cloud-images.ubuntu.com/releases/26.04/release/ubuntu-26.04-server-cloudimg-amd64.img
```

## Generate an SSH key [#generate-ssh-key]

Run these commands on the Windows workstation. Only the public key (`.pub`) goes into the VM configuration. Replace `C:\Users\huang` with your profile directory. Use a new filename if the key already exists. Anyone with access to the private key can run passwordless sudo in these clones.

```powershell
mkdir C:\Users\huang\.ssh\pve-vms

ssh-keygen -t rsa -b 4096 -f C:\Users\huang\.ssh\pve-vms\pve-vm-key

```


# Step-by-Step Provisioning in Proxmox

## Create a VM (no installer disk)

On the Proxmox host, check `qm list` and `pvesm status`. Confirm your CPU supports the selected model and your bridge has access to DHCP.

I used VM ID `401`, the `vmbr1` bridge and `local-zfs` storage. Choose a free ID and substitute your bridge, DNS servers and storage throughout the example.

```bash
qm create 401 \
  --name ubuntu-2604-template \
  --ostype l26 \
  --machine q35 \
  --cpu x86-64-v3 \
  --cores 2 \
  --memory 2048 \
  --scsihw virtio-scsi-single \
  --agent enabled=1 \
  --serial0 socket \
  --vga serial0 \
  --net0 virtio,bridge=vmbr1 \
  --ipconfig0 ip=dhcp \
  --nameserver "192.168.1.3 1.1.1.1"

```

For comparison, this is the configuration **after** attaching and resizing the disk in the next step.
```text fold="Show the disk configuration from my lab"
root@pve02:/var/lib/vz/template/iso# cat /etc/pve/qemu-server/401.conf

root@pve02:/var/lib/vz/snippets# qm config 401
agent: enabled=1
boot: order=scsi0
bootdisk: scsi0
cores: 2
cpu: x86-64-v3
ipconfig0: ip=dhcp
machine: q35
memory: 2048
meta: creation-qemu=11.0.3,ctime=1791372215
name: ubuntu-2604-template
net0: virtio=BC:24:11:F9:00:7F,bridge=vmbr1
ostype: l26
scsi0: local-zfs:vm-401-disk-0,discard=on,iothread=1,size=32G,ssd=1
scsihw: virtio-scsi-single
serial0: socket
smbios1: uuid=6c71f7bd-e756-4b71-838a-040b4b74ef3e
vga: serial0
vmgenid: a4dd61a8-3c4e-4e8e-97ce-793e7a4b7d89


```

## Import the cloud image
Import the disk on the Proxmox host and check the volume ID printed by the command.

```shell
qm importdisk 401 /var/lib/vz/template/iso/ubuntu-26.04-server-cloudimg-amd64.img local-zfs
```

My disk was `local-zfs:vm-401-disk-0`. Attach the imported volume as `scsi0` and make it the boot disk.

```shell
qm set 401 --scsi0 local-zfs:vm-401-disk-0,discard=on,iothread=1,ssd=1
qm set 401 --boot order=scsi0

# Check the current size first. Only grow a disk smaller than 32 GiB.
qm config 401
qm disk resize 401 scsi0 32G
```



## Create a **cloud-config** script to install packages

Enable **Snippets** under **Datacenter → Storage → local**. The `pvesm set` example below replaces the content list. Use it only if the list includes every type you need to keep. For migration, [make the snippet available on each target node](https://pve.proxmox.com/wiki/Cloud-Init_Support).

```shell
mkdir -p /var/lib/vz/snippets

pvesm set local --content iso,vztmpl,backup,snippets

nano /var/lib/vz/snippets/ubuntu-2604.yaml
```

I checked the saved file on the host with this command.

```text
root@pve02:/var/lib/vz/snippets# cat /var/lib/vz/snippets/ubuntu-2604.yaml
```

Start the file with `#cloud-config`. Replace the placeholder with your single public key line. My lab used the fixed hostname `ubuntu`. For multiple clones, omit that line so each VM can use the hostname from Proxmox metadata.

**The Snap removal and cleanup commands are optional.** They purge packages and delete local data. On a stock image, you can end `runcmd` after enabling the guest agent. Review every path, including the home directory, before using my cleanup steps.

```yaml
#cloud-config

hostname: ubuntu
manage_etc_hosts: true

users:
  - name: greenhuang
    groups:
      - sudo
    shell: /bin/bash
    sudo: ALL=(ALL) NOPASSWD:ALL
    ssh_authorized_keys:
      - <ssh-public-key>


ssh_pwauth: false

package_update: true
package_upgrade: true

packages:
  - qemu-guest-agent
  - curl
  - wget
  - vim
  - git
  - htop

timezone: Australia/Melbourne

runcmd:
  # Enable Proxmox QEMU Guest Agent
  - systemctl enable --now qemu-guest-agent

  # Remove all installed Snap packages
  - |
    if command -v snap >/dev/null 2>&1; then
      snap list | awk 'NR>1 {print $1}' | xargs -r -n1 snap remove --purge || true
    fi

  # Remove snapd itself
  - apt-get purge -y snapd

  # Remove leftover Snap directories
  - rm -rf /snap
  - rm -rf /var/snap
  - rm -rf /var/lib/snapd
  - rm -rf /home/greenhuang/snap

  # Prevent snapd being installed again accidentally
  - |
    cat >/etc/apt/preferences.d/nosnap.pref <<'EOF'
    Package: snapd
    Pin: release a=*
    Pin-Priority: -10
    EOF

  # Cleanup
  - apt-get autoremove -y
  - apt-get clean

```

## Attach that cloud-config to your VM

The `user=` override replaces Proxmox’s generated user data. Changes to the SSH key in the Proxmox UI won’t update this file. The network data still comes from `ipconfig0`.

```shell
qm set 401 --cicustom "user=local:snippets/ubuntu-2604.yaml"

qm set 401 --ide2 local-zfs:cloudinit

# Check the resolved snippet path
pvesm path local:snippets/ubuntu-2604.yaml
```

My host returned the local path.

```text
root@pve02:/var/lib/vz/snippets# pvesm path local:snippets/ubuntu-2604.yaml
/var/lib/vz/snippets/ubuntu-2604.yaml
```


## Add the cloud-init drive in the UI [#optional-add-the-cloud-init-drive]

Skip this step if you already added the drive with `qm set 401 --ide2`. In the VM’s **Hardware** tab, select **Add → CloudInit Drive**, choose the storage pool and click **Add**.

![cloud init 1771157306150](https://s3.greenhuang.com/docs/cloud-init-1771157306150.png)


## Check snippet storage [#create-snippets-storage]

Confirm that the local storage allows snippets and that the YAML file is in `/var/lib/vz/snippets`.
![cloud init 1771161717760](https://s3.greenhuang.com/docs/cloud-init-1771161717760.png)


## Check the VM configuration [#vm-conf-template]
```shell
root@pve02:/var/lib/vz/snippets# qm config 401

agent: enabled=1
boot: order=scsi0
bootdisk: scsi0
cicustom: user=local:snippets/ubuntu-2604.yaml
cores: 2
cpu: x86-64-v3
ide2: local-zfs:vm-401-cloudinit,media=cdrom
ipconfig0: ip=dhcp
machine: q35
memory: 2048
meta: creation-qemu=11.0.3,ctime=1791372215
name: ubuntu-2604-template
nameserver: 192.168.1.3 1.1.1.1
net0: virtio=BC:24:11:F9:00:7F,bridge=vmbr1
ostype: l26
scsi0: local-zfs:vm-401-disk-0,discard=on,iothread=1,size=32G,ssd=1
scsihw: virtio-scsi-single
serial0: socket
smbios1: uuid=6c71f7bd-e756-4b71-838a-040b4b74ef3e
vga: serial0
vmgenid: a4dd61a8-3c4e-4e8e-97ce-793e7a4b7d89

```

## Dry run
`qm cloudinit dump 401 user` shows [what Proxmox would generate](https://github.com/proxmox/pve-docs/blob/master/qm-cloud-init.adoc). Seeing `users: [default]` there doesn’t tell you whether cloud-init will create `greenhuang`. Check `cicustom` in `qm config 401` and read the referenced file directly.

```bash
snippet=$(pvesm path local:snippets/ubuntu-2604.yaml)
cat "$snippet"
```

Compare the user and SSH key with your public key. On a machine with cloud-init installed, you can also [validate a copy of the YAML](https://docs.cloud-init.io/en/latest/howto/debug_user_data.html) with `cloud-init schema -c ubuntu-2604.yaml --annotate`.

This was the generated user data in my lab.

```bash
root@pve02:/var/lib/vz/snippets# qm cloudinit dump 401 user

#cloud-config
hostname: ubuntu-2604-template
manage_etc_hosts: true
fqdn: ubuntu-2604-template
chpasswd:
  expire: False
users:
  - default
package_upgrade: true
```

Check the network data generated by Proxmox. Compare the MAC address with `net0`, then check DHCP and the DNS servers.

```bash
root@pve02:/var/lib/vz/snippets# qm cloudinit dump 401 network

version: 1
config:
    - type: physical
      name: eth0
      mac_address: 'bc:24:11:f9:00:7f'
      subnets:
      - type: dhcp4
    - type: nameserver
      address:
      - '192.168.1.3'
      - '1.1.1.1'
      search:
      - 'greenhuang.local'
```


## Clone the template

For a reusable Ubuntu VM template, convert **only the new, unbooted VM**. Check that `402` is free. A full clone needs space for its own disk and still references the shared YAML file.

```bash
qm template 401
qm clone 401 402 --name ubuntu-lab-01 --full 1
qm config 402
qm cloudinit update 402
qm start 402
qm terminal 402
```

Repeat the clone step with a new ID and name for each VM. If you only need one VM, skip conversion and cloning. Use `qm cloudinit update 401`, `qm start 401` and `qm terminal 401` instead.

# VM validation

My original single-VM test used `401`. If you cloned the template, leave `401` powered off and check the console of `402` instead.

```text
root@pve02:/var/lib/vz/snippets# qm cloudinit update 401
generating cloud-init ISO

root@pve02:/var/lib/vz/snippets# qm start 401
generating cloud-init ISO

# boot up from cloud-init
root@pve02:/var/lib/vz/snippets# qm terminal 401
starting serial terminal on interface serial0 (press Ctrl+O to exit)
***
[  OK  ] Finished cloud-final.service - Cloud-init: Final Stage.
[  OK  ] Reached target cloud-init.target - Cloud-init target.
 
ubuntu login: 


```

If the settings look wrong, compare the [generated configuration](#dry-run) with the YAML file before retrying. Press `Ctrl+O` to leave the terminal. A login prompt alone doesn’t confirm that the SSH key works.

Find the clone’s IP from its DHCP lease using the MAC address in `qm config 402`. On Windows, replace the example address with that lease and verify the host key before accepting it.

```powershell
ssh -i "$HOME\.ssh\pve-vms\pve-vm-key" greenhuang@192.0.2.42
```

Inside Ubuntu, check the result of the first boot.

```bash
cloud-init status --wait --long
sudo cloud-init schema --system
whoami
ip -brief address
getent hosts archive.ubuntu.com
systemctl is-active qemu-guest-agent
```

| Check | Expected result | Where to look if it fails |
| --- | --- | --- |
| First boot | Cloud-init finishes without errors | Check `/var/log/cloud-init-output.log` for package failures and `/var/log/cloud-init.log` for configuration errors. |
| SSH | The key signs in as `greenhuang` | Compare the public key and indentation in the [snippet](#dry-run). Password login is disabled. |
| Network | The guest has a lease and resolves the Ubuntu archive | Check the bridge, DHCP scope and DNS settings. |
| Guest agent | The service reports `active` | Confirm `agent: enabled=1` in Proxmox and check package installation in the guest. |

After fixing first-boot user data, test a fresh clone. Rebooting an existing guest can leave tasks that only run once untouched.

## References

- [Proxmox VE cloud-init support](https://pve.proxmox.com/wiki/Cloud-Init_Support)
- [Automating VM provisioning with Proxmox cloud-init](https://www.virtualizationhowto.com/2025/10/proxmox-cloud-init-made-easy-automating-vm-provisioning-like-the-cloud/)
- [Proxmox cloud-init setup and troubleshooting video](https://www.youtube.com/watch?v=09Zp0247F0U)

