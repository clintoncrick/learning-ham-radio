# Security

Use private vulnerability reporting on the hosting repository when enabled. Until a private channel is available, request one from the maintainer without disclosing exploit details. Include the affected version, impact and minimal synthetic reproduction privately. Never post real backups, credentials or personal data.

Guest records live in the browser profile. Exported JSON is unencrypted and contains reflection text and response history. Keep it private. Site data deletion removes local progress. Restore replaces the active guest history after validation and confirmation. Only restore files you trust.

Guest mode needs no cloud keys. Account mode uses a separate IndexedDB database for each learner. Device copies are unencrypted. Use a private device. Signing out revokes the current online session but leaves the local profile for future sign-in. Account deletion removes D1 history and sessions and clears the active profile on this browser. It cannot erase independent exports, guest history or disconnected copies.

The Worker verifies Google credentials with `jose`, uses a one-time challenge and stores only a digest of its opaque session cookie. Keep authentication responses and sync traffic out of logs and caches. Cloudflare Access protects the entire private deployment separately. Do not relax its policy to test Google login. Pull request checks need read-only repository access and synthetic identities only.
