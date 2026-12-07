import type { Component } from 'svelte';
import type { ZodType } from 'zod';

/**
 * Everything the app needs to know about a block type, without any UI.
 * Safe to import on the server (validation) and in the player (scoring).
 */
export interface BlockDefinition<TData = unknown> {
	readonly type: string;
	readonly version: number;
	readonly label: string;
	readonly description: string;
	readonly schema: ZodType<TData>;
	readonly createDefault: () => TData;
	/** Scored blocks count toward the learner's score and pass/fail status. */
	readonly isScored: boolean;
}

export interface BlockEditorProps<TData> {
	data: TData;
	onChange: (data: TData) => void;
}

export type BlockInteraction = { kind: 'answered'; correct: boolean } | { kind: 'cleared' };

export interface BlockPlayerProps<TData> {
	data: TData;
	blockId: string;
	/** For scored blocks: the learner's recorded result, if any (e.g. after resuming). */
	priorResult: boolean | null;
	/** For scored blocks: how many answers the learner has submitted so far (survives resume). */
	attemptsUsed: number;
	onInteraction: (interaction: BlockInteraction) => void;
}

export type IconComponent = Component<{ class?: string; size?: number | string }>;

export interface EditorBlockPlugin<TData = unknown> {
	readonly definition: BlockDefinition<TData>;
	readonly Editor: Component<BlockEditorProps<TData>>;
	readonly Icon: IconComponent;
}

export interface PlayerBlockPlugin<TData = unknown> {
	readonly definition: BlockDefinition<TData>;
	readonly Player: Component<BlockPlayerProps<TData>>;
}
