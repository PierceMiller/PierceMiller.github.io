-- KB seed articles (14). Run after schema.sql.
insert into public.articles (slug, title, audience, category, safety, summary, body) values
('outlook-not-updating','Outlook isn''t updating or sending','user','Email','green','The five-minute checks that fix most stuck Outlook inboxes.','## Start here
Most "Outlook is broken" reports are a stuck connection, a full mailbox, or one huge message jammed in the Outbox.

## Try this, in order
- Check the status bar at the bottom of Outlook. If it says **Disconnected** or **Working Offline**, click it / untick Work Offline under the Send/Receive tab.
- Check you actually have internet — open a website. No internet, no email.
- Look in the **Outbox**. A message stuck there (often with a giant attachment) blocks everything behind it. Delete it or drag it to Drafts, then press Send/Receive.
- Check your mailbox isn''t full: File → Info shows the size bar. Over 90% full means new mail bounces.
- Restart Outlook. Then restart the PC. Yes, really — it clears locked profiles.

## Still stuck?
Note the exact error message (screenshot it) and contact IT with: when it last worked, whether webmail works, and the error text. That saves a round of questions.'),
('mfa-setup','Set up multi-factor authentication (MFA)','user','Security','green','Add the authenticator app so a stolen password isn''t enough.','## What you need
Your phone, five minutes, and your work password.

## Steps
- On your PC, go to your Microsoft account security page (aka.ms/mysecurity) and sign in.
- Choose **Add sign-in method → Authenticator app**.
- Install **Microsoft Authenticator** on your phone if you don''t have it.
- In the app tap **+ → Work or school account → Scan QR code**, and scan the code on your PC screen.
- Approve the test notification. Done.

## Golden rules
- **Never approve a prompt you didn''t just trigger.** If one pops up out of nowhere, tap Deny and tell IT — someone may have your password.
- New phone coming? Add the new phone *before* wiping the old one, or you''ll need IT to reset your MFA.
- Keep the app''s cloud backup on so a lost phone isn''t a lockout.'),
('teams-audio-fix','Teams calls: no sound, wrong mic, echo','user','Teams','green','Fix 90% of Teams audio problems before the meeting starts.','## Before the meeting
- In Teams: **Settings → Devices**. Check the speaker and microphone are the headset you think they are — Windows loves switching to a monitor or dock.
- Use **Make a test call** to hear yourself back.

## During the call
- Nobody can hear you? Check you''re not muted in *two* places: Teams mute and the headset''s own mute switch.
- Echo or feedback usually means someone is on speakers with a second device in the same call. Headphones fix it.
- Sound coming from the laptop instead of the headset: click the **device settings** icon in the call window and switch speaker/microphone there.

## Still bad?
Unplug and replug the headset, then restart Teams fully (right-click the tray icon → Quit — closing the window isn''t quitting).'),
('password-reset','Reset a forgotten password','user','Security','green','Self-service reset, and how to pick one you''ll remember.','## Self-service reset
- On the sign-in screen choose **I forgot my password**, or go to aka.ms/sspr on any device.
- Verify with your authenticator app or the phone number on file.
- Set a new password. It may take a few minutes to work everywhere.

## Pick a passphrase, not a password
Three or four random words beat `P@ssw0rd1!` every time — longer is stronger, and you''ll actually remember it. Never reuse your work password anywhere else.

## Locked out completely?
If self-service isn''t set up or your MFA phone is gone, IT has to reset you manually and will verify your identity first. That''s not bureaucracy — it''s how we stop impersonators.'),
('wifi-vpn-basics','Wi-Fi and VPN basics that actually help','user','Network','green','Slow, dropping, or won''t connect — the checks in order.','## Won''t connect
- Toggle Wi-Fi off and on. Then **Forget** the network and rejoin it fresh — saved profiles go stale.
- Move closer to an access point. One bar means retries, and retries mean slow.
- Restart the laptop. Network stacks get wedged.

## Connected but nothing loads
- Try a known website. If only work systems fail, it''s probably the VPN, not Wi-Fi.
- Disconnect the VPN and reconnect. VPNs hate sleep/wake cycles — if you closed the lid at home and opened it at work, reconnect.
- On hotel/café Wi-Fi, open a browser first — many need a sign-in page accepted before anything (including VPN) works.

## Home Wi-Fi slow for everyone
Restart the router (power out, 30 seconds, back in). If it''s every evening, that''s your ISP''s peak congestion, not your laptop.'),
('printer-fix','The printer won''t print','user','Printers','green','Clear the queue, check the obvious, print again.','## The obvious first
- Is it on? Paper? Toner? Jam light? The printer''s own screen usually tells you exactly what''s wrong.
- Are you printing to the right printer? Default printers wander after updates and dock changes.

## Clear a stuck queue
- Open **Settings → Bluetooth & devices → Printers & scanners**, pick the printer, open the print queue.
- Cancel everything. One corrupt job blocks the whole line.
- Print a test page from that same screen. If the test page works, the problem was the document/app, not the printer.

## Still nothing
Remove the printer and re-add it (same settings screen). If nobody in the office can print, it''s the printer or network — log it with IT and mention the error on the printer screen.'),
('onedrive-sync-user','OneDrive isn''t syncing my files','user','Files','green','Find the file that''s stuck and unstick it.','## Check the cloud icon
The OneDrive icon near the clock tells the story: blue syncing arrows, a red X for errors, or paused. Click it — it names the problem file.

## Common blockers
- **File open in another app** — close it, let it sync, reopen.
- **Illegal characters** in the name (`< > : " / \ | ? *`) or a name that''s too long. Rename it shorter.
- **Huge file** on slow Wi-Fi — give it time, or check it isn''t paused on metered connection.
- **Storage full** — check your OneDrive quota in the icon''s settings.

## The golden rule
A green tick means synced. A blue cloud means it''s only online. If a file matters, check for the tick before you shut the laptop and leave.'),
('exchange-delegation-no-automap','Grant mailbox delegation without automapping','tech','Exchange Online','yellow','Full Access + Send As that won''t bloat the delegate''s Outlook profile.','## Why no automapping
Automapping adds the whole shared mailbox to the delegate''s Outlook profile. Fine for small mailboxes; catastrophic for large shared/archive mailboxes — the OST balloons and Outlook crawls. Grant access without automapping, then add the mailbox manually with **Download shared folders** unticked (online mode).

## Full Access (no automapping)
```powershell
Add-MailboxPermission -Identity shared@example.com `
  -User delegate@example.com `
  -AccessRights FullAccess `
  -AutoMapping $false
```

## Send As
```powershell
Add-RecipientPermission -Identity shared@example.com `
  -Trustee delegate@example.com `
  -AccessRights SendAs
```
Note: `Add-MailboxPermission` cannot grant Send As — that''s `Add-RecipientPermission`. Easy mix-up.

## Then, in the delegate''s Outlook
File → Account Settings → Change → More Settings → Advanced → Add the mailbox, and untick **Download shared folders** under Cached Exchange Mode settings. For very large mailboxes, OWA in a pinned browser tab is cleaner still — zero OST impact.

## Safety
Yellow: ticket + approval. Delegation is access to someone else''s mail — record who approved it.'),
('mailbox-size-forwarding-check','Check mailbox size, forwarding and hidden rules','tech','Exchange Online','green','Read-only triage for ''mail is missing / going somewhere weird''.','## Connect first
```powershell
Connect-ExchangeOnline
```

## Size and quotas
```powershell
Get-MailboxStatistics user@example.com |
  Select-Object DisplayName, TotalItemSize, ItemCount
Get-Mailbox user@example.com |
  Select-Object ProhibitSendQuota, ProhibitSendReceiveQuota, ArchiveStatus
```
Folder-level detail (find the bloated folder / item-count bomb):
```powershell
Get-MailboxFolderStatistics user@example.com |
  Sort-Object ItemsInFolder -Descending |
  Select-Object -First 10 Name, ItemsInFolder, FolderSize
```
A single folder over ~100k items will make Outlook miserable regardless of caching.

## Forwarding and rules (compromise check)
```powershell
Get-Mailbox user@example.com |
  Select-Object ForwardingAddress, ForwardingSmtpAddress, DeliverToMailboxAndForward
Get-InboxRule -Mailbox user@example.com |
  Select-Object Name, Enabled, ForwardTo, RedirectTo, DeleteMessage
```
Unexpected external forwarding or a rule that deletes/forwards mail is a classic account-compromise tell. Escalate before just deleting it — preserve evidence.'),
('retention-holds','Retention policies and holds: check before you clear','tech','Exchange Online','yellow','Why mail ''won''t delete'', and the danger of turning holds off.','## See what''s applied
```powershell
Get-Mailbox user@example.com |
  Select-Object RetentionPolicy, RetentionHoldEnabled,
    LitigationHoldEnabled, InPlaceHolds
```

## Reading the result
- **RetentionHoldEnabled** pauses retention processing — mail stops ageing out. Often left on after a migration.
- **LitigationHold / InPlaceHolds** are legal/compliance holds. Never clear these on a support ticket alone.
- A mailbox that ''won''t shrink'' is usually a hold, a huge Recoverable Items folder, or an archive that isn''t processing.

## Clearing a retention hold (only with approval)
```powershell
Set-Mailbox user@example.com -RetentionHoldEnabled $false
```
Warning: once the hold is off, the retention policy starts deleting aged mail. If the policy says 2 years and the mailbox has 5 years of mail, that mail goes. Confirm the policy and get approval in writing first.

## Safety
Yellow for retention hold; red/escalate for anything litigation or compliance related.'),
('ad-group-copy','Copy AD group memberships to a new user','tech','Active Directory','green','Clone a template user''s groups for a starter — preview first.','## Preview what would be copied
```powershell
$source = Get-ADUser template.user -Properties MemberOf
$source.MemberOf | Get-ADGroup | Select-Object Name
```

## Copy the memberships
```powershell
$target = Get-ADUser new.user
foreach ($group in $source.MemberOf) {
  Add-ADGroupMember -Identity $group -Members $target -WhatIf
}
```
Run with `-WhatIf`, eyeball the list, then remove `-WhatIf` to apply.

## Watch out
- Don''t clone privileged groups (Domain Admins and friends) just because the template has them. Copy the role, not the person.
- In hybrid environments, group changes sync to Microsoft 365 on the next delta cycle — allow ~30 minutes or force a sync.
- Primary group isn''t in MemberOf; it rarely matters, but know it''s not copied.'),
('hybrid-sync-delta','Force a hybrid AD → Microsoft 365 delta sync','tech','Hybrid Identity','green','Don''t wait 30 minutes for a change to appear in 365.','## The command
Run on the Entra Connect / AD Sync server:
```powershell
Start-ADSyncSyncCycle -PolicyType Delta
```

## When to use it
- New user/group created in AD and needed in 365 now.
- Attribute change (name, UPN, department) that must reflect immediately.
- After bulk AD changes, to verify they sync cleanly.

## Checking it worked
```powershell
Get-ADSyncScheduler
```
Shows last/next cycle. For errors, check the Synchronization Service Manager console — export errors there mean a duplicate attribute (often a UPN or proxy address clash), not a sync failure.

## Remember
In hybrid setups AD is the master for synced objects: change it in AD, sync it up. Editing a synced user in the 365 portal will either fail or be overwritten.'),
('onedrive-sync-diagnostics','OneDrive sync diagnostics for techs','tech','OneDrive','green','Is it running, what''s stuck, and when to reset.','## Is OneDrive running, and is there disk space?
```powershell
Get-Process OneDrive -ErrorAction SilentlyContinue
Get-PSDrive C | Select-Object Used, Free
```

## Find conflict copies and problem files
```powershell
Get-ChildItem $env:OneDrive -Recurse -File |
  Where-Object Name -Match ''conflict|\(1\)|\.tmp$'' |
  Select-Object FullName, Length, LastWriteTime
```

## Are Desktop/Documents actually redirected?
```powershell
[Environment]::GetFolderPath(''Desktop'')
[Environment]::GetFolderPath(''MyDocuments'')
```
If those paths don''t contain OneDrive, Known Folder Move isn''t on and ''my files are backed up'' is false.

## Restart, then reset (last resort)
Restart the OneDrive process first. A full reset (`OneDrive.exe /reset`) forces a re-sync of everything — effective, but on a large library it means hours of churn. Yellow territory: warn the user, check bandwidth, and only reset when diagnostics say the local sync state is corrupt.'),
('shared-mailbox-huge','Adding a huge shared mailbox without killing Outlook','tech','Exchange Online','yellow','The 600GB-archive pattern: online mode only, or OWA.','## The pattern
A shared/admin mailbox with a multi-hundred-GB archive and tens of GB arriving monthly will destroy any Outlook profile that tries to cache it. The fix is architectural, not a bigger OST.

## Rules
- Delegate with **AutoMapping $false** (see the delegation runbook).
- Add it manually in Outlook with **Download shared folders** unticked — online mode only.
- Better: **OWA in a pinned browser tab/app**. No OST, server-side search, profile rebuilds become a non-event.
- Check the archive mailbox isn''t automapping/caching separately — it can sneak back after profile recreation or Office updates.

## Diagnose before you rebuild profiles
```powershell
Get-MailboxStatistics shared@example.com
Get-MailboxStatistics shared@example.com -Archive
Get-MailboxFolderStatistics shared@example.com |
  Sort-Object ItemsInFolder -Descending |
  Select-Object -First 10 Name, ItemsInFolder
Get-MailboxPermission shared@example.com |
  Where-Object User -NotMatch ''NT AUTHORITY'' |
  Select-Object User, AccessRights, AutoMapping
```

## Ask the bigger question
Tens of GB a month inbound means something is feeding it — scans, journaling, attachments, a rule copying mail. Retention that never deletes is a storage incident in slow motion. Fix the inflow, not just the client.')
on conflict (slug) do update set
  title=excluded.title, audience=excluded.audience, category=excluded.category,
  safety=excluded.safety, summary=excluded.summary, body=excluded.body,
  updated_at=now();
