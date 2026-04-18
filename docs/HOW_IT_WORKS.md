# How Sift Works (ELI10) 🕵️‍♂️🔍

Welcome to the secret laboratory of Sift! If you’ve ever wondered how Sift looks at your code and says, *"Aha! This looks like a mistake!"*, you’re in the right place.

Imagine Sift as a team of **Detectives** and a **Wise Mentor** working together to check your school project.

---

## 1. The Clue Collector (Git Diff) 📝
When you save your code, Sift looks at what changed. It doesn't look at your whole project (that would be too much!). It only looks at the **Git Diff**—which is like a list of clues about what you just did.

**In the code:** `src/input/gitDiff.ts` and `src/input/parseDiff.ts` handle this.

---

## 2. The Junior Detectives (The Critics) 🕵️
Sift has a team of "Junior Detectives" called **Critics**. These guys are super fast, but they only know how to look for specific things they've seen before.

- **The Safety Detective (`risk.ts`)**: He looks for "Dangerous Situations." If he sees something like `eval` (which is like leaving your front door unlocked), he raises a flag.
- **The Brain Detective (`hallucination.ts`)**: AI sometimes makes up fake names for things. This detective knows a list of real things and checks if your code is using "Imaginary Friends."
- **The Simplicity Detective (`simplify.ts`)**: He looks for "Messy Rooms." If your code is too long or confusing, he suggests cleaning it up.

**Why are they fast?** Because they use **Math** and **Rules** (Regex) instead of thinking. They just match patterns!

---

## 3. The Orchestrator (The Chief) 👮‍♂️
The **Chief Detective** lives in `src/core/analysis.ts`. His job is to tell all the Junior Detectives, *"Go check this file!"* and then gather all their reports into one big list. He's the boss who keeps everyone organized.

---

## 4. The Wise Mentor (The AI/LLM) 🧙‍♂️
Once the detectives find a problem, they aren't very good at explaining **why** it's a problem. That’s when Sift calls the **Wise Mentor** (the LLM).

- **The Autopsy**: The Mentor looks at the clue and writes a story about it. He explains it like you’re 10 years old and gives you an analogy (like comparing a computer bug to a leaky faucet).
- **The Advice**: He also gives you a "Rewrite Suggestion," which is like a secret tip on how to do it better.

**In the code:** This happens in `src/llm/enrich.ts` and `src/llm/providers/groq.ts`.

---

## 5. The Cockpit (The TUI) 🎮
The **Cockpit** (`src/output/tui/App.ts`) is the screen you see. It’s like a video game dashboard.
- **The Heartbeat (Watch Mode)**: Every 3 seconds, the cockpit "pokes" the Chief and asks, *"Anything new?"* This is how the screen updates while you are typing!
- **The Settings Window**: This is where you can change the game rules—like making the detectives look for "Critical" problems only.

---

## 6. The Secure Vault (Auth) 🔐
Your API key is like a secret password to talk to the Wise Mentor. Sift keeps this in a **Vault** (`~/.siftcfg`).
The key is stored on **your computer**, not on a website, so it stays safe and private.

**In the code:** Check `src/core/auth.ts`.

---

## Summary: The Life of a Bug
1. **Change**: You save a file.
2. **Clue**: The clue collector sees the change.
3. **Detection**: The Detectives find a potential mistake.
4. **Enrichment**: The Wise Mentor explains the mistake.
5. **Display**: The Cockpit shows you the beautiful report.

And that’s how Sift turns your "Oops!" into a "Learning Moment"! 🚀
