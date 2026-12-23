# Accounts, progress sync and optional reminders

Implementation plan · December 22, 2026 · LHR-06 and LHR-07

The private site currently uses Cloudflare Access. Inside the app everyone studies as a guest. Version 0.7 derives weekly progress from local lesson events. It does not upload history or request notification permission. Use [private transfer](../HOSTING.md#transfer-your-place) until sync ships.

## What the learner will see

1. Start as a guest, even if Google or D1 is unavailable. Keep studying offline.
2. From Progress, choose **Connect Google**. Show which Google account was verified and a preview of the guest history on this device. Offer **Merge my progress** or **Keep separate**. Leave unclaimed guest history alone.
3. After opting in, open the same account on a second device. Today offers to resume the last unfinished step. Progress shows the last successful sync, pending changes and a retry action. Saving on the device and syncing to the account are distinct statuses.
4. From the installed app on the phone, choose **Study reminders**, a local time, selected days and a time zone. Preview the message before enabling it. Net reminders have a separate switch. Sign-in and study never depend on accepting notifications.

## 1. Account boundary and provider setup

Keep the existing private Access policy in front of the Worker and all files. Passing that gate alone grants no learner identity. The app login uses Google Identity Services with an explicit sign-in button. Do not enable silent sign-in or request Gmail, Drive, calendar or offline Google API access.

- Create a Google web client for the pilot using the exact HTTPS origin in [HOSTING.md](../HOSTING.md). Use a separate local client and test identity for development. Configure branding, support contact and test audience. Test with the Access session both valid and expired. See [Google client setup](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid).
- Load the Google library only after a user chooses to connect. Pass a short-lived server challenge as the nonce. Send the credential to `POST /api/auth/google` over the same origin. Validate origin and the login CSRF challenge, verify the token signature, issuer, audience, expiry and single-use nonce with a maintained Workers-compatible verifier. Follow [Google’s verification guidance](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token). Identify the account by canonical issuer and subject. Never use a client-supplied learner ID or email as the authorization key.
- Rotate to an opaque session in a Secure, HttpOnly, SameSite cookie scoped to the host. Store its digest and expiry in D1. Derive ownership for every request from that session. Require CSRF protection on mutations. Use `GET /api/session`, `POST /api/logout` and `DELETE /api/account`. Return private, no-store responses. Keep the service worker’s existing API exclusion.
- Make `GOOGLE_CLIENT_ID` and the D1 binding `DB` optional. Without either, hide sign-in and leave the current guest workflow intact. Keep secrets in Worker secrets or ignored local configuration. Never include credentials, learner exports, tokens, subscription URLs or signed responses in build logs or caches.

**Exit test** — Reject expired, wrong-audience and replayed credentials. Two test accounts on one browser must never read or upload each other’s events. A session timeout must leave unsent local changes intact for that account alone.

## 2. Offline history and D1

Use versioned migrations in a separate local D1 database first. Keep production migrations additive and compatible with the previous Worker. Exercise backup, restore and account deletion on synthetic data before binding production.

| Proposed data | Ownership and constraint |
| --- | --- |
| Learners and login identities | Random learner ID, unique issuer and subject pair |
| Sessions | Learner, session digest, expiration and revocation |
| Devices and enrollments | Learner, device ID, course ID and enrollment ID |
| Progress events | Unique learner and event ID, server sequence, device sequence, base revision, enrollment, schema version and validated payload |
| Subscriptions and schedules | Learner and device, revocable endpoint, push keys, time zone, selected weekdays, local time and next UTC due time |
| Reminder deliveries | Unique subscription, schedule and local occurrence, with retry state |

**First import.** Before modifying storage, offer a version 1 JSON backup. Keep the guest database separate from account databases. Claim only the confirmed guest history and preserve its event IDs. Re-importing a backup must not duplicate attempts. Explain which data will leave the device. Keep free-text reflections and corrections local by default, including text embedded in edit events. Serialize only allowlisted progress fields. Validate and migrate the guest enrollment on the server.

**Transport.** Write an event and its outbox entry in the same IndexedDB transaction. On launch, resume, reconnect and manual retry, send bounded batches to `POST /api/sync` with a pull cursor. Store validated events and associated changes using [D1 transactional batches](https://developers.cloudflare.com/d1/worker-api/d1-database/). Acknowledge identical retries, reject reused IDs with conflicting data, and return ordered account-only changes with a cursor. Persist incoming changes and cursor together before removing confirmed outbox entries. Handle pagination, interruptions, stale clients and expired Access redirects. An HTML login page is never a successful sync.

**Conflict handling.** The current local replay assumes a single active lesson. Interleaving two event logs would break that assumption. Preserve device order and replay each valid branch separately before merging facts.

- Union attempts by ID and retain their original pool revisions. A completion remains complete. Count unique coverage once. Recompute progress from attempts. Use causal order and a stable tie-break for concurrent attempts, never a device clock alone.
- Keep practice, quick review, practical observations and exams separate. Retain both independently started exams. Resolve competing edits to one paused paper explicitly. Do not reveal answers ahead of submission.
- Keep playback positions and drafts per lesson and device. Offer a resume choice for conflicting unfinished steps. A late upload from an older phone cannot rewind the laptop or reopen a completed lesson. Count overlapping study intervals once.
- On logout, stop the outbox, revoke the session and detach the device’s reminders. Offer export before removing private local copies. Deletion removes cloud history, identities, subscriptions and sessions. Reject stale device writes after deletion and purge account caches on reconnect. Explain that offline copies cannot be erased remotely while disconnected.

**Exit test** — Import the same guest backup twice. Retry a batch after a lost acknowledgment. Finish on the laptop while a phone is offline, answer another item on the phone and reconnect. Both devices must converge on identical weekly totals without losing either attempt. Repeat with the devices reversed and with account switching.

## 3. Phone reminders

Use standards-based Web Push with a separate VAPID key pair per deployment. Google is the identity provider only. Put the private key in Worker secrets. Deliver through a maintained Web Push implementation. Use a separate test subscription before production.

- Feature-detect notifications, service workers and PushManager. Call [subscribe](https://developer.mozilla.org/en-US/docs/Web/API/PushManager/subscribe) only on a direct user action. On supported iPhones and iPads explain [Home Screen installation](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/) first. A denial or unsupported browser leaves an in-app reminder and never prompts repeatedly.
- Bind subscriptions to the current learner and device. Validate endpoints against supported push services before sending. Keep the public VAPID key separate from subscription encryption keys. Replace expired subscriptions and remove permanent failures. Support unsubscribe on this device and remote revocation.
- Use a [Worker Cron Trigger](https://developers.cloudflare.com/workers/configuration/cron-triggers/) to check due reminders in UTC. Compute the next occurrence from the saved IANA zone. For spring gaps use the next valid local minute, for fall repeats deliver once. Recheck opt-in and the current schedule before sending. Suppress completed study reminders, expire stale deliveries and deduplicate retries with a stable occurrence key and notification tag.
- Use generic lock-screen text such as “Ready for a radio lesson?” Keep progress, calls, times and identity out of the payload. A tap opens or focuses Today and resolves the current unfinished step locally. A net reminder goes to the rehearsal. Support snooze and quiet hours in the app. Neither action advances a lesson.

**Exit test** — Check a real Pixel and an installed iPhone web app, including denied permission, expired sign-in, offline tap, snooze, time-zone change, both daylight-saving transitions, duplicate scheduler runs, revocation and a completed course.

## Release order

1. Local identity and isolation tests with fake accounts, followed by a private Google test client.
2. Local D1 migration and two-device recovery rehearsal. Enable sync for the private pilot only after that passes.
3. Add the optional reminder scheduler and a single test device. Verify revocation before enabling another device.
4. Deploy through Workers Builds with previews disabled. Check anonymous access, authenticated resume, account isolation, offline study and rollback after each release. Disable a failed integration independently while keeping local study and export available.
