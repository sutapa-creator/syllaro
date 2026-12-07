/** Immutable helpers for editing lists of items inside block data (accordion sections, quiz choices…). */

interface WithId {
	readonly id: string;
}

export function appendItem<T>(items: readonly T[], item: T): T[] {
	return [...items, item];
}

export function updateItem<T extends WithId>(items: readonly T[], id: string, changes: Partial<T>): T[] {
	return items.map((item) => (item.id === id ? { ...item, ...changes } : item));
}

export function removeItem<T extends WithId>(items: readonly T[], id: string): T[] {
	return items.filter((item) => item.id !== id);
}

export function moveItem<T extends WithId>(items: readonly T[], id: string, offset: number): T[] {
	const from = items.findIndex((item) => item.id === id);
	const to = from + offset;
	if (from === -1 || to < 0 || to >= items.length) return [...items];

	const next = [...items];
	const [moved] = next.splice(from, 1);
	next.splice(to, 0, moved as T);
	return next;
}
