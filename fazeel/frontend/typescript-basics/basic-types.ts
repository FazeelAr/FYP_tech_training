// TypeScript Handbook: Basic / Everyday Types
// Reference: https://www.typescriptlang.org/docs/handbook/2/everyday-types.html

// 1. Primitives: string, number, boolean
let userName: string = "Fazeel";
let age: number = 22;
let isStudent: boolean = true;

// Type inference (TypeScript infers `string` automatically)
let city = "Lahore";

// 2. Arrays
let scores: number[] = [85, 90, 95];
let skills: Array<string> = ["TypeScript", "FastAPI", "PostgreSQL"];

// 3. Tuples (fixed length & types at each position)
let userEntry: [string, number] = ["Fazeel", 22];

// 4. `any` (disables type checking) vs `unknown` (safe alternative)
let flexibleValue: any = "hello";
flexibleValue = 42;

let safeValue: unknown = "TypeScript";
if (typeof safeValue === "string") {
    console.log("Safe uppercase:", safeValue.toUpperCase());
}

// 5. Union types & type narrowing
function printId(id: number | string): void {
    if (typeof id === "string") {
        console.log("ID (string):", id.toUpperCase());
    } else {
        console.log("ID (number):", id);
    }
}

printId(101);
printId("tn-2026-01");

// 6. Literal types
type TenderStatus = "open" | "closed" | "awarded";
let currentStatus: TenderStatus = "open";

// 7. null and undefined
let description: string | null = null;
let optionalNote: string | undefined = undefined;

console.log({
    userName,
    age,
    isStudent,
    city,
    scores,
    skills,
    userEntry,
    flexibleValue,
    currentStatus,
    description,
    optionalNote,
});
