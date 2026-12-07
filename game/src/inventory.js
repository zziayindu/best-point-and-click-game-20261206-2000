// TIDELAMP — inventory: the two objects and select/use.
// One job: hold the brass key and the oil can, and say what is selected.

export const ITEMS = [
  { id: 'oilcan', name: 'Oil Can', icon: 'can', taken: false },
  { id: 'brasskey', name: 'Brass Key', icon: 'key', taken: false },
];

export function freshInventory() {
  return {
    items: ITEMS.map((it) => ({ ...it })),
    selected: null,
  };
}

export function takeItem(inv, id) {
  const item = inv.items.find((it) => it.id === id);
  if (!item || item.taken) return false;
  item.taken = true;
  inv.selected = id;
  return true;
}

export function hasItem(inv, id) {
  const item = inv.items.find((it) => it.id === id);
  return Boolean(item && item.taken);
}

export function selectItem(inv, id) {
  if (!hasItem(inv, id)) return false;
  inv.selected = inv.selected === id ? null : id;
  return true;
}

export function selectedItem(inv) {
  if (!inv.selected) return null;
  return inv.items.find((it) => it.id === inv.selected) || null;
}

export function takenCount(inv) {
  return inv.items.filter((it) => it.taken).length;
}
