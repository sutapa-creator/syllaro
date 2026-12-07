<script lang="ts">
	import { ArrowRight, ArrowUp } from '@lucide/svelte';
	import { APP_HOME, LOGIN_PATH } from '#lib/paths.ts';
	import { TEMPLATES } from '#lib/templates/index.ts';
	import { FEATURES, USE_CASES } from '#lib/site/content.ts';

	const columns = [
		{
			title: 'Product',
			links: [...FEATURES.filter((feature) => feature.id !== 'templates').map((feature) => ({ label: feature.title, href: feature.href })), { label: 'All features', href: '/features' }]
		},
		{ title: 'Templates', links: [...TEMPLATES.map((template) => ({ label: template.title, href: `/templates/${template.slug}` })), { label: 'All templates', href: '/templates' }] },
		{ title: 'Use cases', links: USE_CASES.map((useCase) => ({ label: useCase.title, href: `/use-cases/${useCase.slug}` })) },
		{
			title: 'Company',
			links: [
				{ label: 'About us', href: '/about' },
				{ label: 'Contact', href: '/contact' },
				{ label: 'Help centre', href: '/help' },
				{ label: 'Search', href: '/search' },
				{ label: 'Sign in', href: LOGIN_PATH }
			]
		}
	];
</script>

<footer class="relative overflow-hidden bg-ink text-paper">
	<div class="mx-auto max-w-7xl px-5 pt-20 lg:px-8">
		<div class="flex flex-col gap-10 border-b border-paper/15 pb-16 lg:flex-row lg:items-end lg:justify-between">
			<div>
				<p class="text-sm font-semibold tracking-widest text-zest uppercase">Your move</p>
				<p class="mt-3 max-w-3xl font-display text-5xl leading-[0.95] font-bold tracking-tight sm:text-7xl">
					Stop planning the course.<br /><span class="text-zest">Build it.</span>
				</p>
			</div>
			<a
				href={APP_HOME}
				class="group inline-flex h-14 shrink-0 items-center gap-2 self-start rounded-full bg-zest px-7 text-lg font-semibold text-ink transition hover:bg-white lg:self-end"
				>Start building free <ArrowRight size={20} class="transition-transform group-hover:translate-x-1" /></a
			>
		</div>

		<div class="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_repeat(4,1fr)]">
			<div class="max-w-xs">
				<p class="font-display text-2xl font-bold">Syllaro</p>
				<p class="mt-3 text-sm leading-relaxed text-paper/60">
					The course builder for people with something to teach. Blocks in, SCORM out. Free while in early access, and open source under the MIT licence.
				</p>
			</div>
			{#each columns as column (column.title)}
				<nav aria-label={column.title}>
					<h2 class="text-xs font-semibold tracking-widest text-paper/45 uppercase">{column.title}</h2>
					<ul class="mt-4 space-y-2.5">
						{#each column.links as link (link.href)}
							<li><a href={link.href} class="text-sm text-paper/80 transition-colors hover:text-zest">{link.label}</a></li>
						{/each}
					</ul>
				</nav>
			{/each}
		</div>
	</div>

	<p aria-hidden="true" class="pointer-events-none -mb-[0.22em] text-center font-display text-[22vw] leading-none font-bold tracking-tighter text-paper/[0.06] select-none">
		syllaro
	</p>

	<div class="border-t border-paper/15">
		<div class="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-xs text-paper/50 sm:flex-row sm:items-center sm:justify-between lg:px-8">
			<p>© {new Date().getFullYear()} Syllaro. MIT licensed. An independent project, not affiliated with any other authoring-tool vendor.</p>
			<a href="#top" class="inline-flex items-center gap-1 hover:text-zest">Back to top <ArrowUp size={13} /></a>
		</div>
	</div>
</footer>
