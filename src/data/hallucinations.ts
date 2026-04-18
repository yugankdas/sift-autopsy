export interface HallucinationPattern {
    pattern: string;
    title: string;
    correct: string;
    category: string;
    explanation: string;
    runtime: string;
    analogy: string;
    before: string;
    after: string;
}

export const hallucinationPatterns: HallucinationPattern[] = [
    // Express
    {
        pattern: "express.jsonParser(",
        title: "Nonexistent Express API: jsonParser",
        correct: "express.json()",
        category: "Express",
        explanation:
            "express.jsonParser() is not a real Express method. It was removed in Express 4. The correct built-in middleware is express.json().",
        runtime:
            "At runtime, calling express.jsonParser() will throw a TypeError because jsonParser is undefined on the express object.",
        analogy:
            "This is like trying to call a phone number that was disconnected years ago. The function looks real but has never existed in modern Express.",
        before: "app.use(express.jsonParser())",
        after: "app.use(express.json())"
    },
    {
        pattern: "express.createServer(",
        title: "Nonexistent Express API: createServer",
        correct: "express()",
        category: "Express",
        explanation:
            "express.createServer() does not exist in Express 4+. You create an Express app by calling express() directly.",
        runtime:
            "At runtime, express.createServer is undefined and will throw a TypeError immediately.",
        analogy:
            "This is like ordering a dish that was removed from the menu years ago. The waiter has no idea what you are asking for.",
        before: "const app = express.createServer()",
        after: "const app = express()"
    },

    // React Router
    {
        pattern: "router.navigateTo(",
        title: "Nonexistent Router API: navigateTo",
        correct: "useNavigate() hook from react-router-dom",
        category: "React Router",
        explanation:
            "router.navigateTo() does not exist in react-router-dom v6. Navigation is done using the useNavigate hook.",
        runtime:
            "At runtime, router.navigateTo is undefined and will throw a TypeError when called.",
        analogy:
            "This is like trying to use a remote control button that was never manufactured. The slot is there but nothing is wired up behind it.",
        before: "router.navigateTo('/home')",
        after: "const navigate = useNavigate(); navigate('/home')"
    },
    {
        pattern: "useHistory(",
        title: "Removed React Router API: useHistory",
        correct: "useNavigate()",
        category: "React Router",
        explanation:
            "useHistory() was removed in react-router-dom v6. It has been replaced by useNavigate().",
        runtime:
            "Calling useHistory() in v6 will throw an error because it is no longer exported from the library.",
        analogy:
            "This is like trying to use a transit pass from a city you used to live in. It used to work, but the system has changed.",
        before: "const history = useHistory(); history.push('/home')",
        after: "const navigate = useNavigate(); navigate('/home')"
    },

    // Node fs
    {
        pattern: "fs.readJsonFile(",
        title: "Nonexistent fs API: readJsonFile",
        correct: "fs.readFile() with JSON.parse()",
        category: "Node fs",
        explanation:
            "fs.readJsonFile() does not exist in Node's built-in fs module. Node does not have a built-in JSON file reader. You must read the file with fs.readFile() or fs.readFileSync() and then parse with JSON.parse().",
        runtime:
            "At runtime, fs.readJsonFile is undefined and calling it will throw a TypeError.",
        analogy:
            "The fs module is like a basic toolbox. It has a screwdriver (readFile) but you must use it yourself to open the JSON container.",
        before: "const data = fs.readJsonFile('config.json')",
        after: "const data = JSON.parse(fs.readFileSync('config.json', 'utf-8'))"
    },
    {
        pattern: "fs.exists(",
        title: "Deprecated fs API: fs.exists",
        correct: "fs.existsSync() or fs.access()",
        category: "Node fs",
        explanation:
            "fs.exists() is deprecated since Node.js v4. It has an inconsistent callback signature and should not be used. Use fs.existsSync() for synchronous checks or fs.access() for async.",
        runtime:
            "fs.exists still technically works in most Node versions but may be removed in future releases and should not be trusted in new code.",
        analogy:
            "Using fs.exists is like using an old map that might lead you to a road that no longer exists.",
        before: "fs.exists(path, callback)",
        after: "fs.existsSync(path) or fs.access(path, fs.constants.F_OK, callback)"
    },

    // Browser APIs
    {
        pattern: "window.redirect(",
        title: "Nonexistent Browser API: window.redirect",
        correct: "window.location.href = url",
        category: "Browser",
        explanation:
            "window.redirect() does not exist as a browser API. To redirect a user, you must assign a new URL to window.location.href or call window.location.replace().",
        runtime:
            "At runtime, window.redirect is undefined and will throw a TypeError when called.",
        analogy:
            "window.redirect is like pressing a button on a TV remote that was never mapped to a function. Nothing will happen except an error.",
        before: "window.redirect('/home')",
        after: "window.location.href = '/home'"
    },
    {
        pattern: "document.getById(",
        title: "Nonexistent Browser API: document.getById",
        correct: "document.getElementById()",
        category: "Browser",
        explanation:
            "document.getById() is not a real DOM method. The correct method is document.getElementById().",
        runtime:
            "At runtime, document.getById is undefined and calling it will throw a TypeError.",
        analogy:
            "This is like asking for someone's name by saying getById when the actual command is getElementById. Close but not correct.",
        before: "const el = document.getById('root')",
        after: "const el = document.getElementById('root')"
    },

    // React Hooks
    {
        pattern: "useStateValue(",
        title: "Nonexistent React Hook: useStateValue",
        correct: "useState()",
        category: "React",
        explanation:
            "useStateValue() is not a built-in React hook. The built-in hook for managing component state is useState().",
        runtime:
            "At runtime, React will throw an error because useStateValue is not defined in the React library.",
        analogy:
            "This is like asking for useState but misspelling it so badly that React has no idea what you want.",
        before: "const [count, setCount] = useStateValue(0)",
        after: "const [count, setCount] = useState(0)"
    },
    {
        pattern: "useSideEffect(",
        title: "Nonexistent React Hook: useSideEffect",
        correct: "useEffect()",
        category: "React",
        explanation:
            "useSideEffect() is not a built-in React hook. The correct hook for running side effects is useEffect().",
        runtime:
            "At runtime, React will throw an error because useSideEffect is not defined.",
        analogy:
            "This is like trying to book a flight using the wrong airline name. The concept is right but the exact name is critical.",
        before: "useSideEffect(() => { fetchData() }, [])",
        after: "useEffect(() => { fetchData() }, [])"
    },

    // Next.js
    {
        pattern: "getServerSideProps.fetch(",
        title: "Nonexistent Next.js API",
        correct: "fetch() inside getServerSideProps function body",
        category: "Next.js",
        explanation:
            "getServerSideProps is a function that you export, not an object with a fetch method. You call fetch() directly inside the function body.",
        runtime:
            "At runtime, getServerSideProps.fetch is undefined and will throw a TypeError.",
        analogy:
            "getServerSideProps is a container, not a tool. You put fetch() inside it rather than calling it on it.",
        before: "getServerSideProps.fetch('/api/data')",
        after: "export async function getServerSideProps() { const res = await fetch('/api/data'); }"
    },
    {
        pattern: "useRouter.push(",
        title: "Incorrect Next.js Router Usage",
        correct: "const router = useRouter(); router.push(...)",
        category: "Next.js",
        explanation:
            "useRouter is a hook that returns a router object. You cannot call .push() directly on the hook itself. You must first call useRouter() to get the router instance.",
        runtime:
            "At runtime, calling useRouter.push directly calls push on the function object, which is undefined.",
        analogy:
            "useRouter is like a vending machine. You have to press the button (call it) first, then use the can (router object) that comes out.",
        before: "useRouter.push('/home')",
        after: "const router = useRouter(); router.push('/home')"
    }
];
