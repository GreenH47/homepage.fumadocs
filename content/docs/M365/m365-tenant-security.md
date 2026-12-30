---
title: Microsoft 365 tenant security for admin access and email
description: Review Microsoft 365 (M365) tenant security settings for Entra ID, Exchange Online PowerShell, external forwarding, sender warnings and audit logs.
tags: [Microsoft 365, Exchange Online, Security]
keywords: ["block automatic forwarding", "tenant hardening", "external sender warning"]
---

After [setting up my Microsoft 365 tenant and mailboxes](./setup-m365-tenant.md), I reviewed who needed admin tools, blocked automatic forwarding to external addresses and added a warning for external mail.

The screenshots show the [outbound forwarding policy](#block-email-auto-forwarding-to-external-domain) and the [warning banner](#html-banner-for-external-email). To check the mail flow, send a test message from an external account and confirm that the warning appears in the recipient’s inbox.

- [Check PowerShell access](#block-from-cli) with a test account and keep a separate admin session open.
- [Test automatic forwarding](#block-email-auto-forwarding-to-external-domain) with a harmless message and a mailbox you control.
- Choose [Outlook’s external tag](#set-external-email-tagging) or a [mail flow banner](#html-banner-for-external-email), then compare an internal message with an external one.

I used [AdminDroid’s Microsoft 365 security checklist](https://blog.admindroid.com/essential-microsoft-365-security-best-practices-checklist-to-stay-alerted/) as a starting point.


# Review Microsoft Entra ID access [#restrict-user-access-to-azure-adentra-id]

## Limit access to the admin portal [#block-from-gui]
[Restrict User Access to Azure AD to Prevent Data Exposure](https://blog.admindroid.com/restrict-user-access-to-azure-ad-to-prevent-data-exposure/)  

1. Sign in to the Microsoft Entra admin center and open **Users → User settings**.
2. Set **Restrict access to Microsoft Entra administration portal** to **Yes**.
3. Select **Save**.

![m365 tenant security 1773046419220](https://s3.greenhuang.com/docs/m365-tenant-security-1773046419220.png)

This limits which admin pages ordinary users can open. Their underlying directory permissions still apply. Microsoft explains the [scope of the portal restriction](https://learn.microsoft.com/en-us/entra/fundamentals/users-default-permissions).

## Review PowerShell access [#block-from-cli]
[How to Block access to Exchange Online PowerShell - o365info](https://o365info.com/block-access-exchange-online-powershell/)  

### Install and connect Microsoft Graph PowerShell

To see which tenant and client are in use, start with the authentication module and a delegated sign-in. This check only needs `User.Read`. Use a test account in the lab tenant.

```powershell
Install-Module Microsoft.Graph.Authentication -Scope CurrentUser
Connect-MgGraph -Scopes "User.Read" -ContextScope Process
Get-MgContext | Format-List Account,TenantId,AppName,ClientId,Scopes
Disconnect-MgGraph
```

Check the [connection context](https://learn.microsoft.com/en-us/powershell/module/microsoft.graph.authentication/get-mgcontext) before changing an application. The tenant ID identifies the directory. The client ID identifies the application that requested access.

**Original lab connection.** The following scopes permit directory, group and application changes. Keep this historical example separate from the read-only session above. The account checks below don’t need these Graph write permissions.

```powershell fold="Original lab example · Graph connection with write permissions (reference only)"
Install-Module Microsoft.Graph -Force

Connect-MgGraph -Scopes "Directory.ReadWrite.All", "Group.ReadWrite.All", "Application.ReadWrite.All"

```

### Block access to Exchange Online PowerShell

To control whether an account can connect to Exchange Online PowerShell, use [Exchange’s per-user setting](https://learn.microsoft.com/en-us/powershell/exchange/disable-access-to-exchange-online-powershell). Exchange roles still determine which commands it can run.

Use a separate Exchange administrator to run these commands. Replace the address with a disposable **non-admin** mailbox. First confirm the test user can connect from a fresh PowerShell window, then disconnect it.

```powershell
Install-Module ExchangeOnlineManagement -Scope CurrentUser
Connect-ExchangeOnline
$testUser = 'lab-user@example.com'
$before = Get-User -Identity $testUser -ErrorAction Stop
$before | Format-List UserPrincipalName,EXOModuleEnabled
```

If the flag is missing or set to `False`, stop here. If it’s `True`, keep this admin window open and change only the test account.

```powershell
Set-User -Identity $testUser -EXOModuleEnabled $false -ErrorAction Stop
Get-User -Identity $testUser | Format-List EXOModuleEnabled
```

Check for `False`. In a fresh window, try `Connect-ExchangeOnline` as the test user again. Expect the connection to fail. Confirm the account and tenant before attributing a sign-in failure to the setting. Never pipe the entire directory to `Set-User` for this test.

Restore the original state in the admin window, check the flag and repeat the sign-in test.

```powershell
Set-User -Identity $testUser -EXOModuleEnabled $before.EXOModuleEnabled
Get-User -Identity $testUser | Format-List EXOModuleEnabled
```

**Original enterprise application experiment.** The steps below record how I tested group assignments. They affect a different control from the per-user flag. Don’t run them as a second step. Check for an existing enterprise application first and review required access before enforcing assignment. The group is a snapshot of role members and won’t follow later role changes.

I used `New-MgGroup` to create a security group for the Exchange Online PowerShell experiment.
```powershell fold="Original lab example · Exchange group (reference only)"
$group = New-MgGroup `
 -DisplayName "EXO-PowerShell-Admins" `
 -MailEnabled:$false `
 -SecurityEnabled:$true `
 -MailNickname "exo-powershell-admins" `
 -Description "Users allowed to access Exchange Online PowerShell"
 
# validate
$group
```

I looked up the Global Administrator role in the lab tenant.

```powershell fold="Original lab example · Directory role (reference only)"
$role = Get-MgDirectoryRole | Where-Object {$_.DisplayName -eq "Global Administrator"}

$role

# If the role is not activated:
Enable-MgDirectoryRole -DirectoryRoleTemplateId `
 (Get-MgDirectoryRoleTemplate | Where {$_.DisplayName -eq "Global Administrator"}).Id
```

The loop added the role members returned by that lookup to the group.

```powershell fold="Original lab example · Group members (reference only)"
$admins = Get-MgDirectoryRoleMember -DirectoryRoleId $role.Id

foreach ($admin in $admins) {
    New-MgGroupMember -GroupId $group.Id -DirectoryObjectId $admin.Id
}
```

Check the members added to the **EXO PowerShell group** in **Entra ID → Groups → All groups** or **Microsoft 365 admin center → Teams & groups → Active teams & groups → Security**.
![m365 tenant security 1773049041774](https://s3.greenhuang.com/docs/m365-tenant-security-1773049041774.png)


My test used [New-MgServicePrincipal](https://learn.microsoft.com/en-us/powershell/module/microsoft.graph.applications/new-mgserviceprincipal) with client ID `fb78d390-0c51-40cd-8e17-fdbfab77341b` for Microsoft Exchange REST API Based PowerShell. This sample assumes a new service principal and sets the assignment requirement before adding the group. That order risks interrupting access. Use the per-account check above for this task.

```powershell fold="Original lab example · Exchange application assignment (reference only)"
$ServicePrincipal = New-MgServicePrincipal -Appid "fb78d390-0c51-40cd-8e17-fdbfab77341b"

# validate
Get-MgServicePrincipal -ServicePrincipalId $ServicePrincipal.Id | Format-Table DisplayName, Id, AppId

# set the -AppRoleAssignmentRequired to true.
Update-MgServicePrincipal -ServicePrincipalId $ServicePrincipal.Id -AppRoleAssignmentRequired:$true

# assign an app role to the service principal.
New-MgServicePrincipalAppRoleAssignment -ServicePrincipalId $ServicePrincipal.Id -AppRoleId ([Guid]::Empty.ToString()) -ResourceId $ServicePrincipal.Id -PrincipalId $Group.Id
```

Review assignments under **Microsoft Entra ID → Enterprise applications → Microsoft Exchange REST API Based PowerShell → Users and groups**.
![m365 tenant security 1773050028704](https://s3.greenhuang.com/docs/m365-tenant-security-1773050028704.png)

I checked the connection with `ExchangeOnlineManagement`.
```powershell fold="Original lab example · Exchange sign-in (reference only)"
Install-Module -Name ExchangeOnlineManagement

import-module exchangeonlinemanagement

Connect-ExchangeOnline
```
![m365 tenant security 1773050299714](https://s3.greenhuang.com/docs/m365-tenant-security-1773050299714.png)

![m365 tenant security 1773050375529|652x526](https://s3.greenhuang.com/docs/m365-tenant-security-1773050375529.png)

### Restrict access to Microsoft Graph PowerShell [#block-access-to-microsoft-graph-powershell-access]

**Correction.** The [Microsoft Graph resource ID](https://learn.microsoft.com/en-us/graph/tutorials/dotnet-app-only) `00000003-0000-0000-c000-000000000000` identifies the API. Don’t create or change that service principal to restrict a PowerShell client.

1. Follow Microsoft’s [custom Graph PowerShell application instructions](https://learn.microsoft.com/en-us/powershell/microsoftgraph/authentication-commands) to register a single-tenant public client with the required redirect URIs.
2. Find the new enterprise application by its **Application (client) ID**. Assign a test user under **Users and groups** and set **Assignment required?** to **Yes** under **Properties**.
3. In a new session, use the registration’s IDs and check that `ClientId` matches. Repeat with an unassigned ordinary user, who should be denied access to this client.

```powershell
Connect-MgGraph -ClientId '<client-id>' -TenantId '<tenant-id>' -Scopes 'User.Read' -ContextScope Process
Get-MgContext | Format-List Account,TenantId,ClientId,Scopes
Disconnect-MgGraph
```

This limits sign-in to the dedicated client. Other clients, including the default Graph PowerShell app, have their own permissions and assignments.

**Original lab notes for reference only.** The examples below mix up Azure PowerShell, the Graph PowerShell client and the Graph API. The group name does not identify a client. Do not run the service principal or assignment commands below.

```powershell fold="Original lab example · Graph permissions (reference only)"
# -----------------------------------------------------------
# Connect to Microsoft Graph with required permissions
# -----------------------------------------------------------
Connect-MgGraph -Scopes `
"Directory.ReadWrite.All",
"Application.ReadWrite.All",
"Group.ReadWrite.All",
"RoleManagement.Read.Directory"
```
 
My lab group was called `Azure-PowerShell-Admins`. I selected Global Administrators for the experiment.
```powershell fold="Original lab example · Azure PowerShell group (reference only)"
$Group = New-MgGroup `
 -DisplayName "Azure-PowerShell-Admins" `
 -MailEnabled:$false `
 -SecurityEnabled:$true `
 -MailNickname "azure-powershell-admins" `
 -Description "Users allowed to run Azure PowerShell"

```
  
```powershell fold="Original lab example · Role lookup (reference only)"
# -----------------------------------------------------------
# STEP 2
# Get Global Administrator role from Entra ID
# -----------------------------------------------------------
$Role = Get-MgDirectoryRole | Where-Object {$_.DisplayName -eq "Global Administrator"}

```

This loop copied the role members into the Azure PowerShell group.

```powershell fold="Original lab example · Role members (reference only)"
$Admins = Get-MgDirectoryRoleMember -DirectoryRoleId $Role.Id

foreach ($Admin in $Admins) {
    New-MgGroupMember `
        -GroupId $Group.Id `
        -DirectoryObjectId $Admin.Id
}

```

![m365 tenant security 1773051396080](https://s3.greenhuang.com/docs/m365-tenant-security-1773051396080.png)

**Incorrect target in my original test.** The command below references the Graph resource. Use the dedicated client described above.
```powershell fold="Original lab example · Incorrect service principal (reference only)"

$ServicePrincipal = New-MgServicePrincipal `
 -AppId "00000003-0000-0000-c000-000000000000"

```
  
```powershell fold="Original lab example · Service principal lookup (reference only)"
# -----------------------------------------------------------
# STEP 6
# Validate the service principal creation
# -----------------------------------------------------------
Get-MgServicePrincipal `
 -ServicePrincipalId $ServicePrincipal.Id |
 Format-Table DisplayName, Id, AppId

```
  
```powershell fold="Original lab example · Incorrect assignment requirement (reference only)"
# -----------------------------------------------------------
# STEP 7
# Require assignment for the application
# This blocks everyone from using Azure PowerShell
# unless explicitly assigned
# -----------------------------------------------------------
Update-MgServicePrincipal `
 -ServicePrincipalId $ServicePrincipal.Id `
 -AppRoleAssignmentRequired:$true

```
  
```powershell fold="Original lab example · Incorrect group assignment (reference only)"
# -----------------------------------------------------------
# STEP 8
# Assign the allowed group to the application
# Only members of Azure-PowerShell-Admins can authenticate
# -----------------------------------------------------------
New-MgServicePrincipalAppRoleAssignment `
 -ServicePrincipalId $ServicePrincipal.Id `
 -AppRoleId ([Guid]::Empty.ToString()) `
 -ResourceId $ServicePrincipal.Id `
 -PrincipalId $Group.Id

```

# Block automatic email forwarding to external domains [#block-email-auto-forwarding-to-external-domain]
1. Go to the [Microsoft Defender portal](https://learn.microsoft.com/en-us/defender-office-365/outbound-spam-policies-external-email-forwarding) > **Email & collaboration** > **Policies & rules** > **Threat policies** > **Anti-spam**.
2. Edit the **Anti-spam outbound policy (Default)**.
3. Under **Automatic forwarding rules**, choose **Off – Forwarding is disabled** and save. Check whether a higher-priority custom policy covers the test mailbox.

![m365 tenant security 1773052777217](https://s3.greenhuang.com/docs/m365-tenant-security-1773052777217.png)

**Verify the block.** In a test mailbox, create a temporary inbox rule that forwards only messages with a unique test subject to an external address you control. Send that subject from an internal mailbox. Confirm local delivery, check the sender’s failure report for [`5.7.520`](https://learn.microsoft.com/en-us/defender-office-365/outbound-spam-policies-external-email-forwarding) and check [message trace](./exchange-mail-delivery-and-replies.md). Remove the test rule. A manual forward won’t test this policy.

# Manage User Consent to Applications in Microsoft 365
[Manage User Consent to Applications in Microsoft 365 - AdminDroid Blog](https://blog.admindroid.com/manage-user-consent-to-applications-in-microsoft-365/)  

1. Sign in to [Microsoft Entra Admin Center](https://entra.microsoft.com/).
2. Navigate to the following path: **Applications –> Enterprise applications –> Consent and permissions –> User consent settings**.
3. Select **Do not allow user consent**. This affects [future consent requests](https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/configure-user-consent). Review existing grants separately.
![m365 tenant security 1773053525181](https://s3.greenhuang.com/docs/m365-tenant-security-1773053525181.png)

With user consent disabled, users need an administrator to approve new permissions. The **admin consent workflow** lets them request a review.

Choose reviewers who can assess the requested permissions. After saving the settings, send a test request and check that the reviewer receives it.

1. Sign in to [Microsoft Entra Admin Center](https://entra.microsoft.com/).
2. Navigate to **Enterprise applications –> Consent and permissions –> Admin consent settings**.
3. Turn the ‘User can request admin consent to apps they are unable to consent to’ toggle to ‘**Yes**’.
4. Select the **reviewer** (i.e., users, groups, or roles) based on your requirements.
5. Click **Save**.

![m365 tenant security 1773053631303](https://s3.greenhuang.com/docs/m365-tenant-security-1773053631303.png)

# Set Up Idle Session Timeout in Microsoft 365 to Avoid Data Leakages
[Enable Idle Session Timeout in Microsoft 365](https://blog.admindroid.com/easy-yet-efficient-solution-to-avoid-data-leakages-idle-session-timeout/)  

- Open **Microsoft 365 admin center**.
- Navigate to **Settings** –> **Org settings** –> **Security & privacy**.
- Select **Idle session timeout**.
- Check in the box to set the period of inactivity for users to be signed off from Office web apps.
- Choose a **Timeout Value** from the dropdown menu.
- Select **Save** to configure the idle session timeout setting.

![m365 tenant security 1773053924733](https://s3.greenhuang.com/docs/m365-tenant-security-1773053924733.png)

# Set External Email Tagging
[Protect Your Organization from Outlook Phishing Attack using External Email Tagging - AdminDroid Blog](https://blog.admindroid.com/protect-o365-from-phishing-attack-using-external-email-tagging/)  

[Enable External Email Warning & Tag in Office 365 and Outlook](https://lazyadmin.nl/it/add-external-email-warning-to-office-365-and-outlook/) 

```powershell

import-module exchangeonlinemanagement

Connect-ExchangeOnline

# Check existing exceptions before enabling the tag
Get-ExternalInOutlook | Format-List Enabled,AllowList
# Enable the external sender tag
Set-ExternalInOutlook -Enabled $true
Get-ExternalInOutlook | Format-List Enabled,AllowList
```

[Microsoft allows 24–48 hours](https://learn.microsoft.com/en-us/powershell/module/exchangepowershell/set-externalinoutlook) for the icon to appear in supported Outlook clients. Send a new external message from outside the allow list and an internal control message. Only the external one should carry the tag.

These optional lab exceptions suppress the tag for matching senders. Review the domains before adding an exception.

```powershell
Set-ExternalInOutlook -AllowList @{Add="partnerdomain.com","trustedcompany.com"}

# Remove a domain later
Set-ExternalInOutlook -AllowList @{Remove="partnerdomain.com"}

```

Choose either the Outlook tag or the HTML banner below to avoid showing two warnings on the same message.

# HTML banner for external email  
[Implement External Email Warning Banners in 365 and Gmail](https://www.mspdemos.com/implement-external-email-warning-banners)  

1. Open **Exchange Admin Center**  
    [https://admin.exchange.microsoft.com](https://admin.exchange.microsoft.com)
2. Go to  
    **Mail flow → Rules**
3. Click **Add a rule (+)** → **Create a new rule**
4. Configure the rule:
	**Name** `External Email Warning Banner`
	**Apply this rule if**
	- **The sender is located → Outside the organization**
	
	(Optional but recommended)
	- **The recipient is located → Inside the organization**
	
	**Do the following**
	- Select **Apply a disclaimer to the message**
	- Choose **Prepend a disclaimer**
	
	This places the banner **at the top of the email**.

5. Click **Enter text** and paste your HTML banner.


Example HTML banner:
```html
<div style="background:#ffeb9c;  
border:1px solid #9C6500;  
padding:8px;  
font-family:Segoe UI,Arial;  
font-size:12px;">  
<b>CAUTION:</b> This email originated from outside the organization.  
Do not click links or open attachments unless you recognize the sender.  
</div>
```


6. Set **Fallback action** `Wrap`
7. (Optional) Add exceptions **Except if → Sender address includes**
8. Click **Next → Save**
9. Return to **Mail flow → Rules** and enable the rule. Start with one test recipient and compare an external message with an internal one before widening the rule.

Exchange will insert the HTML banner into incoming external messages.
![m365 tenant security 1773055602980](https://s3.greenhuang.com/docs/m365-tenant-security-1773055602980.png)

# block a domain/address in Exchange Online
`Microsoft Defender portal -> Email & collaboration → Policies & rules → Threat policies → Tenant Allow/Block List` 
![m365 tenant security 1773056360472](https://s3.greenhuang.com/docs/m365-tenant-security-1773056360472.png)

The block applies **tenant-wide** and can stop both inbound and outbound communication with that domain.  

When to use Exchange Mail Flow Rules  
Use `Exchange → Mail flow → Rules` if you need advanced conditions.  
![m365 tenant security 1773056478127](https://s3.greenhuang.com/docs/m365-tenant-security-1773056478127.png)

| Scenario                       | Best location                      |
| ------------------------------ | ---------------------------------- |
| Block a domain globally        | Defender (Tenant Allow/Block List) |
| Block a specific sender        | Defender                           |
| Temporary block after phishing | Defender                           |
| Complex filtering logic        | Exchange rule                      |
| Add banners/warnings           | Exchange rule                      |

## Review sender exceptions [#allow-allow-sender-to-bypass-rules]

The screenshot shows a lab exception. Matching a sender address alone can let spoofed messages skip spam filtering. Review [Microsoft’s guidance on allowing senders](https://learn.microsoft.com/en-us/defender-office-365/create-safe-sender-lists-in-office-365) before adding an exception.

![m365 tenant security 1773058932838](https://s3.greenhuang.com/docs/m365-tenant-security-1773058932838.png)

# Enable Microsoft 365 audit logs

Check the [audit ingestion setting](https://learn.microsoft.com/en-us/purview/audit-log-enable-disable) in **Exchange Online PowerShell**. Running the same command in Security & Compliance PowerShell can give a misleading `False`.

```powershell
Get-AdminAuditLogConfig | Format-List UnifiedAuditLogIngestionEnabled
```

If the result is `False`, follow these steps and check again for `True`.

- Go to the [Microsoft Purview portal](https://purview.microsoft.com/).
- Under the **Solutions** category, select **Audit**.
- If auditing is not turned on for your organization, a banner prompting **_‘Start recording user and admin activity’_** will be displayed in the **New Search** tab. 
- Click on the banner to enable the audit logs.
![m365 tenant security 1773055871911](https://s3.greenhuang.com/docs/m365-tenant-security-1773055871911.png)

# Create Microsoft 365 Company Branding  
`Entra Admin Center -> Company Branding -> Default sign-in experience -> Customize`  
[Guide to your organization’s branding in Microsoft 365](https://www.codetwo.com/admins-blog/microsoft-365-branding/)  

![m365 tenant security 1773058302788|552x277](https://s3.greenhuang.com/docs/m365-tenant-security-1773058302788.png)
