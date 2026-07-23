#!/usr/bin/env node
// One-command setup for the OpenCode Company plugin.
// It builds the plugin, links it into the OpenCode global config directory,
// writes the global plugin wrapper, and registers the package dependency.

import { spawnSync } from "node:child_process"
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import os from "node:os"

const PLUGIN_NAME = "opencode-company"

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..")

function run(cmd, args, cwd = repoRoot, stdio = "inherit") {
  const result = spawnSync(cmd, args, { cwd, stdio, shell: false })
  if (result.status !== 0) {
    throw new Error(`Command failed: ${cmd} ${args.join(" ")} (cwd: ${cwd})`)
  }
  return result
}

function getOpencodeConfigDir() {
  if (process.env.OPENCODE_CONFIG_DIR) {
    return resolve(process.env.OPENCODE_CONFIG_DIR)
  }
  const base = process.env.XDG_CONFIG_HOME || join(os.homedir(), ".config")
  return join(base, "opencode")
}

function ensureDir(dir) {
  mkdirSync(dir, { recursive: true })
}

function buildPlugin() {
  console.log(`[${PLUGIN_NAME}] Building plugin...`)
  run("npm", ["install"])
  run("npm", ["run", "build"])
}

function writeGlobalPluginWrapper(configDir) {
  const pluginsDir = join(configDir, "plugins")
  ensureDir(pluginsDir)
  const wrapperPath = join(pluginsDir, `${PLUGIN_NAME}.ts`)
  const content = `import OpencodeCompanyPlugin from "${PLUGIN_NAME}"\n\nexport default OpencodeCompanyPlugin\n`
  writeFileSync(wrapperPath, content)
  console.log(`[${PLUGIN_NAME}] Wrote global plugin wrapper: ${wrapperPath}`)
}

function readJson(path) {
  if (!existsSync(path)) return {}
  try {
    return JSON.parse(readFileSync(path, "utf8"))
  } catch {
    return {}
  }
}

function writeJson(path, data) {
  writeFileSync(path, JSON.stringify(data, null, 2) + "\n")
}

function registerGlobalPackage(configDir) {
  ensureDir(configDir)
  const pkgPath = join(configDir, "package.json")
  const pkg = readJson(pkgPath)
  pkg.name = pkg.name || "opencode-config"
  pkg.type = pkg.type || "module"
  pkg.dependencies = pkg.dependencies || {}
  pkg.dependencies["@opencode-ai/plugin"] = pkg.dependencies["@opencode-ai/plugin"] || "^1.3.0"
  pkg.dependencies[PLUGIN_NAME] = `file:${repoRoot}`
  writeJson(pkgPath, pkg)
  console.log(`[${PLUGIN_NAME}] Registered plugin in ${pkgPath}`)
}

function installGlobalDependencies(configDir) {
  console.log(`[${PLUGIN_NAME}] Installing dependencies in ${configDir}...`)
  const bun = spawnSync("which", ["bun"], { encoding: "utf8" }).status === 0
  if (bun) {
    run("bun", ["install"], configDir)
  } else {
    run("npm", ["install"], configDir)
  }
}

function main() {
  const configDir = getOpencodeConfigDir()
  console.log(`[${PLUGIN_NAME}] OpenCode config directory: ${configDir}`)

  buildPlugin()
  registerGlobalPackage(configDir)
  writeGlobalPluginWrapper(configDir)
  installGlobalDependencies(configDir)

  console.log(`[${PLUGIN_NAME}] Setup complete.`)
  console.log(`Run:  timeout 180 opencode run "Your request" --model opencode/north-mini-code-free`)
}

main()
