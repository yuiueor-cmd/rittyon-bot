use serde::Serialize;
use std::process::Command;
use thiserror::Error;

#[derive(Debug, Error)]
enum SshExecError {
  #[error("failed to spawn ssh: {0}")]
  Spawn(#[from] std::io::Error),
  #[error("ssh exited without status code")]
  NoStatus,
}

#[derive(Debug, Serialize)]
struct ExecResult {
  code: i32,
  stdout: String,
  stderr: String,
}

#[tauri::command]
fn ssh_exec(host: String, user: String, port: u16, command: String) -> Result<ExecResult, String> {
  // Keep this intentionally simple for the prototype:
  // - Use the system `ssh` client (works with OpenSSH on Windows/Linux/macOS)
  // - No interactive prompts (keys should be set up ahead of time)
  //
  // Future: optional strict host key handling, identity file selection, command templates, and streaming logs.
  let target = format!("{user}@{host}");

  let output = Command::new("ssh")
    .arg("-p")
    .arg(port.to_string())
    .arg("-o")
    .arg("BatchMode=yes")
    .arg("-o")
    .arg("ConnectTimeout=8")
    .arg(target)
    .arg(command)
    .output()
    .map_err(|e| SshExecError::from(e).to_string())?;

  let code = output.status.code().ok_or_else(|| SshExecError::NoStatus.to_string())?;

  Ok(ExecResult {
    code,
    stdout: String::from_utf8_lossy(&output.stdout).to_string(),
    stderr: String::from_utf8_lossy(&output.stderr).to_string(),
  })
}

pub fn run() {
  tauri::Builder::default()
    .invoke_handler(tauri::generate_handler![ssh_exec])
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}

