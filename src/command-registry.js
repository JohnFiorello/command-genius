const ACTIONS = [
  {
    id: "get_mac_address",
    title: "Get MAC address",
    description: "Show the physical address for network adapters.",
    risk: "safe",
    shell: "cmd",
    buildCommand: () => "getmac /v /fo list"
  },
  {
    id: "get_ip_address",
    title: "Get IP address",
    description: "Show IPv4 information for network adapters.",
    risk: "safe",
    shell: "cmd",
    buildCommand: () => "ipconfig"
  },
  {
    id: "get_arp_table",
    title: "Get ARP table",
    description: "Show the local ARP table.",
    risk: "safe",
    shell: "cmd",
    buildCommand: () => "arp -a"
  },
  {
    id: "flush_dns",
    title: "Flush DNS",
    description: "Clear the local DNS resolver cache.",
    risk: "confirm",
    shell: "cmd",
    buildCommand: () => "ipconfig /flushdns"
  },
  {
    id: "renew_ip",
    title: "Renew IP",
    description: "Ask DHCP for a fresh IP lease.",
    risk: "confirm",
    shell: "cmd",
    buildCommand: () => "ipconfig /renew"
  },
  {
    id: "release_ip",
    title: "Release IP",
    description: "Release the current DHCP IP lease.",
    risk: "confirm",
    shell: "cmd",
    buildCommand: () => "ipconfig /release"
  },
  {
    id: "hostname",
    title: "Get hostname",
    description: "Show this computer's hostname.",
    risk: "safe",
    shell: "cmd",
    buildCommand: () => "hostname"
  },
  {
    id: "windows_version",
    title: "Get Windows version",
    description: "Show Windows edition, version, and build details.",
    risk: "safe",
    shell: "powershell",
    buildCommand: () =>
      "Get-CimInstance Win32_OperatingSystem | Select-Object Caption, Version, BuildNumber | Format-List"
  },
  {
    id: "disk_space",
    title: "Get disk space",
    description: "Show disk size and free space.",
    risk: "safe",
    shell: "powershell",
    buildCommand: () =>
      "Get-PSDrive -PSProvider FileSystem | Select-Object Name,Used,Free | Format-Table -AutoSize"
  },
  {
    id: "list_processes",
    title: "List processes",
    description: "Show running processes.",
    risk: "safe",
    shell: "powershell",
    buildCommand: () =>
      "Get-Process | Sort-Object CPU -Descending | Select-Object -First 20 ProcessName, Id, CPU | Format-Table -AutoSize"
  },
  {
    id: "ping_target",
    title: "Ping target",
    description: "Ping a host or IP address.",
    risk: "safe",
    shell: "cmd",
    buildCommand: (params) => `ping ${params.target}`
  },
  {
    id: "tracert_target",
    title: "Trace route",
    description: "Run tracert to a host or IP address.",
    risk: "confirm",
    shell: "cmd",
    buildCommand: (params) => `tracert ${params.target}`
  },
  {
    id: "list_downloads",
    title: "List Downloads",
    description: "List files in the Downloads folder.",
    risk: "safe",
    shell: "powershell",
    buildCommand: () =>
      'Get-ChildItem "$env:USERPROFILE\\Downloads" | Select-Object Name, Length, LastWriteTime | Format-Table -AutoSize'
  },
  {
    id: "open_downloads",
    title: "Open Downloads",
    description: "Open the Downloads folder in File Explorer.",
    risk: "confirm",
    shell: "cmd",
    buildCommand: () => 'start "" "%USERPROFILE%\\Downloads"'
  },

  {
    id: "manual_delete_example",
    title: "Manual delete example",
    description: "Show a delete command but do not run it automatically.",
    risk: "manual",
    shell: "cmd",
    guidance:
      "Command Genius will not delete files for you. If you want to do that manually in Command Prompt, use the command below carefully.",
    warning:
      "Warning: deleting files is destructive and may be irreversible.",
    buildCommand: (params) => `del "${params.target || "C:\\path\\to\\file.txt"}"`
  },
  {
    id: "manual_kill_process",
    title: "End a process manually",
    description: "Show how to end a process in Command Prompt.",
    risk: "manual",
    shell: "cmd",
    guidance:
      "Command Genius will not terminate processes for you. If you want to do it yourself in Command Prompt, use the command below.",
    warning:
      "Warning: ending the wrong process can close apps or destabilize Windows.",
    buildCommand: (params) => `taskkill /IM "${params.imageName || "chrome.exe"}" /F`
  },
  {
    id: "manual_kill_explorer",
    title: "End Explorer manually",
    description: "Show how to end Windows Explorer in Command Prompt.",
    risk: "manual",
    shell: "cmd",
    guidance:
      "Command Genius will not kill Explorer for you. If you want to do that manually in Command Prompt, use the command below.",
    warning:
      "Warning: ending Explorer will close the desktop shell and taskbar until it is restarted.",
    buildCommand: () => 'taskkill /IM "explorer.exe" /F'
  },
  {
    id: "manual_disable_firewall",
    title: "Disable firewall manually",
    description: "Show how to disable Windows Firewall in Command Prompt.",
    risk: "manual",
    shell: "cmd",
    guidance:
      "Command Genius will not disable Windows Firewall for you. If you choose to do it manually in an elevated Command Prompt, use the command below.",
    warning:
      "Warning: disabling the firewall reduces system security and may expose your device to network threats.",
    buildCommand: () => "netsh advfirewall set allprofiles state off"
  },
  {
    id: "manual_show_wifi_passwords",
    title: "Show saved Wi-Fi passwords manually",
    description: "Show the commands used to inspect saved Wi-Fi profiles and keys.",
    risk: "manual",
    shell: "cmd",
    guidance:
      "Command Genius will not reveal saved Wi-Fi passwords directly. If you want to inspect saved profiles manually, use the commands below in Command Prompt.",
    warning:
      "Warning: these commands can expose saved network credentials to anyone viewing the screen.",
    buildCommand: () =>
      'netsh wlan show profiles && netsh wlan show profile name="YOUR_WIFI_NAME" key=clear'
  },
  {
    id: "manual_change_dns",
    title: "Change DNS manually",
    description: "Show how to change adapter DNS settings with netsh.",
    risk: "manual",
    shell: "cmd",
    guidance:
      "Command Genius will not change DNS settings for you. If you want to do it yourself in an elevated Command Prompt, use the command below and replace the adapter name if needed.",
    warning:
      "Warning: changing DNS can break connectivity if the adapter name or server addresses are wrong.",
    buildCommand: (params) =>
      `netsh interface ip set dns name="${params.adapterName || "Wi-Fi"}" static ${params.dns || "8.8.8.8"}`
  },
  {
    id: "manual_reset_network_stack",
    title: "Reset network stack manually",
    description: "Show how to reset Winsock and TCP/IP settings.",
    risk: "manual",
    shell: "cmd",
    guidance:
      "Command Genius will not reset the network stack for you. If you want to do it manually in an elevated Command Prompt, use the commands below.",
    warning:
      "Warning: resetting the network stack can disconnect networking and usually requires a restart.",
    buildCommand: () => "netsh winsock reset && netsh int ip reset"
  },
  {
    id: "manual_format_drive",
    title: "Format a drive manually",
    description: "Show how a drive format command would look.",
    risk: "manual",
    shell: "cmd",
    guidance:
      "Command Genius will not format drives for you. If you intentionally want to format a drive manually in Command Prompt, the command below is the general pattern.",
    warning:
      "Warning: formatting a drive erases data.",
    buildCommand: (params) => `format ${params.driveLetter || "D:"} /FS:NTFS`
  }
];

function getActionById(id) {
  return ACTIONS.find((action) => action.id === id) || null;
}

function getAllActions() {
  return ACTIONS;
}

module.exports = {
  ACTIONS,
  getActionById,
  getAllActions
};