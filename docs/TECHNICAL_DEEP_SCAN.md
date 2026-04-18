# Sift Technical Deep Scan 🛠️

This document provides a high-fidelity technical specification of the Sift architecture, data structures, and execution flow. It is intended for developers and architects.

---

## 1. Input Processing & Diff Decomposition
Sift operates on the delta between the current state and HEAD.

### 1.1 Git Interaction
- **Layer**: `src/input/gitDiff.ts`
- **Execution**: Uses `simple-git` to execute `git diff -U5` (5 lines of context).
- **Strategy**: Captures both staged and unstaged changes to provide a comprehensive "uncommitted autopsy."

### 1.2 State-Machine Parsing
- **Layer**: `src/input/parseDiff.ts`
- **Logic**: Implements a line-by-line state machine to decompose raw unified diff format into `ParsedDiffFile` objects.
- **Key Data Structures**:
  ```typescript
  interface DiffHunk {
    header: string; // e.g., "@@ -1,4 +1,5 @@"
    lines: string[];
    startLine: number;
  }
  ```
- **Technicality**: The parser identifies the "Hunk Header" to anchor findings to specific line numbers, allowing critics to provide pinpoint accuracy.

---

## 2. The Deterministic Critic Pipeline
Sift uses a modular plugin architecture for static analysis.

### 2.1 The Critic Interface
- **Layer**: `src/types/finding.ts`
- **Protocol**: Every critic must implement the `Critic` interface:
  ```typescript
  interface Critic {
    name: string;
    check(file: ParsedDiffFile): Finding[];
  }
  ```

### 2.2 Orchestration Strategy
- **Layer**: `src/core/analysis.ts`
- **Complexity**: O(N * M) where N is the number of files and M is the number of critics.
- **Flow**:
  1. Load user configuration (`loadConfig.ts`).
  2. Instantiate enabled critics.
  3. Execute `critic.check()` in parallel (via `Promise.all`).
  4. Aggregate and filter by `minimumSeverity`.

---

## 3. The TUI Reactive Loop
The TUI is built on `neo-blessed`, which provides a high-level widget API over a raw terminal buffer.

### 3.1 Component Architecture
- **App (`SiftTui`)**: The central orchestrator. Maintains the `Settings` state and handles global key propagation.
- **Components**: Modular classes (`FindingList`, `FindingDetail`, `SettingsMenu`) that hold their own `blessed.box` or `blessed.list` instances.

### 3.2 The Watch-Mode Heartbeat
- **Implementation**: A `setInterval` loop (3000ms) in `App.ts`.
- **State Guard**: Uses an `isAnalyzing` boolean flag to prevent "re-entrant" analysis if a previous scan is still in progress or an LLM call is pending.
- **Diff Diffing**: Stores `lastDiff` (a checksum string) to avoid re-rendering the TUI if the code hasn't changed since the last heartbeat.

---

## 4. LLM Enrichment & Reliability
The "Brain" layer transitions from deterministic findings to educational content.

### 4.1 Prompt Engineering
- **Layer**: `src/llm/providers/groq.ts`
- **Context Management**: Snippets are extracted from `ParsedDiffFile` using the finding's line number. We send only the relevant hunk to keep the context window small and cost-efficient.
- **System Prompting**: Forces the LLM to respond in strict JSON format with specific keys (`eli10`, `betterAnalogy`, etc.).

### 4.2 Error Mitigation & Concurrency
- **Resilient Parsing**: The `parseResponse` utility uses regex to strip LLM conversational noise (e.g., "Here is the JSON you asked for...") and manual JSON validation.
- **Rate Limit Handling**: Implements exponential backoff (2^n) specifically for HTTP 429 status codes.
- **Payload Constraint**: Findings are batches using `Promise.all` but individual requests are isolated to prevent a single LLM failure from crashing the entire scan.

---

## 5. Security & Persistent State
### 5.1 Global Auth Vault
- **Location**: `os.homedir() + "/.siftcfg"`
- **Protocol**: Atomic file writes to prevent corruption if the process is killed during `sift auth`.
- **Priority**: Code uses a "Waterfall" lookup for credentials:
  1. `process.env.GROQ_API_KEY` (Override)
  2. `~/.siftcfg` (Global persistent)
  3. `.env` (Local fallback)

---

## 6. Execution Lifecycle (The "Pipeline")
1. **Initialize**: Commander.js parses CLI args.
2. **Setup**: `loadConfig` merges defaults, `sift.config.json`, and CLI overrides.
3. **Capture**: Git diff is pulled and parsed into hunks.
4. **Scan**: Deterministic critics run regex/logic pass.
5. **Enrich**: If `--llm` or `autoEnrich` is on, the LLM provider upgrades findings.
6. **Output**: Result is piped to either the TUI renderer or the CLI formatter.
