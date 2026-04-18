# Sift Configuration Guide ⚙️

Sift is designed to be "zero-config" by default, but you can fine-tune every part of the autopsy through the `sift.config.json` file.

## 🛠️ The `sift init` Command
The easiest way to get started is by running:
```bash
sift init
```
This generates a template `sift.config.json` in your current directory with all the default settings and a link to the schema.

---

## 📄 Dictionary of Options

### `mode`
Defines the depth of the AI autopsy.
- **`concise`**: A single sentence summary. Fast and cheap.
- **`normal`** (Default): One sentence summary + a child-friendly (ELI10) explanation.
- **`deep`**: The full autopsy. Includes analogies, line-by-line breakdowns, and rewrite suggestions.

### `minimumSeverity`
Filters the findings displayed in the TUI/CLI.
- `low` (Default): Show everything.
- `medium`: Ignore trivial complexity issues.
- `high`: Show only risky patterns and hallucinations.
- `critical`: Show only immediate security threats.

### `enabledCritics`
A list of the "detectives" you want to run.
- `summary`: High-level overview of the change.
- `risk`: Security and safety scanner.
- `hallucination`: Checks for fake APIs and made-up logic.
- `simplification`: Identifies over-engineered code.

### `ignore`
An array of glob patterns for files or directories that Sift should never scan (e.g., node_modules, generated assets).

---

## 💡 Example Configurations

### The Security-First Config
Focuses only on high-risk changes and hallucinations.
```json
{
  "mode": "deep",
  "minimumSeverity": "high",
  "enabledCritics": ["risk", "hallucination"]
}
```

### The "Teach Me" Config
Ideal for junior developers who want deep explanations and analogies for every minor change.
```json
{
  "mode": "deep",
  "minimumSeverity": "low",
  "enabledCritics": ["summary", "risk", "hallucination", "simplification"]
}
```
