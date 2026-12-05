# Offline desktop migration

Phase 1 adds /offline to the existing Next.js application. The route uses IndexedDB, versioned JSON study packs, provenance and local answer history. It is not yet an installable desktop application or an offline-capable web shell.

## Try
Run the existing npm install and npm run dev, open /offline. No database is needed by the workspace itself; the shared header still requests the online session endpoint. Import the sample JSON pack. Answer a question, reload, and confirm the attempt count survives. Invalid answer indexes and duplicate IDs must be rejected. Disconnect networking and test the loaded workspace.

## Next phases
- Extract shared React UI and domain logic into a desktop-compatible frontend. Next.js API routes and Neon cannot be packaged as static Tauri assets unchanged.
- Add Tauri 2, SQLite migrations, local filesystem attachments, no-login desktop mode, native backups, and offline-only tests.
- Preserve the web app and its PostgreSQL backend. Add explicit published-content export, excluding user data, private sources and credentials.
- Build native Windows/macOS CI installers, verify disconnected cold startup, persistence and import/export.
- Prioritize MAH MBA CET VARC content and authentic, rights-cleared PYQs. Starter examples are original practice, not PYQs.
