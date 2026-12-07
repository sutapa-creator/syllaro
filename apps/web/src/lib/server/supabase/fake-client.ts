/**
 * A small in-memory stand-in for the parts of the Supabase client this app uses, for tests.
 * Tables apply an `owner_id` check the way row-level security does, so tests can show that
 * one user never sees another's rows.
 */
import type { SupabaseClient } from '@supabase/supabase-js';

type Row = Record<string, unknown>;
type Result = { data: unknown; error: { message: string } | null };

export interface FakeDatabase {
	tables: Record<string, Row[]>;
	files: Map<string, Uint8Array>;
}

export const createFakeDatabase = (): FakeDatabase => ({ tables: { courses: [], profiles: [] }, files: new Map() });

class Query implements PromiseLike<Result> {
	#filters: [string, unknown][] = [];
	#order: { column: string; ascending: boolean } | null = null;
	#columns: string | null = null;
	#returnRows = false;

	constructor(
		private readonly rows: Row[],
		private readonly userId: string,
		private readonly action: 'select' | 'update' | 'delete' | 'upsert',
		private readonly payload: Row | null = null
	) {}

	select(columns = '*') {
		this.#columns = columns;
		this.#returnRows = true;
		return this;
	}
	eq(column: string, value: unknown) {
		this.#filters.push([column, value]);
		return this;
	}
	order(column: string, { ascending = true } = {}) {
		this.#order = { column, ascending };
		return this;
	}
	async maybeSingle(): Promise<Result> {
		const { data, error } = await this.#run();
		const rows = data as Row[];
		return { data: rows[0] ?? null, error };
	}
	then<A, B>(onFulfilled?: ((value: Result) => A | PromiseLike<A>) | null, onRejected?: ((reason: unknown) => B | PromiseLike<B>) | null) {
		return this.#run().then(onFulfilled, onRejected);
	}

	#visible = (row: Row) => row.owner_id === this.userId || row.id === this.userId;
	#matches = (row: Row) => this.#visible(row) && this.#filters.every(([column, value]) => row[column] === value);

	#project(rows: Row[]): Row[] {
		if (!this.#columns || this.#columns === '*') return rows.map((row) => ({ ...row }));
		const columns = this.#columns.split(',').map((c) => c.trim());
		return rows.map((row) => Object.fromEntries(columns.map((c) => [c, row[c]])));
	}

	async #run(): Promise<Result> {
		if (this.action === 'upsert') {
			const existing = this.rows.find((row) => row.id === this.payload!.id);
			if (existing && !this.#visible(existing)) return { data: null, error: { message: 'row-level security' } };
			if (existing) Object.assign(existing, this.payload);
			else this.rows.push({ owner_id: this.userId, ...this.payload });
			return { data: null, error: null };
		}
		const matched = this.rows.filter(this.#matches);
		if (this.action === 'update') matched.forEach((row) => Object.assign(row, this.payload));
		if (this.action === 'delete') {
			for (const row of matched) this.rows.splice(this.rows.indexOf(row), 1);
		}
		let result = matched;
		if (this.#order) {
			const { column, ascending } = this.#order;
			result = [...result].sort((a, b) => String(a[column]).localeCompare(String(b[column])) * (ascending ? 1 : -1));
		}
		return { data: this.action === 'select' || this.#returnRows ? this.#project(result) : null, error: null };
	}
}

/** A client signed in as `userId`. */
export function createFakeClient(db: FakeDatabase, userId: string): SupabaseClient {
	const table = (name: string) => (db.tables[name] ??= []);
	const ownsPath = (path: string) => path.split('/')[0] === userId;

	const client = {
		from: (name: string) => ({
			select: (columns?: string) => new Query(table(name), userId, 'select').select(columns),
			update: (row: Row) => new Query(table(name), userId, 'update', row),
			delete: () => new Query(table(name), userId, 'delete'),
			upsert: (row: Row) => new Query(table(name), userId, 'upsert', row)
		}),
		storage: {
			from: () => ({
				async upload(path: string, bytes: Uint8Array) {
					if (!ownsPath(path)) return { data: null, error: { message: 'row-level security' } };
					if (db.files.has(path)) return { data: null, error: { message: 'exists' } };
					db.files.set(path, bytes);
					return { data: { path }, error: null };
				},
				async download(path: string) {
					const bytes = ownsPath(path) ? db.files.get(path) : undefined;
					return bytes ? { data: new Blob([bytes as Uint8Array<ArrayBuffer>]), error: null } : { data: null, error: { message: 'not found' } };
				},
				async list(folder: string, { limit = 100 } = {}) {
					const names = [...db.files.keys()]
						.filter((path) => ownsPath(path) && path.startsWith(`${folder}/`))
						.map((path) => ({ name: path.slice(folder.length + 1) }));
					return { data: names.slice(0, limit), error: null };
				},
				async remove(paths: string[]) {
					for (const path of paths) if (ownsPath(path)) db.files.delete(path);
					return { data: [], error: null };
				}
			})
		}
	};
	return client as unknown as SupabaseClient;
}
