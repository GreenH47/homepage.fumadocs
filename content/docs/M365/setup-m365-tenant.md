---
title: Set up a Microsoft 365 tenant, custom domain and mailboxes
description: Compare Microsoft 365 (M365) plans, verify a custom domain and use Exchange Online PowerShell to create shared mailboxes and grant access.
tags: [Microsoft 365, Exchange Online]
keywords: ["business email setup", "connect a domain", "shared inbox"]
---

My Microsoft 365 setup uses one sign-in and separate shared mailboxes for billing, service accounts and newsletters. This note covers the plan comparison, domain verification and mailbox permissions. I’ve kept the [M365 access and email security settings](./m365-tenant-security.md) in a separate note.

# Choose a Microsoft 365 plan [#get-stared]

I compared Exchange Online Plan 1 with Business Basic without Teams. The prices below are from my setup. Check [Microsoft’s Australian business plans](https://www.microsoft.com/en-au/microsoft-365/business/no-teams-plans-and-pricing) for current pricing.

![setup m365 tenant 1772970124322](https://s3.greenhuang.com/docs/setup-m365-tenant-1772970124322.png)

![setup m365 tenant 1772970127704](https://s3.greenhuang.com/docs/setup-m365-tenant-1772970127704.png)

## Plan comparison

| Feature                | Exchange Online Plan 1 | Business Basic (no Teams)                |
| ---------------------- | ---------------------- | ---------------------------------------- |
| Email hosting          | ✔                      | ✔                                        |
| Mailbox size           | 50 GB                  | 50 GB                                    |
| Shared mailboxes       | ✔                      | ✔                                        |
| Outlook Web            | ✔                      | ✔                                        |
| Custom domain email    | ✔                      | ✔                                        |
| **OneDrive storage**   | ✘                      | ✔ 1 TB                                   |
| **SharePoint**         | ✘                      | ✔                                        |
| **Office Web Apps**    | ✘                      | ✔ Word/Excel/PowerPoint online           |
| **Microsoft Teams**    | optional               | optional / removed in “no Teams” version |
| **Collaboration apps** | ✘                      | ✔ Planner, Forms, etc.                   |
| Cost annually          | A$72.00                | A$79.00                                  |

# Connect a custom domain to Microsoft 365 [#connect-a-custom-domain-to-microsoft]

To connect a custom domain to Microsoft 365, first add the domain in the Microsoft 365 admin center. Go to **Admin Center → Settings → Domains → Add domain**, enter the domain name, and follow the verification step. Microsoft will provide a TXT record that must be added to your DNS provider to confirm ownership of the domain. Once the verification record is detected, the domain becomes available in the tenant.  
[Connect Your Domain by Adding DNS Records - Microsoft 365 admin \| Microsoft Learn](https://learn.microsoft.com/en-us/microsoft-365/admin/get-help-with-domains/create-dns-records-at-any-dns-hosting-provider?view=o365-worldwide&utm_source=chatgpt.com&tabs=domain-connect)  
![setup m365 tenant 1773026448187](https://s3.greenhuang.com/docs/setup-m365-tenant-1773026448187.png)

after add the domain with `spf` & `dkim` record automatic. we need manually add `dmarc` in dns portal as a`txt` record name is `_dmarc`
```
v=DMARC1; p=quarantine; pct=100; rua=mailto:dmarc@yourdomain.com
```
![setup m365 tenant 1773026735574](https://s3.greenhuang.com/docs/setup-m365-tenant-1773026735574.png)

and then use this website [DMARC Domain Checker - dmarcian](https://dmarcian.com/domain-checker/)   to validate your record  
![setup m365 tenant 1773026836342](https://s3.greenhuang.com/docs/setup-m365-tenant-1773026836342.png)

Once SPF, DKIM, and DMARC are configured and DNS changes propagate, your Microsoft 365 tenant will be able to send and receive authenticated email using the custom domain with improved security and deliverability.

![setup m365 tenant 1773035468805](https://s3.greenhuang.com/docs/setup-m365-tenant-1773035468805.png)
# Tenant layout
A Microsoft 365 tenant should use a clear mailbox structure so different types of emails are separated and easy to manage. Instead of using a single mailbox for everything, Microsoft 365 commonly uses **one licensed user mailbox for login and several shared mailboxes for role-based email addresses**. Shared mailboxes allow multiple users to access and send email from a common address such as support@ or info@ without creating separate user accounts  
[About Shared Mailboxes in Microsoft 365 - Microsoft 365 admin \| Microsoft Learn](https://learn.microsoft.com/en-us/microsoft-365/admin/email/about-shared-mailboxes?view=o365-worldwide&utm_source=chatgpt.com)  

```
Tenant
│
├─ Admin accounts
│   ├─ admin@domain       --- global admin
│   └─ breakglass@domain  --- backup global admin
│
├─ User accounts
│   └─ username@domain   --- Main login & communication mailbox
│
├─ Shared mailboxes
│   ├─ accounts@domain   --- Used for registering services
│   ├─ billing@domain   --- financial communication energy bills
│   ├─ m365@domain   --- Microsoft tenant notifications
│   └─ news@domain   --- newsletters, subscriptions, and marketing

```

![setup m365 tenant 1773030476172](https://s3.greenhuang.com/docs/setup-m365-tenant-1773030476172.png)

## use PowerShell to create mailbox and grant access

```powershell
# Install module if needed  
Install-Module ExchangeOnlineManagement  
  
# Connect to Exchange Online  
Connect-ExchangeOnline

# ---------------------------  
# VARIABLES  
# ---------------------------
$domain = "domain"
# user that need to assign access
$user = "username@$domain.com"


# Shared mailbox list
$mailboxes = @(
    "accounts",
    "billing",
    "m365",
    "news"
)

# ---------------------------
# CREATE SHARED MAILBOXES
# ---------------------------

foreach ($mb in $mailboxes) {

    $address = "$mb@$domain"

    New-Mailbox -Shared `
        -Name $mb `
        -DisplayName $mb `
        -PrimarySmtpAddress $address

}

# ---------------------------
# PERMISSIONS + SENT ITEMS
# ---------------------------

foreach ($mb in $mailboxes) {

    $address = "$mb@$domain"

    # Grant Full Access
    Add-MailboxPermission `
        -Identity $address `
        -User $user `
        -AccessRights FullAccess `
        -InheritanceType All `
        -AutoMapping $true

    # Grant Send As
    Add-RecipientPermission `
        -Identity $address `
        -Trustee $user `
        -AccessRights SendAs `
        -Confirm:$false

    # Enable copy of sent items when sending as the shared mailbox
    Set-Mailbox `
        -Identity $address `
        -MessageCopyForSendAsEnabled $true `
        -MessageCopyForSentAsEnabled $true
}

Write-Host "Shared mailbox setup completed."
```

