# Host a private pilot on Cloudflare

The project pilot runs at `https://learning-ham-radio.clint-crick.workers.dev/`. Your Worker gets its own address, such as `https://learning-ham-radio.example.workers.dev/`.

Before deploying a fork, edit [wrangler.jsonc](../wrangler.jsonc). For guest study, remove `d1_databases`, `vars` and `triggers`. For accounts and reminders, [configure your own bindings](ACCOUNTS-AND-REMINDERS.md). Keep access private while [narration rights](../ATTRIBUTION.md) remain unresolved.

The pilot uses a single HTTPS address for the Worker and its static assets. No app account, database or paid domain is required by the code. Access controls who can fetch the app. Guest progress stays in each browser.

## Open it on a phone

1. Open [Learning Ham Radio](https://learning-ham-radio.clint-crick.workers.dev/) in your regular browser. Choose Cloudflare account sign-in and use the authorized account. The Access session lasts 24 hours. Reconnect and sign in again if prompted.
2. To install, use **Add to Home Screen** in Safari’s Share menu or **Install app** in Chrome’s menu where available. Open the installed app once online. Leave it open until **Ready offline** appears. The ten-week build includes about 28 MB of narration.
3. Try **Listen** on a lesson. Close and reopen in airplane mode before relying on it away from home. To bring your laptop history along, follow [Transfer your place](#transfer-your-place).
4. Starting with v0.12.0 the app checks on launch, reconnect and return to the foreground. You can also tap **Check for updates** by the version in the footer. When the download finishes, tap **Update now** at the top to reload this window. Other windows can reload when convenient. On earlier versions, open online, wait for the update notice, close all tabs and installed windows for the site, then reopen. Keep site data intact to preserve guest progress.

## Checking for updates

From v0.12.2 the running page compares its build ID with a fresh request for `/version.json` on launch, return, reconnect, every 15 minutes while visible and on demand. The marker stays outside the offline cache. It changes even for a rebuild with the same version number when the shipped files change. A different build triggers a notice before the offline download finishes. If Access has expired, use the reconnect link and check again. On older versions, open [Reconnect](https://learning-ham-radio.clint-crick.workers.dev/api/reconnect) in the same browser to renew Access once the endpoint has been deployed.

## Verified pilot baseline

On December 22, 2026, Workers Builds deployed [40c1c82](https://github.com/clintoncrick/learning-ham-radio/commit/40c1c820e0c8f9adc1e15d817b8914dfab5bc6ce) as v0.5.0. The authenticated browser reached the first lesson, reported offline readiness, played audio and returned guest mode at `/api/health`. Signed-out requests for the homepage, audio and health endpoint all redirected to Cloudflare Access. Preview URLs and automatic builds were disabled after setup. This baseline is separate from the current source version.

## Recreating the private deployment

1. In the [Cloudflare dashboard](https://dash.cloudflare.com/), open Workers & Pages. Create an empty starter Worker named `learning-ham-radio` with a default workers.dev address. Use the starter only for access setup. Do not upload course files yet.
2. [Enable Cloudflare Access](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/) for **All traffic**. Under Security, check that the only allow policy includes account members and requires the intended email address as an additional condition. Under Domains, check production protection and disable preview URLs.
3. Visit the starter address from a signed-out private window. Confirm it requires authentication and denies anonymous access. Confirm you can sign in with the intended account. If either check fails, stop here.
4. Connect the existing Worker under Settings → Builds using [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/). Grant GitHub access only to the private learning-ham-radio repository. Use the repository root, production branch `main`, Node 24, build command `npm run build` and deploy command `npx wrangler deploy`. Disable non-production branch builds. The Wrangler configuration already serves `dist`. Do not add learner backups, tokens or app secrets to the build.
5. Verify the GitHub Check workflow is green and protect main with required checks before enabling automatic production updates. Trigger the first app build through Workers Builds. Confirm the deployed revision and save the stable production URL.
6. Repeat the anonymous test for the home page, `/lesson.mp3` and `/api/health`. Verify all three require sign-in. From an authorized browser, confirm the footer says Ready offline, the audio plays, and the health endpoint reports guest mode.

## Private pilot releases

The [pilot](https://learning-ham-radio.clint-crick.workers.dev/) uses Cloudflare account sign-in. Under Domains, verify that production has an Access policy and preview URLs are off. Under Security, check that the policy covers all traffic and requires both account membership and the pilot owner's email.

GitHub branch protection is unavailable on this private repository's current plan. Keep automatic releases disabled. For a release, verify the full main commit SHA against the successful GitHub Check workflow. In the production build command, replace VERIFIED_SHA with that exact hash before retrying its Workers Build.

```sh
test "$(git rev-parse HEAD)" = VERIFIED_SHA && npm run build
```

Keep preview builds off. Disable builds between releases because dependency installation can run before the build command. The revision check alone cannot protect the account-wide build credential from untrusted code. Recheck the deployed revision, access controls and offline behavior after every release.

## Transfer your place

If Progress shows **Sync paused**, get online and choose **Reconnect** in that same app or browser. Complete Cloudflare Access if prompted. If Google sign-in is needed, choose the same Google account. Automatic sync resumes after verification. In manual mode, choose **Sync now** when ready to upload. **Last successful sync** records when this device last confirmed matching histories. Newer changes can still be pending. Keep site data intact.

1. On the laptop, open the **original** address where you studied, typically [localhost](http://localhost:4173/). Wait for Saved on this device. Choose Progress → Export JSON.
2. Transfer the file privately, for example via USB or Quick Share. It contains personal study history and written responses. Keep it out of GitHub.
3. On the phone, open the stable Cloudflare link in a regular browser, sign in and install the app if desired. Open the installed app before restoring. Wait for Ready offline.
4. Choose Progress → Restore JSON and select the file. Restore replaces the destination history. Export any existing work there first. Check Today, then close and reopen in airplane mode.
5. For guest study, repeat the transfer in reverse when switching back. Two devices with separate edits cannot merge backups automatically.

For [account sync](ACCOUNTS-AND-REMINDERS.md#studying-across-devices), export a backup first. Enable automatic sync on each device or select **Sync now** manually. Wait for sync to finish before switching devices and before studying on the next one. Written responses and radio preferences stay local.

An Access policy controls network requests. Downloaded lessons and guest data can remain accessible offline on the device after sign-out. Use a private device. Export before clearing site data or uninstalling.
