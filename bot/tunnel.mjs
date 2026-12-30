import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { setTimeout, clearTimeout } from "node:timers";
import console from "node:console";

// ED25519 pinned against https://localhost.run/docs/security.
// Never use the developer's SSH identity, agent or personal SSH configuration.
export function connect(port, update) {
  let child,
    closed = false,
    retry,
    attempts = 0;
  function run() {
    const ssh = spawn(
      "/usr/bin/ssh",
      [
        "-F",
        "/dev/null",
        "-T",
        "-o",
        "ServerAliveInterval=5",
        "-o",
        "ServerAliveCountMax=3",
        "-o",
        "IdentityAgent=none",
        "-o",
        "IdentityFile=none",
        "-o",
        "BatchMode=yes",
        "-o",
        "UserKnownHostsFile=bot/localhost-run.host",
        "-o",
        "GlobalKnownHostsFile=/dev/null",
        "-o",
        "StrictHostKeyChecking=yes",
        "-o",
        "ExitOnForwardFailure=yes",
        "-o",
        "ConnectTimeout=12",
        "-R",
        "80:127.0.0.1:" + port,
        "nokey@localhost.run",
      ],
      { stdio: ["ignore", "pipe", "pipe"] },
    );
    child = ssh;
    const timer = setTimeout(() => ssh.kill(), 35000);
    for (const input of [ssh.stdout, ssh.stderr]) {
      createInterface({ input }).on("line", (line) => {
        if (closed || ssh !== child) return;
        const match = line.match(
          /^([a-z0-9-]+(?:\.app)?\.lhr\.life) tunneled with tls termination, https:\/\/\1\s*$/,
        );
        if (!match) return;
        clearTimeout(timer);
        attempts = 0;
        update("https://" + match[1]);
      });
    }
    ssh.on("error", () => console.error("Не удалось запустить SSH."));
    ssh.once("close", () => {
      clearTimeout(timer);
      if (closed) return;
      update(undefined);
      console.log("Туннель прерван. Переподключение…");
      retry = setTimeout(run, Math.min(30000, 2000 * 2 ** attempts++));
    });
  }
  run();
  return {
    kill() {
      closed = true;
      clearTimeout(retry);
      child?.kill();
    },
  };
}
