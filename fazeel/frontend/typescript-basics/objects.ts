// TypeScript Handbook: Object Types
// Reference: https://www.typescriptlang.org/docs/handbook/2/objects.html

// 1. Inline object type annotation
function printCoordinates(point: { x: number; y: number }): void {
    console.log(`x: ${point.x}, y: ${point.y}`);
}

printCoordinates({ x: 10, y: 25 });

// 2. Interface with optional (?) and readonly properties
interface TenderNotice {
    readonly id: number;
    referenceNo: string;
    title: string;
    organization: string;
    estimatedBudget?: number; // optional
    status: "open" | "closed" | "awarded";
}

const notice: TenderNotice = {
    id: 1,
    referenceNo: "TN-2026-001",
    title: "Campus Network Upgrade",
    organization: "University Procurement Office",
    estimatedBudget: 500000,
    status: "open",
};

// notice.id = 2; // Error: Cannot assign to 'id' because it is a read-only property.

// 3. Type alias
type Address = {
    city: string;
    country: string;
};

// 4. Extending an interface
interface DetailedTenderNotice extends TenderNotice {
    location: Address;
    submissionDeadline: string;
}

const detailedNotice: DetailedTenderNotice = {
    ...notice,
    location: { city: "Lahore", country: "Pakistan" },
    submissionDeadline: "2027-01-31",
};

// 5. Intersection types (&)
type Timestamped = {
    createdAt: string;
};

type SavedTenderNotice = TenderNotice & Timestamped;

const savedNotice: SavedTenderNotice = {
    ...notice,
    createdAt: "2026-12-20T10:30:00Z",
};

// 6. Index signatures (dynamic string keys)
interface CategoryCounts {
    [category: string]: number;
}

const counts: CategoryCounts = {
    IT: 4,
    Construction: 7,
    Healthcare: 2,
};

console.log({ notice, detailedNotice, savedNotice, counts });
