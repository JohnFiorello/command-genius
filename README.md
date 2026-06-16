Command Genius is a Windows desktop MVP that lets you type plain-English requests and translate them into real Windows command-line actions.

It is designed as a safer command launcher, not an unrestricted shell agent.

## What it does

Command Genius currently supports a curated set of Windows tasks such as:

- MAC address lookup
- IP address lookup
- ARP table lookup
- hostname lookup
- Windows version lookup
- disk space lookup
- process listing
- listing Downloads
- opening Downloads
- DNS flush
- IP release / renew
- ping
- tracert

It also supports **manual-only guidance** for more sensitive actions. In those cases, Command Genius:

- recognizes the request
- shows the command you would use
- explains what it does
- warns about the risk
- copies the command to your clipboard
- does **not** run it automatically

## Safety model

Command Genius uses simple action tiers:

- **Safe** — runs automatically
- **Confirm** — asks before running
- **Manual only** — never runs through the app; command is shown and copied instead

## Current MVP limitations

- Windows only
- curated command coverage, not full shell coverage
- rule and alias based intent matching
- no cloud AI or LLM intent parser yet
- no browser-based local execution

## Why this exists

A lot of useful Windows tasks still require command-line knowledge. Most people end up searching the web to remember commands. Command Genius is an attempt to make those tasks accessible in plain English while keeping risky actions gated.

## Example prompts

- what's my mac address
- what's my ip address
- arp table
- what version of windows am i on
- disk space
- running processes
- ping openai.com
- trace route to google.com
- flush dns
- open downloads folder
- show wifi passwords
- end chrome

## Development setup

Requirements:

- Windows
- Node.js
- npm

If you like this project, buy me a coffee! https://buymeacoffee.com/johnfiorello