import type { PlayerBlockPlugin } from './types';
import { textBlock } from './text/definition';
import { imageBlock } from './image/definition';
import { accordionBlock } from './accordion/definition';
import { flashcardsBlock } from './flashcards/definition';
import { quizBlock } from './quiz/definition';
import TextPlayer from './text/TextPlayer.svelte';
import ImagePlayer from './image/ImagePlayer.svelte';
import AccordionPlayer from './accordion/AccordionPlayer.svelte';
import FlashcardsPlayer from './flashcards/FlashcardsPlayer.svelte';
import QuizPlayer from './quiz/QuizPlayer.svelte';

/**
 * Erases the data type so plugins can share one list. Safe because the player
 * validates block data with `definition.schema` before rendering `Player`.
 * This file must never import editor code: it ships inside every exported course.
 */
function definePlayerPlugin<TData>(plugin: PlayerBlockPlugin<TData>): PlayerBlockPlugin {
	return plugin as unknown as PlayerBlockPlugin;
}

export const PLAYER_PLUGINS: readonly PlayerBlockPlugin[] = [
	definePlayerPlugin({ definition: textBlock, Player: TextPlayer }),
	definePlayerPlugin({ definition: imageBlock, Player: ImagePlayer }),
	definePlayerPlugin({ definition: accordionBlock, Player: AccordionPlayer }),
	definePlayerPlugin({ definition: flashcardsBlock, Player: FlashcardsPlayer }),
	definePlayerPlugin({ definition: quizBlock, Player: QuizPlayer })
];

const pluginsByType = new Map(PLAYER_PLUGINS.map((plugin) => [plugin.definition.type, plugin]));

export function getPlayerPlugin(type: string): PlayerBlockPlugin | undefined {
	return pluginsByType.get(type);
}

export type { PlayerBlockPlugin, BlockPlayerProps, BlockInteraction } from './types';
export { setAssetBase } from './assets-context';
