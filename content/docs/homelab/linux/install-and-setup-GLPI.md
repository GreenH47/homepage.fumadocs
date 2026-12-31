---
title: Deploy GLPI with Docker Compose and Active Directory
description: Configure Nginx, sync user accounts from Active Directory and set up GLPI for support tickets.
tags: [Docker, Active Directory, Self-hosting]
keywords: ["help desk", "service desk", "ticketing system", "remote support", "RMM"]
---

# GLPI project
[Home - GLPI Project](https://glpi-project.org/) 
[Install GLPI Using Docker Compose | DevOps Compass Guided IT Solutions by Docker Captain](https://www.heyvaldemar.com/install-glpi-using-docker-compose/) 
# installation

```bash
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io
sudo groupadd docker
sudo usermod -aG docker $USER   # log out/in once
mkdir -p ~/glpi-stack && cd ~/glpi-stack
```

create `.mariadb.env`

```

MYSQL_ROOT_PASSWORD=glpiRootP@ss
MYSQL_DATABASE=glpidb
MYSQL_USER=glpiuser
MYSQL_PASSWORD=glpiP@ss
```

create `docker-compose.yml`  

```yaml
version: "3.8"

services:
  db:
    image: mariadb:10.7    # version tested by the GLPI community :contentReference[oaicite:4]{index=4}
    container_name: glpi-db
    env_file: .mariadb.env
    volumes:
      - db_data:/var/lib/mysql
    restart: unless-stopped

  glpi:
    image: diouxx/glpi:latest              # widely used community image :contentReference[oaicite:5]{index=5}
    container_name: glpi-app
    depends_on:
      - db
    environment:
      - TZ=Australia/Melbourne             # adjust as needed
    ports:
      - "8080:80"                          # browse http://<host>:8080
    volumes:
      - glpi_files:/var/www/html/glpi      # keeps plugins & uploads
    restart: unless-stopped

volumes:
  db_data:
  glpi_files:

```

```shell
docker compose up -d          # starts both containers in background
docker compose ps             # confirm healthy state

```

visit `http://192.168.0.153:8080 ` to Initialization the website.  
DB host = `db`, user/password from `.mariadb.env`, database = `glpidb`. 
Default logins / passwords are:

- glpi/glpi for the administrator account
- tech/tech for the technician account
- normal/normal for the normal account
- post-only/postonly for the postonly account


# nginx config

`sudo nano /etc/nginx/sites-available/ticket` 

```
server {
    listen 80;
    server_name ticket.greenhuang.local;

    # forward every request to GLPI container on the same host
    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # optional: basic security hardening
    add_header X-Frame-Options SAMEORIGIN;
    add_header X-Content-Type-Options nosniff;
}

```

```bash
sudo ln -s /etc/nginx/sites-available/ticket /etc/nginx/sites-enabled/

sudo nginx -t              # syntax check

sudo systemctl reload nginx
```

![GLPI 20250528](https://s3.greenhuang.com/docs/GLPI-20250528.png)

# setup
```
greenhuang
xVK3UhFrc2jzsFj
```
![GLPI 20250528 1](https://s3.greenhuang.com/docs/GLPI-20250528-1.png)

#  Synchronize User Accounts from Active Directory to GLPI

[GLPI linked with Active Directory / English support / Forum GLPI-Project](https://forum.glpi-project.org/viewtopic.php?id=172754)

![GLPI 20250528 2](https://s3.greenhuang.com/docs/GLPI-20250528-2.png)
![GLPI 20250528 3](https://s3.greenhuang.com/docs/GLPI-20250528-3.png)
follow this video setup  
[GLPI - How to Import / Synchronize User Accounts from Active Directory to GLPI - YouTube](https://www.youtube.com/watch?v=iYvkrIeJ-z0)   
```
Note: Replace the highlighted orange information with your own details

	Connection Filter: 
			(&(objectCategory=person)(objectclass=user))
		or

			(&(objectClass=user)(objectCategory=person)(!(userAccountControl:1.2.840.113556.1.4.803:=2)))

	BaseDN: ou=departments,dc=ttc,dc=local

	RootDN: glpi_sync@ttc.local

	Login Field: samaccountname

	Synchronization Filed: objectguid
```

![GLPI 20250528 4](https://s3.greenhuang.com/docs/GLPI-20250528-4.png)
![GLPI 20250528 5](https://s3.greenhuang.com/docs/GLPI-20250528-5.png)

import user from current AD  
![GLPI 20250528 7](https://s3.greenhuang.com/docs/GLPI-20250528-7.png)
![GLPI 20250528 8](https://s3.greenhuang.com/docs/GLPI-20250528-8.png)
![GLPI 20250528 10](https://s3.greenhuang.com/docs/GLPI-20250528-10.png)
![GLPI 20250528 9](https://s3.greenhuang.com/docs/GLPI-20250528-9.png)

# Ticketing system

A support ticket gives the next technician enough information to pick up a problem and tells the person who reported it how to check the fix.

For example, a warehouse PC prints two labels for every order. The second label is always blank. Here’s how to track the issue in GLPI.

1. **Log the impact.** Use a title such as “Packing station 2 skips every second label”. Record the printer, when the problem started and whether another station can still print orders.
2. **Assign the ticket.** Send it to desktop support. Ask the operator to press the printer’s feed button once. If it advances one label, compare the print settings on the affected PC with those on a working PC. If it skips a label here too, start with the [printer and label stock](../hardware/label-printer-skips-labels.md).

![GLPI 20250528 11](https://s3.greenhuang.com/docs/GLPI-20250528-11.png)

## Remote support with Atera and Splashtop

At packing station 2, the printer feeds one label at a time but skips every second label when printing from the PC. A remote session lets desktop support compare the PC’s settings with the label roll while the operator stays at the printer.

Use Atera, the remote monitoring and management (RMM) tool, to match the PC to the asset in the ticket. Agree on a time with the operator, ask them to close customer records and get their permission before starting a Splashtop session.

Compare the label height in the printer preferences with the actual roll. Suppose the driver is set to 100 mm and the labels are 50 mm high. Record the original setting, change the height to 50 mm and print three numbered test labels. The operator can see something the remote session can’t show — whether **1, 2 and 3** came out on consecutive labels.

End the session and record the result in GLPI. A useful solution entry would read “Changed the label height from 100 mm to 50 mm on packing station 2. The operator confirmed three consecutive labels and a successful order print.” Close the ticket after confirmation. If the test fails, keep the ticket open and compare the application’s template with the driver settings.
