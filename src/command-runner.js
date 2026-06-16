const { exec } = require("child_process");
const { getActionById } = require("./command-registry");
const { summarizeResult } = require("./formatters");

function runWithShell(shell, command) {
  return new Promise((resolve) => {
    const finalCommand = shell === "powershell"
      ? `powershell -NoProfile -ExecutionPolicy Bypass -Command "${escapeForPowerShell(command)}"`
      : command;

    exec(finalCommand, { shell: shell === "powershell" ? undefined : "cmd.exe", timeout: 30000 }, (error, stdout, stderr) => {
      resolve({
        success: !error,
        stdout: stdout || "",
        stderr: stderr || "",
        error: error ? error.message : ""
      });
    });
  });
}

function escapeForPowerShell(command) {
  return command.replace(/"/g, '\\"');
}

async function runAction(payload) {
  const action = getActionById(payload.actionId);
  if (!action) {
    return {
      ok: false,
      message: "Unknown action."
    };
  }

  const command = payload.command || action.buildCommand(payload.params || {});

  if (action.risk === "manual") {
    return {
      ok: true,
      actionId: action.id,
      title: action.title,
      risk: action.risk,
      command,
      ran: false,
      response: {
        success: true,
        stdout: "",
        stderr: "",
        error: ""
      },
      friendlyResult: summarizeResult(action.id, { success: true, stdout: "", stderr: "" })
    };
  }

  const response = await runWithShell(action.shell, command);

  return {
    ok: true,
    actionId: action.id,
    title: action.title,
    risk: action.risk,
    command,
    ran: true,
    response,
    friendlyResult: summarizeResult(action.id, response)
  };
}

module.exports = {
  runAction
};