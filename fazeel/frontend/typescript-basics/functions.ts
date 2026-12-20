// TypeScript Handbook: More on Functions
// Reference: https://www.typescriptlang.org/docs/handbook/2/functions.html

// 1. Parameter & return type annotations
function add(a: number, b: number): number {
    return a + b;
}

// 2. Arrow function with types
const multiply = (a: number, b: number): number => a * b;

// 3. Optional and default parameters
function greet(name: string, title?: string, greeting: string = "Hello"): string {
    return title ? `${greeting}, ${title} ${name}` : `${greeting}, ${name}`;
}

// 4. Function type expressions (callbacks)
type Formatter = (value: string) => string;

function formatNoticeTitle(title: string, formatter: Formatter): string {
    return formatter(title);
}

// 5. Rest parameters
function sumAll(...numbers: number[]): number {
    return numbers.reduce((total, n) => total + n, 0);
}

// 6. Generic function
function getFirstItem<T>(items: T[]): T | undefined {
    return items[0];
}

// 7. void (no return value) and never (always throws / never finishes)
function logMessage(message: string): void {
    console.log("[LOG]", message);
}

function fail(message: string): never {
    throw new Error(message);
}

// Example calls
console.log("add:", add(5, 3));
console.log("multiply:", multiply(4, 6));
console.log(greet("Fazeel"));
console.log(greet("Fazeel", "Mr.", "Welcome"));
console.log(formatNoticeTitle("road construction tender", (s) => s.toUpperCase()));
console.log("sumAll:", sumAll(10, 20, 30, 40));
console.log("first number:", getFirstItem([10, 20, 30]));
console.log("first string:", getFirstItem(["alpha", "beta"]));
logMessage("Functions examples executed");
// fail("Uncomment to test never");
