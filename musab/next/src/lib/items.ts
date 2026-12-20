export interface Item {
  id: number;
  name: string;
  description: string;
  price: number;
}

export interface ItemInput {
  name: string;
  description?: string;
  price: number;
}

interface ItemsStore {
  items: Item[];
  nextId: number;
}

const globalForItems = globalThis as unknown as { __itemsStore?: ItemsStore };

function getStore(): ItemsStore {
  if (!globalForItems.__itemsStore) {
    globalForItems.__itemsStore = {
      items: [
        {
          id: 1,
          name: "Laptop",
          description: "High performance laptop",
          price: 50000,
        },
        {
          id: 2,
          name: "Keyboard",
          description: "Mechanical keyboard",
          price: 3500,
        },
      ],
      nextId: 3,
    };
  }
  return globalForItems.__itemsStore;
}

export function getItems(): Item[] {
  return getStore().items;
}

export function getItemById(id: number): Item | undefined {
  return getStore().items.find((item) => item.id === id);
}

export function createItem(input: ItemInput): Item {
  const store = getStore();
  const newItem: Item = {
    id: store.nextId++,
    name: input.name,
    description: input.description ?? "",
    price: input.price,
  };
  store.items.push(newItem);
  return newItem;
}

export function updateItem(id: number, input: ItemInput): Item | null {
  const store = getStore();
  const index = store.items.findIndex((item) => item.id === id);
  if (index === -1) return null;

  const updated: Item = {
    id,
    name: input.name,
    description: input.description ?? "",
    price: input.price,
  };
  store.items[index] = updated;
  return updated;
}

export function deleteItem(id: number): Item | null {
  const store = getStore();
  const index = store.items.findIndex((item) => item.id === id);
  if (index === -1) return null;

  const [removed] = store.items.splice(index, 1);
  return removed;
}
