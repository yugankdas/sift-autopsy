# Sift v1 Specification

## Purpose

Sift is a CLI tool that reviews AI-generated code before the user trusts it.

Unlike a coding assistant, Sift does not generate code.
It analyzes changed code and returns:

* a concise explanation
* potential risks
* likely hallucinated APIs or incorrect assumptions
* simpler alternatives when the code is unnecessarily complex

The first version must be intentionally narrow.

---

# Why We Are Starting With a Spec

Before writing code, we need to define exactly what Sift is and is not.

If we skip this step and start coding immediately:

* every critic will return different formats
* the CLI will drift in scope
* prompts will become inconsistent
* Antigravity will generate mismatched code

The spec is the source of truth for the entire project.

---

# v1 Scope

Sift v1 must remain intentionally narrow.

The goal of v1 is not to build the full vision.
The goal is to prove that Sift can reliably analyze a git diff and explain it at different levels of depth.

Sift v1 includes:

* CLI only
* One command:

```text
sift review
```

* Input:

  * current git diff
  * optional file path

* Output sections:

  * Summary
  * Risks
  * Hallucinations
  * Simpler Alternatives

* Report modes:

```text
--mode concise
--mode normal
--mode deep
```

Meaning:

* `concise` = short review for experienced developers
* `normal` = balanced explanation
* `deep` = beginner-friendly explanation with syntax breakdowns and examples

The findings themselves should remain the same across all modes.
Only the amount of explanation should change.

Sift v1 supports:

```text
sift review
sift review --mode concise
sift review --mode normal
sift review --mode deep
sift review src/auth.ts
```

Sift v1 does NOT include:

* Antigravity integration
* VS Code integration
* GUI or TUI
* Multiple LLM providers
* Multi-agent critics
* Challenge mode
* Learning mode
* Automatic fixes
* Config files
* Live file watching
* Persistent memory
* Dedicated security critic

Those belong in future versions.

---

# Inputs

For v1, Sift accepts:

1. Current git diff
2. Optional file path

Examples:

```text
sift review
sift review src/auth.ts
```

Internally, Sift should extract:

* changed file names
* added/removed lines
* diff text

---

# Report Modes

Sift should support multiple levels of explanation depth.

Why:
A beginner using Antigravity may want to understand every line, while an experienced developer only wants a concise review.

The same findings should therefore be renderable in different styles.

Supported modes:

```text
--mode concise
--mode normal
--mode deep
```

## Concise Mode

For experienced developers.

Only show:

* short summary
* high-priority risks
* likely hallucinations
* brief alternative suggestions

Example:

```text
Summary
Adds JWT auth and route guard.

Risk
- Token stored in localStorage.

Hallucination
- express.jsonParser() does not exist.
```

## Normal Mode

Default mode.

Show:

* concise summary
* findings with short explanations
* 1-2 sentence rationale

Example:

```text
Risk
- Token stored in localStorage.
  localStorage is vulnerable to XSS. Consider httpOnly cookies instead.
```

## Deep Mode

For learning and understanding.

Show:

* beginner-friendly explanation
* what changed
* why it works
* syntax explanation
* small examples
* simpler explanation of any important concept

The tone should be closer to "ELI10" than expert documentation.

Example:

```text
Hallucination
- express.jsonParser() does not exist.

Why this is a problem:
Express already includes a built-in function called express.json().
The AI invented a different name.

Correct version:

app.use(express.json())

Think of it like calling a button that is not actually in the menu.
```

Internally, Sift should generate one structured set of findings and then render them differently depending on the selected mode.

Do NOT create separate critics for each mode.
That would create duplication and inconsistent behavior.

Instead:

* critics return raw findings
* output layer chooses how much explanation to show

---

# Output

The terminal output should always contain these sections in this order:

1. Summary
2. Risks
3. Hallucinations
4. Simpler Alternatives

Example:

```text
Summary
Added JWT authentication and route protection.

Risks
- Token stored in localStorage.

Hallucinations
- express.jsonParser() does not exist.

Simpler Alternatives
- You do not need a separate AuthService class here.
```

---

# Internal Finding Schema

Every finding in Sift must follow exactly this structure:

```json
{
  "type": "hallucination",
  "severity": "high",
  "confidence": 0.91,
  "title": "Nonexistent API",
  "message": "express.jsonParser() does not exist.",
  "suggestion": "Use express.json() instead.",
  "file": "src/server.ts",
  "line": 42
}
```

Allowed values:

```text
Type:
- summary
- risk
- hallucination
- simplification

Severity:
- low
- medium
- high
- critical
```

---

# Required Folder Structure

```text
sift/
├── src/
│   ├── cli/
│   ├── input/
│   ├── critics/
│   └── output/
├── prompts/
├── docs/
├── tests/
└── examples/
```

Minimal required files:

```text
src/cli/review.ts
src/input/gitDiff.ts
src/critics/explain.ts
src/output/terminal.ts
```

---

# Why These Files Exist

`gitDiff.ts`

* isolates all git-related logic
* makes future file/path support easier

`explain.ts`

* first critic
* easiest way to prove the system works

`terminal.ts`

* keeps formatting separate from analysis
* later allows JSON, GUI, and VS Code output

We are separating these now because otherwise everything ends up in one huge file and becomes impossible to extend.

---

# Immediate Next Goal

The first milestone is not intelligence.

The first milestone is:

```text
sift review
```

successfully:

* finds changed files
* reads the git diff
* prints a placeholder explanation

Example acceptable output:

```text
Loaded 2 changed files.
Diff length: 184 lines.
[placeholder explanation]
```

If that does not work reliably, there is no point building critics or prompts yet.
