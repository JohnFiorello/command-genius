const promptInput = document.getElementById("promptInput");
const runBtn = document.getElementById("runBtn");
const clearBtn = document.getElementById("clearBtn");
const saveOutputBtn = document.getElementById("saveOutputBtn");
const buyCoffeeBtn = document.getElementById("buyCoffeeBtn");
const plannedCommand = document.getElementById("plannedCommand");
const statusBox = document.getElementById("statusBox");
const friendlyResult = document.getElementById("friendlyResult");
const historyList = document.getElementById("historyList");
const riskBadge = document.getElementById("riskBadge");
const terminalFallback = document.getElementById("terminalFallback");

let history = [];
let terminalTranscript = "";

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function appendTerminal(text = "") {
  const line = document.createElement("div");
  line.className = "terminal-line";
  line.textContent = text;
  terminalFallback.appendChild(line);
  terminalFallback.scrollTop = terminalFallback.scrollHeight;
  terminalTranscript += `${text}\n`;
}

function appendTerminalHtml(html) {
  const line = document.createElement("div");
  line.className = "terminal-line";
  line.innerHTML = html;
  terminalFallback.appendChild(line);
  terminalFallback.scrollTop = terminalFallback.scrollHeight;

  const temp = document.createElement("div");
  temp.innerHTML = html;
  terminalTranscript += `${temp.textContent || ""}\n`;
}

function setRisk(risk) {
  riskBadge.className = "badge";

  if (risk === "safe") {
    riskBadge.classList.add("badge-safe");
    riskBadge.textContent = "Safe";
    return;
  }

  if (risk === "confirm") {
    riskBadge.classList.add("badge-confirm");
    riskBadge.textContent = "Confirm";
    return;
  }

  if (risk === "manual") {
    riskBadge.classList.add("badge-manual");
    riskBadge.textContent = "Manual only";
    return;
  }

  riskBadge.classList.add("badge-muted");
  riskBadge.textContent = "None";
}

function addHistory(item) {
  history.unshift(item);
  history = history.slice(0, 10);

  historyList.innerHTML = history
    .map(
      (entry) => `
        <div class="history-item">
          <div class="prompt">${escapeHtml(entry.prompt)}</div>
          <div class="meta">${escapeHtml(entry.command)} · ${escapeHtml(entry.riskLabel)}</div>
        </div>
      `
    )
    .join("");
}

function buildManualMessage(interpreted) {
  const parts = [];

  if (interpreted.guidance) {
    parts.push(interpreted.guidance);
  } else {
    parts.push("Command Genius will not run this for you automatically.");
  }

  if (interpreted.warning) {
    parts.push(`Warning: ${interpreted.warning}`);
  }

  parts.push(`Manual command:\n${interpreted.command}`);
  parts.push("The command was copied to your clipboard.");

  return parts.join("\n\n");
}

async function handleRun() {
  try {
    const userText = promptInput.value.trim();

    if (!userText) {
      statusBox.textContent = "Please type something first.";
      return;
    }

    const interpreted = await window.cg.interpret(userText);

    if (!interpreted.ok) {
      statusBox.textContent = interpreted.message || "Unknown request.";
      friendlyResult.textContent = interpreted.suggestion || "Nothing to run.";
      plannedCommand.textContent = "Nothing yet.";
      setRisk(null);

      appendTerminal(`> ${userText}`);
      appendTerminal(interpreted.message || "Command Genius does not know that action yet.");
      if (interpreted.suggestion) {
        appendTerminal(`Hint: ${interpreted.suggestion}`);
      }
      appendTerminal("");
      return;
    }

    plannedCommand.textContent = interpreted.command;
    statusBox.textContent = `Ready: ${interpreted.title}`;
    friendlyResult.textContent = interpreted.description || "Ready.";
    setRisk(interpreted.risk);

    if (interpreted.risk === "confirm") {
      const ok = window.confirm(
        `Command Genius wants to run:\n\n${interpreted.command}\n\nContinue?`
      );

      if (!ok) {
        statusBox.textContent = "Cancelled by user.";
        friendlyResult.textContent = "Nothing ran.";
        appendTerminal(`> ${userText}`);
        appendTerminal(`[Cancelled] ${interpreted.command}`);
        appendTerminal("");
        return;
      }
    }

    if (interpreted.risk === "manual") {
      await window.cg.copyText(interpreted.command);

      const manualMessage = buildManualMessage(interpreted);

      statusBox.textContent = "Manual-only guidance prepared.";
      friendlyResult.textContent = manualMessage;

      appendTerminal(`> ${userText}`);
      appendTerminal("[Manual only]");
      if (interpreted.guidance) {
        appendTerminal(interpreted.guidance);
      }
      if (interpreted.warning) {
        appendTerminal(`WARNING: ${interpreted.warning}`);
      }
      appendTerminalHtml(`<span class="terminal-command-label">Manual command:</span> <span class="terminal-command-strong">${escapeHtml(interpreted.command)}</span>`);
      appendTerminal("Copied command to clipboard instead of running it.");
      appendTerminal("");

      addHistory({
        prompt: userText,
        command: interpreted.command,
        riskLabel: "Manual only"
      });
      return;
    }

    statusBox.textContent = `Running: ${interpreted.command}`;
    friendlyResult.textContent = "Working...";

    appendTerminal(`> ${userText}`);
    appendTerminalHtml(`<span class="terminal-command-strong">$ ${escapeHtml(interpreted.command)}</span>`);
    appendTerminal("");

    const result = await window.cg.runAction(interpreted);

    if (result.response?.stdout) {
      result.response.stdout.split(/\r?\n/).forEach((line) => appendTerminal(line));
    }

    if (result.response?.stderr) {
      appendTerminal("[stderr]");
      result.response.stderr.split(/\r?\n/).forEach((line) => appendTerminal(line));
    }

    if (result.response?.error) {
      appendTerminal("[error]");
      appendTerminal(result.response.error);
    }

    appendTerminal("");

    statusBox.textContent = result.response?.success
      ? "Command completed."
      : "Command finished with an error.";

    friendlyResult.textContent = result.friendlyResult || "Done.";

    addHistory({
      prompt: userText,
      command: interpreted.command,
      riskLabel:
        interpreted.risk === "safe"
          ? "Safe"
          : interpreted.risk === "confirm"
          ? "Confirm"
          : "Manual only"
    });
  } catch (error) {
    statusBox.textContent = `Error: ${error.message}`;
    friendlyResult.textContent = "Check the error text.";
    appendTerminal(`[renderer error] ${error.message}`);
    appendTerminal("");
  }
}

runBtn.addEventListener("click", handleRun);

promptInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    handleRun();
  }
});

clearBtn.addEventListener("click", () => {
  promptInput.value = "";
  statusBox.textContent = "Waiting for input.";
  plannedCommand.textContent = "Nothing yet.";
  friendlyResult.textContent = "Nothing yet.";
  setRisk(null);
});

saveOutputBtn.addEventListener("click", async () => {
  const result = await window.cg.saveOutput(terminalTranscript);
  if (result.ok && result.path) {
    statusBox.textContent = `Saved output to ${result.path}`;
  }
});

buyCoffeeBtn.addEventListener("click", async () => {
  await window.cg.openExternal("https://buymeacoffee.com/johnfiorello");
});

appendTerminal("Command Genius v0.1");
appendTerminal("Type a plain-English Windows command request on the left.");
appendTerminal("");
