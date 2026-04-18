export interface SummaryPattern {
    id: string;
    trigger: string;     // substring to match in the diff content
    title: string;
    short: string;
    normal: string;
    explanation: string;
    runtime: string;
    analogy: string;
    before: string;
    after: string;
    syntax: string;
    example: string;
    lineByLine: string[];
    suggestion: string;
}

export const summaryPatterns: SummaryPattern[] = [
    {
        id: "console-log",
        trigger: "console.log(",
        title: "Debug Logging Added",
        short: "The diff adds console.log statements.",
        normal: "The change introduces console.log statements, likely for debugging purposes.",
        explanation:
            "console.log is a debugging tool used to inspect values during development. It has no effect on program logic but adds noise to production logs and can leak sensitive data.",
        runtime:
            "Every console.log call writes to stdout synchronously. In high-throughput production code this can noticeably impact performance.",
        analogy:
            "Adding console.log is like leaving sticky notes on every page of a book. Helpful while you're writing, but you'd want to remove them before publishing.",
        before: "// no logging",
        after: 'console.log("user:", user)',
        syntax: 'console.log(value)',
        example: 'console.log(user) prints the full user object to the terminal or browser console.',
        lineByLine: [
            "console is the global debugging object available in Node and all browsers.",
            "log(...) writes its arguments to stdout or the browser console.",
            "Multiple arguments are printed space-separated."
        ],
        suggestion: "Remove console.log calls before shipping to production, or replace with a structured logger."
    },
    {
        id: "async-logic",
        trigger: "async ",
        title: "Asynchronous Logic Added",
        short: "The diff introduces async functions or awaited calls.",
        normal: "The change adds asynchronous code. This means the function does not complete immediately — it returns a Promise that resolves later.",
        explanation:
            "async/await is syntactic sugar over Promises. An async function always returns a Promise. Callers must await it or chain .then() to receive the result. Forgetting to await is a common bug.",
        runtime:
            "The async function begins executing synchronously until it hits an await, then yields control back to the event loop until the awaited Promise resolves.",
        analogy:
            "An async function is like placing an order at a restaurant. You place the order (call the function), then do other things while the kitchen works. When the food is ready, you eat (the await resolves).",
        before: "function loadUser(id) { return fetchUser(id); }",
        after: "async function loadUser(id) { return await fetchUser(id); }",
        syntax: "async function name() { const result = await somePromise(); }",
        example: "const data = await fetch('/api/users').then(r => r.json())",
        lineByLine: [
            "async marks the function as asynchronous — it will return a Promise.",
            "await pauses execution of the current function until the Promise resolves.",
            "Errors in async functions must be caught with try/catch or .catch()."
        ],
        suggestion: "Ensure all async calls are properly awaited and errors are handled with try/catch."
    },
    {
        id: "fetch-call",
        trigger: "fetch(",
        title: "Network Request Added",
        short: "The diff introduces a fetch() call to an external API.",
        normal: "The change makes a network request using the fetch API. This introduces a dependency on an external service and asynchronous behavior.",
        explanation:
            "fetch() makes an HTTP request and returns a Promise that resolves to a Response object. The response body must be explicitly parsed (e.g. .json() or .text()). Network calls can fail due to connectivity issues, rate limits, or server errors.",
        runtime:
            "fetch() is non-blocking. The result is not immediately available — your code continues running until the await resolves or the .then() fires.",
        analogy:
            "Calling fetch() is like sending a letter and waiting for a reply. You don't get the answer instantly — you have to wait for the postal system to deliver it.",
        before: "// no external calls",
        after: "const res = await fetch('/api/data'); const data = await res.json();",
        syntax: "const response = await fetch(url, options);",
        example: "const data = await fetch('/api/users').then(r => r.json())",
        lineByLine: [
            "fetch(url) sends an HTTP GET request by default.",
            "The returned Promise resolves to a Response object, not the data itself.",
            "You must call .json(), .text(), or .blob() to extract the response body."
        ],
        suggestion: "Add error handling for failed network requests (e.g. check res.ok before parsing)."
    },
    {
        id: "react-hook",
        trigger: "useEffect(",
        title: "React Side Effect Hook Added",
        short: "The diff introduces a useEffect call.",
        normal: "The change adds a useEffect hook, which runs side effects in a React component. This commonly triggers data fetching, subscriptions, or DOM manipulation.",
        explanation:
            "useEffect runs after every render by default, or after specific values change if a dependency array is provided. Forgetting the dependency array causes infinite re-renders. Omitting a dependency causes stale closures.",
        runtime:
            "useEffect runs asynchronously after the browser has painted. It does not block the render. The cleanup function (if returned) runs before the next effect and on unmount.",
        analogy:
            "useEffect is like setting an alarm. You set it (declare the effect), go to sleep (component renders), and it triggers later at the right time (after paint).",
        before: "// component renders without side effects",
        after: "useEffect(() => { fetchData(); }, [userId]);",
        syntax: "useEffect(() => { /* effect */ return () => { /* cleanup */ }; }, [deps]);",
        example: "useEffect(() => { document.title = title; }, [title])",
        lineByLine: [
            "The first argument is the effect function that holds your side effect logic.",
            "The second argument is the dependency array — the effect re-runs when these values change.",
            "If the effect returns a function, React calls it as cleanup before the next run."
        ],
        suggestion: "Verify the dependency array is complete and accurate to avoid stale data and infinite loops."
    },
    {
        id: "react-state",
        trigger: "useState(",
        title: "React State Added",
        short: "The diff introduces useState to manage component state.",
        normal: "The change uses useState to add local state to a React component. Every time state changes, the component re-renders.",
        explanation:
            "useState returns a pair: the current state value and a setter function. Calling the setter schedules a re-render. State updates are asynchronous — the new value is not available until the next render.",
        runtime:
            "React batches state updates within event handlers for performance. In asynchronous callbacks, each setState call may trigger a separate render.",
        analogy:
            "useState is like a whiteboard in a room. Any time you erase and rewrite on it, everyone in the room looks up to see what changed (re-render).",
        before: "// static component with no state",
        after: "const [count, setCount] = useState(0);",
        syntax: "const [value, setValue] = useState(initialValue);",
        example: "const [isOpen, setIsOpen] = useState(false); // toggle a modal",
        lineByLine: [
            "useState(initialValue) creates a state slot with a starting value.",
            "The returned array has the current value at [0] and the setter at [1].",
            "Calling the setter triggers React to re-render the component."
        ],
        suggestion: "Avoid storing derived data in state. Compute it from existing state during render instead."
    },
    {
        id: "auth-logic",
        trigger: "token",
        title: "Authentication Logic Added",
        short: "The diff touches authentication-related code involving tokens.",
        normal: "The change involves handling authentication tokens. Token logic is security-sensitive and should be reviewed carefully.",
        explanation:
            "Authentication tokens (JWTs, session tokens, API keys) control access to protected resources. Mishandling them — by leaking them in logs, storing them insecurely, or forgetting to validate them — creates serious security vulnerabilities.",
        runtime:
            "Tokens are typically short-lived strings that must be passed in headers or cookies. They should never appear in URLs, logs, or error messages.",
        analogy:
            "A token is like a temporary visitor badge. You need to check it is valid, not expired, and issued by a trusted source before letting anyone through.",
        before: "// no auth logic",
        after: "const token = req.headers.authorization?.split(' ')[1];",
        syntax: "Authorization: Bearer <token>",
        example: "const decoded = jwt.verify(token, process.env.JWT_SECRET)",
        lineByLine: [
            "Tokens arrive in the Authorization header as 'Bearer <value>'.",
            "You must verify the token signature before trusting its claims.",
            "Never log the raw token value — it is equivalent to logging a password."
        ],
        suggestion: "Ensure tokens are validated, never logged, and stored in httpOnly cookies rather than localStorage."
    },
    {
        id: "env-variable",
        trigger: "process.env.",
        title: "Environment Variable Usage",
        short: "The diff reads from process.env — environment variable access detected.",
        normal: "The change uses environment variables to configure behavior at runtime. This is good practice, but the variable names and fallbacks should be reviewed.",
        explanation:
            "process.env allows reading operating-system-level environment variables. This is the standard way to pass secrets, API keys, and environment-specific settings without hardcoding them. However, forgetting to provide the variable in production causes silent undefined errors.",
        runtime:
            "process.env values are always strings. If a variable is missing, the value is undefined — not an error — which can cause subtle bugs when the value is used as a number or boolean.",
        analogy:
            "process.env is like checking what city you're in before deciding how to dress. The code adapts its behavior based on where it's running.",
        before: 'const host = "localhost"',
        after: 'const host = process.env.DB_HOST ?? "localhost"',
        syntax: "process.env.VARIABLE_NAME",
        example: 'const port = Number(process.env.PORT) || 3000',
        lineByLine: [
            "process.env is a plain object populated from the OS environment at startup.",
            "A missing variable returns undefined — always provide a safe fallback.",
            "Numbers and booleans must be explicitly converted: Number(process.env.PORT)."
        ],
        suggestion: "Document all required environment variables in a .env.example file and validate them at startup."
    },
    {
        id: "axios-call",
        trigger: "axios.",
        title: "Axios HTTP Request Added",
        short: "The diff adds an Axios HTTP request.",
        normal: "The change uses Axios to make an HTTP request. Like fetch(), this introduces network dependency and asynchronous behavior.",
        explanation:
            "Axios is a popular HTTP client that automatically parses JSON responses and provides a cleaner interface than fetch(). However, it still requires async/await handling and error catching. Axios wraps non-2xx responses as thrown errors, unlike fetch() which resolves them.",
        runtime:
            "Axios requests are Promise-based. The response data is available at response.data. Network errors and HTTP errors (4xx/5xx) reject the Promise.",
        analogy:
            "Axios is like a more polished version of fetch — it handles JSON automatically, but you still need to wait for the delivery and handle a broken postal service.",
        before: "// no HTTP requests",
        after: "const { data } = await axios.get('/api/users');",
        syntax: "const response = await axios.get(url, config);",
        example: "const { data } = await axios.post('/api/login', { email, password })",
        lineByLine: [
            "axios.get/post/put/delete send the corresponding HTTP method.",
            "The response object has a .data property with the parsed response body.",
            "Unlike fetch(), Axios throws on any non-2xx status code."
        ],
        suggestion: "Always wrap Axios calls in try/catch and check for specific error status codes in catch blocks."
    }
];
