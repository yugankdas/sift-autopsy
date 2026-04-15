# docs/schema.md

````md
# Sift Finding Schema

## Purpose

Every critic in Sift must return findings in the same structure.

Why:
- keeps critics consistent
- allows concise / normal / deep modes to use the same data
- makes terminal, JSON, GUI, and future integrations easier
- prevents each critic from inventing its own format

---

## Base Finding Structure

```json
{
  "type": "hallucination",
  "severity": "high",
  "confidence": 0.91,
  "title": "Nonexistent API",
  "short": "express.jsonParser() does not exist.",
  "normal": "The code uses express.jsonParser(), but Express only provides express.json().",
  "deep": {
    "explanation": "Express has a built-in middleware called express.json(). The AI invented a different function name that is not part of Express.",
    "syntax": "app.use(express.json())",
    "example": "If you use express.jsonParser(), the app will crash because the function does not exist."
  },
  "suggestion": "Use express.json() instead.",
  "file": "src/server.ts",
  "line": 42
}
````

---

## Fields

### type

What kind of issue this is.

Allowed values:

* `summary`
* `risk`
* `hallucination`
* `simplification`

Why:
The output renderer groups findings by type. For example, all hallucinations appear under the “Hallucinations” section.

---

### severity

How serious the issue is.

Allowed values:

* `low`
* `medium`
* `high`
* `critical`

Why:
A missing semicolon and a hardcoded API key should not be treated equally.

Suggested meaning:

* `low` = minor issue or style concern
* `medium` = should probably be fixed
* `high` = likely bug or bad practice
* `critical` = dangerous, broken, or security-sensitive

---

### confidence

A number from 0 to 1 describing how certain Sift is.

Examples:

* `0.95` = very confident
* `0.60` = maybe wrong

Why:
LLMs are not perfectly reliable. Sift should communicate uncertainty instead of pretending every finding is definitely true.

---

### title

Short name of the finding.

Examples:

* `Nonexistent API`
* `Unsafe Token Storage`
* `Overengineered Structure`

Why:
Useful for terminal output and future GUI cards.

---

### short

One-line version used in `--mode concise`.

Example:

```text
express.jsonParser() does not exist.
```

Why:
Experienced developers do not want a paragraph.

---

### normal

2–3 sentence version used in `--mode normal`.

Why:
Most users want slightly more context without a full explanation.

---

### deep

Expanded explanation used in `--mode deep`.

Contains:

* `explanation`
* `syntax`
* `example`

Why:
Deep mode is for beginners or for understanding unfamiliar concepts.

Example:

```json
"deep": {
  "explanation": "Express includes a built-in function called express.json(). The AI invented a different name.",
  "syntax": "app.use(express.json())",
  "example": "If you call express.jsonParser(), your app will crash because that function is undefined."
}
```

---

### suggestion

What the user should do instead.

Example:

```text
Use express.json() instead.
```

Why:
A criticism without an alternative is not very useful.

---

### file

File where the issue appears.

Example:

```text
src/server.ts
```

Why:
Needed for future integrations and easier navigation.

---

### line

Approximate line number.

Why:
Makes the finding actionable.

---

## Required Fields

Every finding must include:

* type
* severity
* confidence
* title
* short
* suggestion

Optional but recommended:

* normal
* deep
* file
* line

Why:
Even concise mode should always have enough information to be useful.

---

## Report Modes

### Concise Mode

Uses:

* title
* severity
* short
* suggestion

### Normal Mode

Uses:

* title
* severity
* normal
* suggestion

### Deep Mode

Uses:

* title
* severity
* normal
* deep.explanation
* deep.syntax
* deep.example
* suggestion

Why:
The critic should return one rich finding object.
The renderer decides how much of it to display.

````

---

# docs/schema.json

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "Sift Finding",
  "type": "object",
  "required": [
    "type",
    "severity",
    "confidence",
    "title",
    "short",
    "suggestion"
  ],
  "properties": {
    "type": {
      "type": "string",
      "enum": [
        "summary",
        "risk",
        "hallucination",
        "simplification"
      ]
    },
    "severity": {
      "type": "string",
      "enum": [
        "low",
        "medium",
        "high",
        "critical"
      ]
    },
    "confidence": {
      "type": "number",
      "minimum": 0,
      "maximum": 1
    },
    "title": {
      "type": "string"
    },
    "short": {
      "type": "string"
    },
    "normal": {
      "type": "string"
    },
    "deep": {
      "type": "object",
      "properties": {
        "explanation": {
          "type": "string"
        },
        "syntax": {
          "type": "string"
        },
        "example": {
          "type": "string"
        }
      },
      "required": [
        "explanation"
      ]
    },
    "suggestion": {
      "type": "string"
    },
    "file": {
      "type": "string"
    },
    "line": {
      "type": "integer",
      "minimum": 1
    }
  },
  "additionalProperties": false
}
````
