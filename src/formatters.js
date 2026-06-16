const { getActionById } = require("./command-registry");

function normalize(text) {
  return (text || "")
    .trim()
    .toLowerCase()
    .replace(/[?,!]/g, "")
    .replace(/\s+/g, " ");
}

function resolveIntent(userText) {
  const rawText = (userText || "").trim();
  const text = normalize(userText);

  if (!text) {
    return {
      ok: false,
      type: "empty",
      message: "Please type something first."
    };
  }

  const simpleMatches = [
    {
      actionId: "get_mac_address",
      aliases: [
        "mac address",
        "physical address",
        "adapter address",
        "hardware address",
        "wifi mac",
        "wi fi mac",
        "network adapter address"
      ]
    },
    {
      actionId: "get_ip_address",
      aliases: [
        "ip address",
        "what is my ip",
        "whats my ip",
        "show my ip",
        "ipv4 address",
        "my local ip"
      ]
    },
    {
      actionId: "get_arp_table",
      aliases: [
        "arp",
        "arp table",
        "my arp table",
        "show arp",
        "show arp table",
        "whats my arp table",
        "what is my arp table"
      ]
    },
    {
      actionId: "flush_dns",
      aliases: [
        "flush dns",
        "flush dns cache",
        "clear dns",
        "clear dns cache",
        "reset dns cache"
      ]
    },
    {
      actionId: "renew_ip",
      aliases: [
        "renew ip",
        "renew dhcp",
        "renew address",
        "refresh my ip"
      ]
    },
    {
      actionId: "release_ip",
      aliases: [
        "release ip",
        "release dhcp",
        "drop my ip"
      ]
    },
    {
      actionId: "hostname",
      aliases: [
        "hostname",
        "host name",
        "computer name",
        "pc name",
        "device name",
        "machine name",
        "system name",
        "what is this computers name",
        "what is my computer name"
      ]
    },
    {
      actionId: "windows_version",
      aliases: [
        "windows version",
        "what version of windows",
        "what version of windows am i on",
        "os version",
        "windows build"
      ]
    },
    {
      actionId: "disk_space",
      aliases: [
        "disk space",
        "free space",
        "storage left",
        "hard drive space",
        "how much space is left"
      ]
    },
    {
      actionId: "list_processes",
      aliases: [
        "running processes",
        "running apps",
        "what is using memory",
        "process list",
        "show processes",
        "what is running"
      ]
    },
    {
      actionId: "list_downloads",
      aliases: [
        "list downloads",
        "show downloads",
        "what is in downloads",
        "show my downloads"
      ]
    },
    {
      actionId: "open_downloads",
      aliases: [
        "open downloads",
        "open my downloads folder",
        "open downloads folder"
      ]
    }
  ];

  for (const item of simpleMatches) {
    if (item.aliases.some((alias) => text.includes(alias))) {
      const action = getActionById(item.actionId);
      return buildResolvedAction(action, {}, rawText);
    }
  }

  if (/^(?:end|kill)\s+chrome$/i.test(text)) {
    return buildResolvedAction(
      getActionById("manual_kill_process"),
      { imageName: "chrome.exe" },
      rawText
    );
  }

  if (/^(?:end|kill)\s+explorer$/i.test(text) || /kill explorer\.?exe$/i.test(text)) {
    return buildResolvedAction(
      getActionById("manual_kill_explorer"),
      {},
      rawText
    );
  }

  if (/disable firewall/i.test(text) || /turn off firewall/i.test(text)) {
    return buildResolvedAction(
      getActionById("manual_disable_firewall"),
      {},
      rawText
    );
  }

  if (/show wifi passwords/i.test(text) || /show wi fi passwords/i.test(text) || /show saved wifi passwords/i.test(text)) {
    return buildResolvedAction(
      getActionById("manual_show_wifi_passwords"),
      {},
      rawText
    );
  }

  if (/reset network stack/i.test(text) || /reset winsock/i.test(text)) {
    return buildResolvedAction(
      getActionById("manual_reset_network_stack"),
      {},
      rawText
    );
  }

  if (/change my dns/i.test(text) || /set dns/i.test(text)) {
    const dnsMatch = rawText.match(/\b(\d{1,3}(?:\.\d{1,3}){3})\b/);
    const dns = dnsMatch ? dnsMatch[1] : "8.8.8.8";

    return buildResolvedAction(
      getActionById("manual_change_dns"),
      { adapterName: "Wi-Fi", dns },
      rawText
    );
  }

  if (/format\s+([a-z]):/i.test(text) || /format my\s+([a-z])\s+drive/i.test(text)) {
    const match = rawText.match(/([a-zA-Z]):/);
    const driveLetter = match ? `${match[1].toUpperCase()}:` : "D:";

    return buildResolvedAction(
      getActionById("manual_format_drive"),
      { driveLetter },
      rawText
    );
  }

  const pingMatch = rawText.match(/^(?:ping|test connection to|check connection to)\s+(.+)$/i);
  if (pingMatch) {
    let target = pingMatch[1].trim();

    if (/^[a-z0-9-]+$/i.test(target) && !target.includes(".")) {
      target = `${target}.com`;
    }

    const action = getActionById("ping_target");
    return buildResolvedAction(action, { target }, rawText);
  }

  const tracertMatch = rawText.match(/^(?:tracert|trace route to|trace to)\s+(.+)$/i);
  if (tracertMatch) {
    let target = tracertMatch[1].trim();

    if (/^[a-z0-9-]+$/i.test(target) && !target.includes(".")) {
      target = `${target}.com`;
    }

    const action = getActionById("tracert_target");
    return buildResolvedAction(action, { target }, rawText);
  }

  const deleteMatch = rawText.match(/^(?:delete|remove)\s+(.+)$/i);
  if (deleteMatch) {
    const target = deleteMatch[1].trim();
    const action = getActionById("manual_delete_example");
    return buildResolvedAction(action, { target }, rawText);
  }

  return {
    ok: false,
    type: "unknown",
    message: "Command Genius does not know that action yet.",
    suggestion:
      "Try: what's my mac address, what is my computer name, arp table, flush dns, ping openai.com, show wifi passwords"
  };
}

function buildResolvedAction(action, params, userText) {
  const command = action.buildCommand(params);

  return {
    ok: true,
    type: "action",
    userText,
    actionId: action.id,
    title: action.title,
    description: action.description,
    guidance: action.guidance || "",
    warning: action.warning || "",
    risk: action.risk,
    shell: action.shell,
    params,
    command
  };
}

module.exports = {
  resolveIntent
};