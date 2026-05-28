import { useMemo, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

type ExecResult = { code: number; stdout: string; stderr: string };

export function App() {
  const [host, setHost] = useState("example.com");
  const [user, setUser] = useState("ark");
  const [port, setPort] = useState("22");
  const [command, setCommand] = useState("whoami");
  const [out, setOut] = useState<string>("");
  const [busy, setBusy] = useState(false);

  const target = useMemo(() => `${user}@${host}:${port}`, [user, host, port]);

  async function run() {
    setBusy(true);
    setOut("");
    try {
      const res = (await invoke("ssh_exec", {
        host,
        user,
        port: Number(port),
        command
      })) as ExecResult;
      setOut(
        [
          `target: ${target}`,
          `exit: ${res.code}`,
          res.stdout ? `--- stdout ---\n${res.stdout}` : "",
          res.stderr ? `--- stderr ---\n${res.stderr}` : ""
        ]
          .filter(Boolean)
          .join("\n")
      );
    } catch (e) {
      setOut(String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container">
      <div className="header">
        <div>
          <div className="title">ASA Server Manager (prototype)</div>
          <div className="subtitle">Remote-first (SSH) command runner + future ASA presets</div>
        </div>
      </div>

      <div className="grid">
        <div className="panel">
          <div className="row">
            <label>Host</label>
            <input value={host} onChange={(e) => setHost(e.target.value)} placeholder="server.example.com" />
          </div>
          <div className="row">
            <label>User</label>
            <input value={user} onChange={(e) => setUser(e.target.value)} placeholder="ark" />
          </div>
          <div className="row">
            <label>Port</label>
            <input value={port} onChange={(e) => setPort(e.target.value)} inputMode="numeric" />
          </div>
          <div className="row">
            <label>Command</label>
            <input value={command} onChange={(e) => setCommand(e.target.value)} placeholder="whoami" />
          </div>

          <div className="actions">
            <button className="primary" onClick={run} disabled={busy}>
              {busy ? "Running..." : "Run via SSH"}
            </button>
            <button className="danger" onClick={() => setOut("")} disabled={busy}>
              Clear output
            </button>
          </div>
          <div className="hint">
            This calls the backend command <code>ssh_exec</code>, which shells out to your system <code>ssh</code> client.
          </div>
        </div>

        <div className="panel">
          <pre>{out || "Output will appear here..."}</pre>
        </div>
      </div>
    </div>
  );
}

