<script lang="ts">
	import { page } from '$app/state';
	import {
		ArrowRight,
		Briefcase,
		ChevronDown,
		CirclePlay,
		Layers,
		ListChecks,
		Menu,
		PackageOpen,
		Palette,
		School,
		Search,
		ShieldCheck,
		Sparkles,
		TrendingUp,
		Users,
		X
	} from '@lucide/svelte';
	import Logo from '#lib/components/Logo.svelte';
	import { APP_HOME } from '#lib/paths.ts';
	import { TEMPLATES } from '#lib/templates/index.ts';
	import { USE_CASES } from '#lib/site/content.ts';

	let { onSearch }: { onSearch: () => void } = $props();

	const MENUS = ['Product', 'Templates', 'Use cases'] as const;
	type MenuName = (typeof MENUS)[number];

	const PRODUCT = [
		{ title: 'Block editor', body: 'Stack text, images, accordions and flashcards.', href: '/features#blocks', icon: Layers },
		{ title: 'Knowledge checks', body: 'Scored questions that can’t be gamed.', href: '/features#quizzes', icon: ListChecks },
		{ title: 'Learner player', body: 'Progress, scores and pass/fail on any screen.', href: '/features#player', icon: CirclePlay },
		{ title: 'Themes', body: 'Your colour, your font, your pass mark.', href: '/features#themes', icon: Palette },
		{ title: 'SCORM and web export', body: 'One click to any LMS or website.', href: '/features#export', icon: PackageOpen }
	];
	const USE_CASE_ICONS = { briefcase: Briefcase, shield: ShieldCheck, users: Users, trending: TrendingUp, school: School, sparkles: Sparkles };

	let navElement: HTMLElement | undefined = $state();
	let triggers: Record<string, HTMLButtonElement> = $state({});
	let sizes: Record<string, { width: number; height: number }> = $state({
		Product: { width: 0, height: 0 },
		Templates: { width: 0, height: 0 },
		'Use cases': { width: 0, height: 0 }
	});

	let active: MenuName | null = $state(null);
	/** The menu whose content the panel shows; it stays set while the panel fades out. */
	let shown: MenuName = $state('Product');
	let isMobileOpen = $state(false);
	let center = $state(0);
	let navWidth = $state(0);
	let closeTimer: ReturnType<typeof setTimeout> | undefined;

	function open(name: MenuName) {
		clearTimeout(closeTimer);
		const trigger = triggers[name];
		if (trigger && navElement) {
			const box = trigger.getBoundingClientRect();
			const root = navElement.getBoundingClientRect();
			center = box.left + box.width / 2 - root.left;
			navWidth = root.width;
		}
		active = name;
		shown = name;
	}

	function scheduleClose() {
		clearTimeout(closeTimer);
		closeTimer = setTimeout(() => (active = null), 160);
	}

	function close() {
		clearTimeout(closeTimer);
		active = null;
	}

	const size = $derived(sizes[shown]);
	// Centre the panel under its trigger, but keep it inside the nav.
	const left = $derived(Math.max(0, Math.min(center - size.width / 2, navWidth - size.width)));

	function onKeydown(event: KeyboardEvent) {
		if (event.key !== 'Escape') return;
		if (active) {
			triggers[active]?.focus();
			close();
		}
		isMobileOpen = false;
	}

	// Close everything after navigating.
	$effect(() => {
		void page.url.pathname;
		close();
		isMobileOpen = false;
	});

	const isCurrent = (href: string) => page.url.pathname === href || page.url.pathname.startsWith(`${href}/`);
</script>

<svelte:window onkeydown={onKeydown} />

<header class="sticky top-0 z-40 border-b border-ink/10 bg-paper/85 backdrop-blur-xl">
	<div class="mx-auto flex h-16 max-w-7xl items-center gap-6 px-5 lg:px-8">
		<a href="/" class="shrink-0" aria-label="Syllaro home"><Logo /></a>

		<nav
			bind:this={navElement}
			aria-label="Main"
			class="relative hidden flex-1 items-center lg:flex"
			onpointerleave={scheduleClose}
			onfocusout={(event) => {
				if (!navElement?.contains(event.relatedTarget as Node | null)) close();
			}}
		>
			<ul class="flex items-center gap-1">
				{#each MENUS as name (name)}
					<li>
						<button
							bind:this={triggers[name]}
							type="button"
							class="group inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-[0.94rem] font-medium text-ink/80 transition-colors hover:text-ink {active ===
							name
								? 'bg-ink/[0.06] text-ink'
								: ''}"
							aria-expanded={active === name}
							aria-controls="nav-panel-{name.replace(' ', '-')}"
							onpointerenter={() => open(name)}
							onclick={() => (active === name ? close() : open(name))}
						>
							{name}
							<ChevronDown size={15} class="transition-transform duration-300 ease-swift {active === name ? 'rotate-180' : ''}" />
						</button>
					</li>
				{/each}
				{#each [['Help', '/help'], ['About', '/about'], ['Contact', '/contact']] as [label, href] (href)}
					<li>
						<a
							{href}
							onpointerenter={scheduleClose}
							aria-current={isCurrent(href) ? 'page' : undefined}
							class="rounded-full px-3.5 py-2 text-[0.94rem] font-medium text-ink/80 transition-colors hover:text-ink aria-[current=page]:text-ink aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8"
							>{label}</a
						>
					</li>
				{/each}
			</ul>

			<!-- One shared panel that morphs between menus: it resizes and slides rather than closing and reopening. -->
			<div
				class="pointer-events-none absolute top-full left-0 pt-3"
				style="transform: translateX({left}px); transition: transform 380ms var(--ease-swift);"
			>
				<div
					role="presentation"
					class="relative origin-top rounded-2xl border border-ink/10 bg-white shadow-[0_30px_80px_-20px_rgba(17,17,16,0.35)] transition-[opacity,scale,width,height] duration-[380ms] ease-swift {active
						? 'pointer-events-auto scale-100 opacity-100'
						: 'scale-[0.96] opacity-0'}"
					style="width: {size.width}px; height: {size.height}px;"
					onpointerenter={() => clearTimeout(closeTimer)}
				>
					<span
						class="absolute -top-[7px] size-3.5 rotate-45 rounded-[3px] border-t border-l border-ink/10 bg-white transition-[left] duration-[380ms] ease-swift"
						style="left: {center - left - 7}px"
						aria-hidden="true"
					></span>
					<div class="relative size-full overflow-hidden rounded-2xl">
						{#each MENUS as name (name)}
							{@const isShown = shown === name}
							{@const offset = MENUS.indexOf(name) < MENUS.indexOf(shown) ? -1 : 1}
							<div
								id="nav-panel-{name.replace(' ', '-')}"
								class="absolute top-0 left-0 w-max transition-[opacity,translate] duration-[380ms] ease-swift"
								style="opacity: {isShown ? 1 : 0}; translate: {isShown ? 0 : offset * 56}px 0;"
								inert={active !== name}
								bind:clientWidth={sizes[name].width}
								bind:clientHeight={sizes[name].height}
							>
								{#if name === 'Product'}
									<div class="grid w-[640px] grid-cols-[1fr_220px] gap-2 p-3">
										<ul class="grid gap-1">
											{#each PRODUCT as item (item.href)}
												{@const Icon = item.icon}
												<li>
													<a href={item.href} class="flex gap-3 rounded-xl p-3 transition-colors hover:bg-paper">
														<span class="grid size-9 shrink-0 place-items-center rounded-lg bg-ink text-zest"><Icon size={17} /></span>
														<span>
															<span class="block text-sm font-semibold text-ink">{item.title}</span>
															<span class="block text-sm text-ink/60">{item.body}</span>
														</span>
													</a>
												</li>
											{/each}
										</ul>
										<a href="/#playground" class="group flex flex-col justify-between rounded-xl bg-ink p-5 text-paper">
											<span>
												<span class="text-xs font-semibold tracking-widest text-zest uppercase">Try it now</span>
												<span class="mt-2 block font-display text-2xl leading-tight font-bold">Play with every block, right on this page.</span>
											</span>
											<span class="mt-6 inline-flex items-center gap-1 text-sm font-medium text-zest"
												>Open the playground <ArrowRight size={15} class="transition-transform group-hover:translate-x-1" /></span
											>
										</a>
									</div>
								{:else if name === 'Templates'}
									<div class="w-[560px] p-3">
										<ul class="grid grid-cols-2 gap-1">
											{#each TEMPLATES as template (template.slug)}
												<li>
													<a href="/templates/{template.slug}" class="block rounded-xl p-3 transition-colors hover:bg-paper">
														<span class="flex items-center gap-2 text-sm font-semibold text-ink">
															<span class="size-2.5 rounded-full" style="background: {template.accent}"></span>
															{template.title}
														</span>
														<span class="mt-0.5 block text-sm text-ink/60">{template.category} · {template.minutes} min</span>
													</a>
												</li>
											{/each}
										</ul>
										<a
											href="/templates"
											class="mt-2 flex items-center justify-between rounded-xl bg-paper px-4 py-3 text-sm font-semibold text-ink hover:bg-zest"
											>Browse every template <ArrowRight size={15} /></a
										>
									</div>
								{:else}
									<ul class="grid w-[600px] grid-cols-2 gap-1 p-3">
										{#each USE_CASES as useCase (useCase.slug)}
											{@const Icon = USE_CASE_ICONS[useCase.icon]}
											<li>
												<a href="/use-cases/{useCase.slug}" class="flex gap-3 rounded-xl p-3 transition-colors hover:bg-paper">
													<Icon size={18} class="mt-0.5 shrink-0 text-coral" />
													<span>
														<span class="block text-sm font-semibold text-ink">{useCase.title}</span>
														<span class="block text-sm text-ink/60">{useCase.short}</span>
													</span>
												</a>
											</li>
										{/each}
									</ul>
								{/if}
							</div>
						{/each}
					</div>
				</div>
			</div>
		</nav>

		<div class="ml-auto flex items-center gap-2">
			<button
				type="button"
				onclick={onSearch}
				class="inline-flex h-10 items-center gap-2 rounded-full border border-ink/15 bg-white/60 px-3 text-sm text-ink/60 transition hover:border-ink/40 hover:text-ink"
				aria-label="Search the site"
				aria-keyshortcuts="Control+K Meta+K"
			>
				<Search size={17} />
				<kbd class="hidden rounded border border-ink/15 px-1.5 font-sans text-[0.7rem] text-ink/50 xl:inline">Ctrl K</kbd>
			</button>
			<a
				href={APP_HOME}
				class="hidden h-10 items-center gap-1.5 rounded-full bg-ink px-5 text-sm font-semibold text-paper transition hover:bg-coral sm:inline-flex"
				>Start building <ArrowRight size={15} /></a
			>
			<button
				type="button"
				class="grid size-10 place-items-center rounded-full text-ink lg:hidden"
				aria-label={isMobileOpen ? 'Close menu' : 'Open menu'}
				aria-expanded={isMobileOpen}
				onclick={() => (isMobileOpen = !isMobileOpen)}
			>
				{#if isMobileOpen}<X size={22} />{:else}<Menu size={22} />{/if}
			</button>
		</div>
	</div>

	<!-- Small screens: the same menus as a sliding sheet. -->
	<div
		class="grid overflow-hidden border-ink/10 transition-[grid-template-rows] duration-500 ease-swift lg:hidden {isMobileOpen
			? 'grid-rows-[1fr] border-t'
			: 'grid-rows-[0fr]'}"
		inert={!isMobileOpen}
	>
		<nav aria-label="Main" class="min-h-0">
			<div class="max-h-[calc(100dvh-4rem)] space-y-6 overflow-y-auto px-5 py-6">
				<section>
					<h2 class="text-xs font-semibold tracking-widest text-ink/50 uppercase">Product</h2>
					<ul class="mt-2 grid gap-1">
						{#each PRODUCT as item (item.href)}
							<li><a class="block py-1.5 text-lg font-medium text-ink" href={item.href}>{item.title}</a></li>
						{/each}
					</ul>
				</section>
				<section>
					<h2 class="text-xs font-semibold tracking-widest text-ink/50 uppercase">Templates</h2>
					<ul class="mt-2 grid gap-1">
						{#each TEMPLATES as template (template.slug)}
							<li><a class="block py-1.5 text-lg font-medium text-ink" href="/templates/{template.slug}">{template.title}</a></li>
						{/each}
					</ul>
				</section>
				<section>
					<h2 class="text-xs font-semibold tracking-widest text-ink/50 uppercase">Use cases</h2>
					<ul class="mt-2 grid gap-1">
						{#each USE_CASES as useCase (useCase.slug)}
							<li><a class="block py-1.5 text-lg font-medium text-ink" href="/use-cases/{useCase.slug}">{useCase.title}</a></li>
						{/each}
					</ul>
				</section>
				<div class="flex flex-wrap gap-x-6 gap-y-2 border-t border-ink/10 pt-5 text-lg font-medium text-ink">
					<a href="/help">Help</a><a href="/about">About</a><a href="/contact">Contact</a>
				</div>
				<a href={APP_HOME} class="flex items-center justify-center gap-2 rounded-full bg-ink py-3 font-semibold text-paper"
					>Start building <ArrowRight size={16} /></a
				>
			</div>
		</nav>
	</div>
</header>
