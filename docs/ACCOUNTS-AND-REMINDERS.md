# Accounts, progress sync and optional reminders

Implementation status and roadmap · December 22, 2026 · LHR-06 and LHR-07

Cloudflare Access protects the private pilot. Guest study and [private transfer](../HOSTING.md#transfer-your-place) remain available. The v0.9 Worker configuration binds `DB` to `learning-ham-radio-prod` and uses the public web client ID from the Learning Ham Radio Google Cloud project. OAuth is in testing. The authorized JavaScript origins are `https://learning-ham-radio.clint-crick.workers.dev` and `http://localhost:8789`. No client secret is needed. Push reminders require separate provisioning and device consent.

The initial production schema was applied through the D1 console and recorded as `0001_accounts.sql` in `d1_migrations`. Use a separate database and OAuth client for independent deployments.

## Studying across devices

1. Export a backup on the original device. In Progress choose **Connect Google** and use the Google button. Verify the account shown. A new empty profile opens on Progress. Choose **Copy guest progress** once on the original device, or **Keep separate**. Copying preserves the original guest history and includes notes locally.
2. Select **Sync now**. This explicitly uploads study activity, lesson and exam answers, listening positions and timing to the account. Reflection and correction text stays on the device. A successful sync does not enable background uploads.
3. On the second device sign into the same account. Sign-in and reopening the app online download missing progress before study begins. Open Today to resume. In manual mode, use **Sync now** before switching devices and when returning to an already open tab. Offline study works with a previously opened local profile while its cached session is unexpired. Sign-out and deletion require a connection.
4. If the logs share a common beginning, the longer one supplies the missing events. An interrupted transfer can be retried safely. If both branches have new edits, sync stops. Export both histories before making further changes. There is no automatic conflict resolution yet. Restoring JSON replaces only the selected local profile and cannot overwrite a different server history.

### Automatic sync

Enable **Sync automatically on this device** in each signed-in browser. The preference is local to that account and browser. The open app compares journals on load, focus, visibility changes and reconnect, and shortly after a local save. Wait for **Synced** before switching devices. An offline or interrupted transfer stays in the local journal for the next attempt. **Sync now** works independently. A divergent history pauses automatic transfers. Export both copies before resolving conflicts. After turning sync off, an in-flight transfer may still finish.

### Daily reminder pilot

Apply migration `0002_reminders.sql` before enabling delivery. Use a dedicated VAPID P-256 key pair per environment. Configure `VAPID_PRIVATE_KEY` (base64url private scalar), `VAPID_PUBLIC_KEY` (base64url uncompressed public key) and `VAPID_SUBJECT` (contact URL or mailto URI) through Worker secrets. Never commit key files. Without these settings the reminder controls stay hidden and the scheduler exits immediately.

The five-minute Cron Trigger checks the first 15 minutes of the chosen hour, 8 AM through 8 PM in the saved time zone. Pick a new time after travel to update the zone. One device per account receives the reminder. Enable it only on the intended phone, then check for a test notification. The push service must accept the test before a replacement takes effect. Today's synced activity suppresses the reminder. An unsynced lesson may still trigger one. Pause for 24 hours or turn reminders off from any signed-in device. Signing out leaves the schedule intact. Account deletion removes it. Deleting the private key disables delivery for the entire deployment.

## Local setup and verification

The standard Vite preview has no Worker. Use Node 24, run `npm ci` and `npm run build`, then create an ignored `.local/accounts.jsonc` for Wrangler. Paths below are relative to that file. The zero ID is a local placeholder. Never deploy this example.

```json
{
  "name": "lhr-account-check",
  "main": "../worker/index.ts",
  "compatibility_date": "2026-07-01",
  "assets": { "directory": "../dist", "run_worker_first": ["/api/*"] },
  "vars": { "GOOGLE_CLIENT_ID": "YOUR_LOCAL_WEB_CLIENT_ID" },
  "d1_databases": [{
    "binding": "DB",
    "database_name": "lhr-account-check",
    "database_id": "00000000-0000-4000-8000-000000000000",
    "migrations_dir": "../migrations"
  }]
}
```

```sh
npx wrangler@4 d1 migrations apply DB --local --config .local/accounts.jsonc
npx wrangler@4 dev --local --config .local/accounts.jsonc --ip 127.0.0.1 --port 8789
```

Register the exact local browser origin, including the port, as an authorized JavaScript origin for the test web client. Use localhost in the browser. The Google callback sends an ID token to the same-origin Worker. Do not paste an OAuth client secret into this file. Check `/api/session` for enabled status and `/api/health` for accounts mode. These indicate configuration only. Verify real sign-in with a test identity before trusting any data to the hosted pilot.

Production requires an owner-managed Google web client for the HTTPS pilot origin, a separate D1 database and [versioned migrations](https://developers.cloudflare.com/d1/reference/migrations/). Bind that database as `DB` and configure `GOOGLE_CLIENT_ID` for the production Worker. Retain both bindings in its deployment configuration. Follow the [gated release procedure](../HOSTING.md#private-pilot-releases) and verify Access on the new API routes. Verify one device before expanding reminder delivery.

## Remaining work

The broader design below includes future work. Version 0.9 retains seven-day sessions, 32-event writes and 128-event reads. It checks the full history on first sync and reuses the confirmed prefix in memory. Persistent cursors, merging divergent branches, multiple reminder devices, net reminders and course-completion suppression remain future work.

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

## Local radio alerts

Apply `0003_net_reminders.sql` after migration 0002 before deploying v0.11.0. The Local screen uses the existing push keys and scheduler. Each account chooses one receiving device per event series and a lead of 5, 10, 15, 30 or 60 minutes. Moving an alert requires an accepted test push. The scheduler checks every five minutes until the event starts. Delivery can be delayed or missed. All times follow Marquette, including daylight saving. Notifications open Local. No automatic playback.

Local and study alerts share the browser push subscription. Turning one off removes only its server schedule. Signing out keeps schedules active. Account deletion removes them. To stop all alerts on a shared phone, revoke notification permission in the browser. No location access is used.

### Maintaining the regional schedule

Keep event IDs stable in `src/domain/nets.ts`. Subscriptions follow those IDs. Use separate IDs for different nets on the same channel and never reuse retired IDs. Current event times use Eastern time. Convert any Central time listing before adding it. For approximate starts, use the earliest advertised time and explain the window on the event card. Check the source before changing a recurring time. Area and equipment filters only affect what is visible.

## Release order

1. Local identity and isolation tests with fake accounts, followed by a private Google test client.
2. Local D1 migration and two-device recovery rehearsal. Enable sync for the private pilot only after that passes.
3. Add the optional reminder scheduler and a single test device. Verify revocation before enabling another device.
4. Deploy through Workers Builds with previews disabled. Check anonymous access, authenticated resume, account isolation, offline study and rollback after each release. Disable a failed integration independently while keeping local study and export available.
