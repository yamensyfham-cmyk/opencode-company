# Installation Guide

## Prerequisites

- [OpenCode CLI](https://opencode.ai) installed (`opencode --version`)
- Node.js 20+ or Bun 1.3+

This plugin is pure TypeScript/JavaScript and has no native binaries, so it runs on **all 32‑bit and 64‑bit architectures** (x86, x64, ARM, ARM64/AArch64) including Ubuntu, Debian, WSL, and Termux.

### Ubuntu / Debian / WSL (x64 or ARM64)

```bash
# 1. Install OpenCode CLI (follow https://opencode.ai/docs/install)
# 2. Install the plugin
curl -fsSL https://bun.sh/install | bash
npm install -g opencode-company

# 3. Register globally
mkdir -p ~/.config/opencode
cat > ~/.config/opencode/opencode.json <<'EOF'
{
  "plugin": ["opencode-company"]
}
EOF
```

### Termux (Android, AArch64/ARM64)

```bash
pkg update
pkg install nodejs-lts openssh git
curl -fsSL https://bun.sh/install | bash
npm install -g opencode-company

mkdir -p ~/.config/opencode
cat > ~/.config/opencode/opencode.json <<'EOF'
{
  "plugin": ["opencode-company"]
}
EOF
```

> Note: choose the `bun` or `nodejs` build that matches your device architecture. OpenCode Company itself does not include native dependencies, so it works on any 32/64‑bit ARM/x86 device once Bun/Node is installed.

## Install the plugin

### From npm

```bash
npm install -g opencode-company
```

### From source

```bash
git clone https://github.com/yamenfhamsy-member/opencode-company.git
cd opencode-company
npm install
npm run build
```

## Register the plugin

### Global registration

Add to `~/.config/opencode/opencode.json`:

```json
{
  "plugin": ["opencode-company"]
}
```

Or with configuration:

```json
{
  "plugin": [
    ["opencode-company", {
      "config": {
        "maxParallelAgents": 4,
        "logLevel": "info"
      }
    }]
  ]
}
```

### Project registration

Add to your project's `opencode.json`:

```json
{
  "plugin": [
    ["opencode-company", { "config": { "enabled": true } }]
  ]
}
```

## Verify

Start OpenCode and run:

```text
List the available agents in the company.
```

You should see the full agent registry returned by `company_list_agents`.
