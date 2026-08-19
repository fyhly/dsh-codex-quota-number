# dsh-codex-quota-number

A compact numeric Codex weekly-quota indicator for the DeepSeek Harness Web composer.

It replaces the progress bar with a short readout such as:

```text
87% · 8/25 18:53
```

The full remaining-quota and reset-time description remains available through the tooltip and accessibility label.

## Requirements

- DeepSeek Harness `0.1.0-rc.7`
- [`dsh-codex-connect`](https://github.com/franksong2702/dsh-codex-connect)
- A Web profile with the conversation UI enabled

## Install from GitHub

```bash
dsh plugin --profile web add github:fyhly/dsh-codex-quota-number
```

Restart the DSH Web process after installation, then refresh the existing Web page.

## Install from a local checkout

```bash
dsh plugin --profile web add /path/to/dsh-codex-quota-number
```

## Behavior

- Reads the existing same-origin Codex authentication status endpoint.
- Refreshes quota data every 60 seconds.
- Displays remaining weekly percentage and compact reset date/time.
- Does not persist credentials or quota responses.
