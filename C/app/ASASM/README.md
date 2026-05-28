## ASA Server Manager (prototype)

Desktop GUI app (Tauri + React) to manage **ARK: Survival Ascended** dedicated servers.

### Goals (MVP)

- Store connection profiles (initially: SSH to a remote host)
- Run remote commands (start/stop/update) safely with logs
- Provide a GUI to edit common ASA server settings and launch parameters

### Development

Prereqs: Node.js + npm, Rust toolchain.

```bash
cd asa-server-manager
npm install
npm run tauri dev
```

### Notes on remote execution

This prototype assumes the remote server supports **OpenSSH**. The backend will initially shell out to the system `ssh`
client (simple and cross-platform) and can later be replaced with an embedded SSH library if needed.

