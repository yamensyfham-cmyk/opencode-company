# Configuration Guide

Configuration is passed through the OpenCode `plugin` array.

```json
{
  "plugin": [
    ["opencode-company", {
      "config": {
        "enabled": true,
        "maxRetries": 3,
        "retryDelayMs": 500,
        "maxParallelAgents": 6,
        "useStructuredOutput": true,
        "logLevel": "info",
        "progressReporting": true,
        "autoRunOnMessage": false,
        "staticTriggers": ["no backend", "frontend only", "static website", "static app"],
        "language": "user"
      }
    }]
  ]
}
```

## Options

| Option | Type | Description |
|--------|------|-------------|
| `enabled` | boolean | Whether the plugin is active. |
| `maxRetries` | number | Retries per failed agent prompt. |
| `retryDelayMs` | number | Base delay between retries. |
| `maxParallelAgents` | number | Max agents to run in parallel. |
| `useStructuredOutput` | boolean | Use `json_schema` with OpenCode SDK for agent results. |
| `logLevel` | string | One of `silent`, `error`, `warn`, `info`, `debug`. |
| `progressReporting` | boolean | Report workflow progress via `client.app.log`. |
| `autoRunOnMessage` | boolean | Reserved for future auto-trigger behavior. |
| `staticTriggers` | string[] | Lowercase phrases that force static-app mode. |
| `language` | string | `user` to match the request, or `en` / `ar`. |
| `defaultModel` | object | Optional `{ providerID, modelID }` for all agent prompts. |

## Per-project overrides

Project-level `opencode.json` overrides global settings for that project only.
