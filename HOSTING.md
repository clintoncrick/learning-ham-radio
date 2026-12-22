# Private phone pilot

The pilot uses a single HTTPS address for the Worker and its static assets. No app account, database or paid domain is required by the code. Access controls who can fetch the app. Guest progress stays in each browser.

## Before connecting the repository

1. In the [Cloudflare dashboard](https://dash.cloudflare.com/), open Workers & Pages. Create an empty starter Worker named `learning-ham-radio` with a default workers.dev address. Use the starter only for access setup. Do not upload course files yet.
2. Under Settings → Domains & Routes, [enable Cloudflare Access](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/) for the workers.dev route. In Manage Cloudflare Access, restrict the allow policy to your own email address. Check for broader policies. Leave public previews disabled.
3. Visit the starter address from a signed-out private window. Confirm it requires authentication and denies anonymous access. Confirm you can sign in with the intended account. If either check fails, stop here.
4. Connect the existing Worker under Settings → Builds using [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/). Grant GitHub access only to the private learning-ham-radio repository. Use the repository root, production branch `main`, Node 24, build command `npm run build` and deploy command `npx wrangler deploy`. Disable non-production branch builds. The Wrangler configuration already serves `dist`. Do not add learner backups, tokens or app secrets to the build.
5. Verify the GitHub Check workflow is green and protect main with required checks before enabling automatic production updates. Trigger the first app build through Workers Builds. Confirm the deployed revision and save the stable production URL.
6. Repeat the anonymous test for the home page, `/lesson.mp3` and `/api/health`. Verify all three require sign-in. From an authorized browser, confirm the footer says Ready offline, the audio plays, and the health endpoint reports guest mode.

## Transfer your place

1. On the laptop, open the **original** address where you studied, typically [localhost](http://localhost:4173/). Wait for Saved on this device. Choose Progress → Export JSON.
2. Transfer the file privately, for example via USB or Quick Share. It contains personal study history and written responses. Keep it out of GitHub.
3. On the phone, open the stable Cloudflare link in a regular browser, sign in and install the app if desired. Open the installed app before restoring. Wait for Ready offline.
4. Choose Progress → Restore JSON and select the file. Restore replaces the destination history. Export any existing work there first. Check Today, then close and reopen in airplane mode.
5. Until account sync is implemented, study on one device at a time and repeat the transfer in reverse when switching back. Two devices with separate edits cannot merge backups automatically.

An Access policy controls network requests. Downloaded lessons and guest data can remain accessible offline on the device after sign-out. Use a private device. Export before clearing site data or uninstalling.
