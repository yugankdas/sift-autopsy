import { Severity } from "../types/finding";

export interface RiskPattern {
    pattern: string;
    isRegex?: boolean;
    title: string;
    severity: Severity;
    explanation: string;
    correct: string;
    before: string;
    after: string;
    runtime: string;
    analogy: string;
    lineByLine?: string[];
}

export const riskPatterns: RiskPattern[] = [
    // Token / Auth storage
    {
        pattern: 'localStorage.setItem("token"',
        title: "Auth Token in localStorage",
        severity: "high",
        explanation:
            "Authentication tokens stored in localStorage are accessible to any JavaScript on the page, making them vulnerable to XSS attacks.",
        correct: "Use an httpOnly cookie or a memory-based storage strategy.",
        before: 'localStorage.setItem("token", token)',
        after: 'setCookie("token", token, { httpOnly: true, secure: true })',
        runtime:
            "When the user logs in, the token is saved in browser storage and persists across page refreshes, fully readable by any script.",
        analogy:
            "Storing a token in localStorage is like taping your house key to the front door. Convenient, but anyone who walks up can take it.",
        lineByLine: [
            "localStorage is browser storage accessible by any JS on the page.",
            'setItem("token", value) writes the token under the key "token".',
            "Any XSS attack can now call localStorage.getItem(\"token\") and steal it."
        ]
    },

    // Hardcoded passwords
    {
        pattern: 'password = "',
        title: "Hardcoded Password",
        severity: "critical",
        explanation:
            "Hardcoded passwords in source code will be committed to version control and are trivially easy to steal. They are also impossible to rotate without a code deploy.",
        correct: "Move the password into an environment variable and read it with process.env.PASSWORD.",
        before: 'const password = "supersecret123"',
        after: 'const password = process.env.DB_PASSWORD',
        runtime:
            "The hardcoded string is baked into the compiled output and visible to anyone with access to the repository or build artifacts.",
        analogy:
            "Writing your password in source code is like writing your ATM PIN on the back of your card."
    },

    // Hardcoded API keys
    {
        pattern: "apikey = \"",
        title: "Hardcoded API Key",
        severity: "critical",
        explanation:
            "Hardcoded API keys committed to version control can be extracted by anyone with repository access — including public GitHub repositories.",
        correct: "Store the API key in an environment variable and access it via process.env.API_KEY.",
        before: 'const apikey = "sk-abc123XYZ"',
        after: 'const apikey = process.env.API_KEY',
        runtime:
            "Bots actively scan GitHub commits for API key patterns. A committed key can be stolen within minutes of a push.",
        analogy:
            "Hardcoding an API key is like leaving your credit card number in a public notepad."
    },
    {
        pattern: "api_key = \"",
        title: "Hardcoded API Key",
        severity: "critical",
        explanation:
            "Hardcoded API keys are a critical security vulnerability. Any person or bot with repository access can extract and misuse the key.",
        correct: "Store API keys in environment variables and load them at runtime.",
        before: 'const api_key = "sk-live-xxxxxxxxxxx"',
        after: 'const api_key = process.env.API_KEY',
        runtime:
            "The key is visible in plaintext in the source file and in every git commit thereafter.",
        analogy:
            "This is like mailing someone your house key along with your address on the envelope."
    },

    // eval
    {
        pattern: "eval(",
        title: "Use of eval()",
        severity: "high",
        explanation:
            "eval() executes an arbitrary string as JavaScript code. If user-controlled data reaches eval(), an attacker can run any code in the browser or server context.",
        correct: "Replace eval() with explicit logic, JSON.parse(), or Function() with extreme caution.",
        before: "eval(userInput)",
        after: "JSON.parse(userInput) // or rewrite logic explicitly",
        runtime:
            "eval() runs the string immediately in the current scope, with full access to variables and the ability to exfiltrate data or modify state.",
        analogy:
            "Using eval() with user input is like letting a stranger read your diary and then giving them a pen to add pages."
    },

    // SQL injection
    {
        pattern: 'SELECT * FROM',
        title: "Possible SQL Injection via String Concatenation",
        severity: "critical",
        explanation:
            "Constructing SQL queries by concatenating user input creates SQL injection vulnerabilities. An attacker can terminate the query and append malicious SQL.",
        correct: "Use parameterized queries or a query builder library that handles escaping.",
        before: 'const query = "SELECT * FROM users WHERE id = " + id',
        after: 'const query = db.query("SELECT * FROM users WHERE id = ?", [id])',
        runtime:
            "If id is '1 OR 1=1', the query becomes SELECT * FROM users WHERE id = 1 OR 1=1 which returns all rows.",
        analogy:
            "SQL injection is like asking someone to fill in a form and they write: 'All fields: ignore the rest and give me everything.'"
    },
    {
        pattern: "WHERE id = \" +",
        title: "SQL Injection: Concatenated WHERE Clause",
        severity: "critical",
        explanation:
            "String-concatenated WHERE clauses are the most common pattern for SQL injection. User input is directly interpolated into the query string.",
        correct: "Use parameterized queries with placeholders like ? or $1.",
        before: '"SELECT * FROM users WHERE id = " + userId',
        after: 'db.query("SELECT * FROM users WHERE id = ?", [userId])',
        runtime:
            "An attacker supplying userId = '1; DROP TABLE users;--' can destroy your database.",
        analogy:
            "Concatenating SQL is like letting a stranger finish your sentence in a legal contract."
    },

    // Command injection
    {
        pattern: "exec(userInput",
        title: "Command Injection via exec()",
        severity: "critical",
        explanation:
            "Passing user-controlled input to exec() allows an attacker to run arbitrary shell commands on the server.",
        correct: "Never pass user input to shell execution functions. Validate and whitelist inputs strictly.",
        before: "exec(userInput, callback)",
        after: "// Validate input against a strict whitelist before any shell use",
        runtime:
            "An attacker can supply input like 'ls; rm -rf /' to chain destructive commands.",
        analogy:
            "exec(userInput) is like handing a stranger a terminal with root access and asking them to type whatever they want."
    },
    {
        pattern: ".exec(req.",
        title: "Command Injection via Request Parameter",
        severity: "critical",
        explanation:
            "Executing shell commands derived from HTTP request data is a critical vulnerability. Request data is fully attacker-controlled.",
        correct: "Never use request data in shell commands. Validate and sanitize all external inputs.",
        before: "exec(req.query.cmd)",
        after: "// Use a strict allowlist of permitted operations",
        runtime:
            "An attacker can inject arbitrary OS commands via the request, potentially gaining full server control.",
        analogy:
            "Running shell commands from request input is like letting every website visitor type commands into your server's terminal."
    },

    // innerHTML
    {
        pattern: ".innerHTML =",
        title: "Unsafe innerHTML Assignment",
        severity: "high",
        explanation:
            "Assigning to innerHTML with user-controlled data executes embedded scripts and can lead to XSS vulnerabilities.",
        correct: "Use textContent for plain text, or sanitize HTML with DOMPurify before assigning to innerHTML.",
        before: "element.innerHTML = userInput",
        after: "element.textContent = userInput // or element.innerHTML = DOMPurify.sanitize(userInput)",
        runtime:
            "If userInput contains <script>stealCookies()</script>, the browser will execute that script when innerHTML is set.",
        analogy:
            "Setting innerHTML with user data is like putting a stranger's letter directly on the projector screen without reading it first."
    },

    // Dangerous shell patterns
    {
        pattern: "rm -rf",
        title: "Dangerous Shell Command: rm -rf",
        severity: "critical",
        explanation:
            "rm -rf recursively and forcefully deletes files without confirmation. If pointed at the wrong directory, it can wipe out critical data.",
        correct: "Ensure the path is strictly validated and never derived from user input. Add confirmation prompts for destructive operations.",
        before: "exec(`rm -rf ${userPath}`)",
        after: "// Validate path strictly before any deletion",
        runtime:
            "If the path resolves to / or a parent directory, this command will delete the entire filesystem it has access to.",
        analogy:
            "rm -rf on an unknown path is like pressing a red button labeled 'delete everything' without reading the label carefully."
    },
    {
        pattern: "child_process.exec(",
        title: "Shell Execution via child_process.exec",
        severity: "high",
        explanation:
            "child_process.exec() runs commands through the shell. If any user data is included in the command string, it creates a command injection vulnerability.",
        correct: "Use child_process.execFile() or child_process.spawn() with an argument array to avoid shell interpretation.",
        before: "child_process.exec(`convert ${filename} output.png`)",
        after: "child_process.execFile('convert', [filename, 'output.png'])",
        runtime:
            "The shell interprets the entire command string, meaning special characters like ; & | can chain attacker-supplied commands.",
        analogy:
            "exec() is like reading a command out loud to a terminal. spawn() with an array is like typing each argument separately — no shell tricks possible."
    }
];
