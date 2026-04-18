export interface SimplificationPattern {
    id: string;
    title: string;
    explanation: string;
    suggestion: string;
    before: string;
    after: string;
    analogy: string;
    runtime: string;
    lineByLine: string[];
}

export const simplificationPatterns: SimplificationPattern[] = [
    {
        id: "nested-if",
        title: "Deeply Nested Conditional Logic",
        explanation:
            "The diff adds multiple nested if statements. Each additional nesting level forces the reader to hold more context in their head simultaneously.",
        suggestion:
            "Use early returns, guard clauses, or extract logic into well-named helper functions to flatten the nesting.",
        before: `if (user) {\n  if (user.isAdmin) {\n    if (user.isActive) {\n      doSomething();\n    }\n  }\n}`,
        after: `if (!user || !user.isAdmin || !user.isActive) return;\ndoSomething();`,
        analogy:
            "Deeply nested ifs are like a series of locked rooms. To get to the code that matters, you have to mentally open every door on the way in — and remember to close them on the way out.",
        runtime:
            "At runtime each condition is evaluated in sequence, but the problem is purely about readability and maintainability during development.",
        lineByLine: [
            "Each if introduces a new scope and a new level of indentation.",
            "The reader must track all outer conditions to understand when the inner block runs.",
            "Early returns eliminate the nesting by bailing out as soon as a condition fails."
        ]
    },
    {
        id: "nested-ternary",
        title: "Nested Ternary Expressions",
        explanation:
            "The diff contains nested ternary operators. While a single ternary is readable, nesting them creates expressions that are extremely hard to parse at a glance.",
        suggestion:
            "Replace nested ternaries with explicit if/else blocks or extract the logic into a named function.",
        before: `const label = isAdmin ? "Admin" : isUser ? "User" : "Guest";`,
        after: `let label = "Guest";\nif (isAdmin) label = "Admin";\nelse if (isUser) label = "User";`,
        analogy:
            "A nested ternary is like Russian nesting dolls inside an instruction manual — you have to unpack every layer before you understand what is actually being said.",
        runtime:
            "JavaScript evaluates ternaries right-to-left when nested, which is already counterintuitive and adds an extra mental burden.",
        lineByLine: [
            "The outer ternary evaluates isAdmin first.",
            "If false, the else branch is itself another ternary — isUser.",
            "Each additional ternary exponentially increases cognitive load."
        ]
    },
    {
        id: "repeated-condition",
        title: "Repeated Identical Condition",
        explanation:
            "The same condition appears multiple times across the diff. This often signals a missed opportunity to extract the check into a single variable or function.",
        suggestion:
            "Assign the result of the condition to a well-named variable once and reuse it, or consolidate the checks.",
        before: `if (user.isAdmin && user.isActive) { doA(); }\nif (user.isAdmin && user.isActive) { doB(); }`,
        after: `const canAct = user.isAdmin && user.isActive;\nif (canAct) { doA(); doB(); }`,
        analogy:
            "Checking the same condition twice is like asking the same question to the same person twice in the same conversation. You already know the answer.",
        runtime:
            "Repeated condition evaluation is also a minor runtime inefficiency, but the bigger cost is the maintenance burden of updating the condition in multiple places.",
        lineByLine: [
            "The same boolean expression is written out in full twice.",
            "If the condition changes, both copies must be updated — and one is likely to be missed.",
            "A single named variable makes the intent explicit and the code DRY."
        ]
    },
    {
        id: "long-function",
        title: "Large Function Addition",
        explanation:
            "The diff adds a large block of code that appears to be a single function. Functions that are too long are hard to test, understand, and reuse.",
        suggestion:
            "Break the function into smaller, single-responsibility helpers. Aim for functions that fit on one screen.",
        before: `function doEverything() {\n  // 50+ lines of mixed logic\n}`,
        after: `function validateInput() { ... }\nfunction processData() { ... }\nfunction formatOutput() { ... }`,
        analogy:
            "A function that does everything is like a restaurant where the host seats you, takes your order, cooks the food, and washes the dishes. It works, but it doesn't scale.",
        runtime:
            "Long functions don't directly harm runtime, but they make bugs harder to find and fixes harder to verify.",
        lineByLine: [
            "A long function blends multiple concerns into one location.",
            "Testing requires setting up all the conditions for the entire flow.",
            "Splitting into helpers lets you test and reason about each step independently."
        ]
    },
    {
        id: "duplicate-block",
        title: "Duplicate Code Block",
        explanation:
            "Nearly identical code blocks appear in different parts of the diff. Duplicating logic means bugs must be fixed in multiple places and changes are easy to miss.",
        suggestion:
            "Extract the shared logic into a reusable function and call it from both locations.",
        before: `// Block A\nconst result1 = items.filter(x => x.active).map(x => x.name);\n// Block B (elsewhere)\nconst result2 = items.filter(x => x.active).map(x => x.name);`,
        after: `function getActiveNames(items) {\n  return items.filter(x => x.active).map(x => x.name);\n}\nconst result1 = getActiveNames(items);\nconst result2 = getActiveNames(items);`,
        analogy:
            "Duplicate code is like having two separate instruction manuals for the same machine in different rooms. If the machine changes, you have to update both — and inevitably one gets out of sync.",
        runtime:
            "Duplicate logic itself doesn't harm runtime directly, but bugs in one copy will not be fixed by patching the other.",
        lineByLine: [
            "Both blocks do the same filter and map operation.",
            "If the filter condition needs to change (e.g. x.enabled instead of x.active), you must find every copy.",
            "A shared function means one change fixes all callsites."
        ]
    }
];
