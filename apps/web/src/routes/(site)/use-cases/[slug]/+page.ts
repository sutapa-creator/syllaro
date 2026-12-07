import { error } from '@sveltejs/kit';
import { getUseCase } from '#lib/site/content.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const useCase = getUseCase(params.slug);
	if (!useCase) error(404, 'We couldn’t find that use case.');
	return { useCase };
};
