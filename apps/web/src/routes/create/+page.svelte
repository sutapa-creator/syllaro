<script lang="ts">
	import { enhance } from '$app/forms';
	import { BookOpen, Eye, Pencil, Plus, Sparkles, Trash } from '@lucide/svelte';
	import Logo from '#lib/components/Logo.svelte';
	import { plural, timeAgo } from '#lib/format.ts';
	import { coursePath, LOGOUT_PATH, newFromTemplatePath, previewPath } from '#lib/paths.ts';
	import { TEMPLATES } from '#lib/templates/index.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let isCreating = $state(false);
</script>

<svelte:head><title>Your courses · Syllaro</title></svelte:head>

<div class="min-h-screen bg-stone-50">
	<header class="border-b border-stone-200 bg-white">
		<div class="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
			<a href="/" aria-label="Syllaro home"><Logo /></a>
			<div class="flex items-center gap-3">
				<span class="rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800">Free while in early access</span>
				{#if data.user}
					<span class="hidden text-sm text-stone-600 sm:inline">{data.user.email}</span>
					<form method="POST" action={LOGOUT_PATH}>
						<button class="text-sm font-medium text-stone-700 underline-offset-2 hover:underline">Sign out</button>
					</form>
				{/if}
			</div>
		</div>
	</header>

	<main class="mx-auto max-w-6xl px-6 py-10">
		<section class="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
			<div>
				<h1 class="text-3xl font-bold tracking-tight text-stone-900">Your courses</h1>
				<p class="mt-1 text-stone-600">Build a course from blocks, preview it, then export it for your LMS.</p>
			</div>
			<form
				method="POST"
				action="?/create"
				class="flex w-full max-w-md gap-2"
				use:enhance={() => {
					isCreating = true;
					return async ({ update }) => {
						await update();
						isCreating = false;
					};
				}}
			>
				<label class="sr-only" for="new-course-title">Course title</label>
				<input
					id="new-course-title"
					name="title"
					required
					maxlength="200"
					placeholder="New course title"
					value={form && 'title' in form ? (form.title ?? '') : ''}
					class="min-w-0 flex-1 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm shadow-xs focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
				/>
				<button
					class="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700 disabled:opacity-50"
					disabled={isCreating}
				>
					<Plus size={16} /> Create
				</button>
			</form>
		</section>

		{#if form?.message}
			<p class="mt-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-800" role="alert">{form.message}</p>
		{/if}

		{#if data.courses.length === 0}
			<section class="mt-10 rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
				<BookOpen class="mx-auto text-stone-400" size={36} />
				<h2 class="mt-4 text-lg font-semibold text-stone-900">No courses yet</h2>
				<p class="mx-auto mt-1 max-w-md text-stone-600">
					Create one above, or open a finished sample course to see what Syllaro can do.
				</p>
				<form method="POST" action="?/sample" use:enhance class="mt-6">
					<button
						class="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
					>
						<Sparkles size={16} /> Open the sample course
					</button>
				</form>
			</section>
		{:else}
			<ul class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{#each data.courses as course (course.id)}
					<li class="group flex flex-col rounded-2xl border border-stone-200 bg-white p-5 shadow-xs transition hover:shadow-md">
						<a href={coursePath(course.id)} class="flex-1">
							<h2 class="font-semibold text-stone-900 group-hover:text-teal-800">{course.title}</h2>
							{#if course.description}
								<p class="mt-1 line-clamp-2 text-sm text-stone-600">{course.description}</p>
							{/if}
						</a>
						<p class="mt-4 text-xs text-stone-500">
							{plural(course.lessonCount, 'lesson')} · edited {timeAgo(course.updatedAt)}
						</p>
						<div class="mt-4 flex items-center gap-2 border-t border-stone-100 pt-4">
							<a
								href={coursePath(course.id)}
								class="inline-flex items-center gap-1.5 rounded-md bg-stone-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-stone-700"
								><Pencil size={14} /> Edit</a
							>
							<a
								href={previewPath(course.id)}
								class="inline-flex items-center gap-1.5 rounded-md border border-stone-300 px-3 py-1.5 text-sm text-stone-700 hover:bg-stone-50"
								><Eye size={14} /> Preview</a
							>
							<form
								method="POST"
								action="?/delete"
								class="ml-auto"
								use:enhance={({ cancel }) => {
									if (!confirm(`Delete “${course.title}”? This can’t be undone.`)) cancel();
								}}
							>
								<input type="hidden" name="id" value={course.id} />
								<button
									class="inline-flex size-8 items-center justify-center rounded-md text-stone-400 hover:bg-red-50 hover:text-red-700"
									aria-label="Delete {course.title}"
									title="Delete course"><Trash size={16} /></button
								>
							</form>
						</div>
					</li>
				{/each}
			</ul>
			<form method="POST" action="?/sample" use:enhance class="mt-8">
				<button class="inline-flex items-center gap-1.5 text-sm text-stone-600 hover:text-teal-800">
					<Sparkles size={14} /> Add another copy of the sample course
				</button>
			</form>
		{/if}

		<section class="mt-12" aria-labelledby="templates-heading">
			<div class="flex items-baseline justify-between">
				<h2 id="templates-heading" class="font-semibold text-stone-900">Start from a template</h2>
				<a href="/templates" class="text-sm text-stone-600 hover:text-teal-800">See them all</a>
			</div>
			<ul class="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
				{#each TEMPLATES as template (template.slug)}
					<li>
						<a href={newFromTemplatePath(template.slug)} class="flex items-center gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm hover:border-stone-400">
							<span class="size-2.5 shrink-0 rounded-full" style="background: {template.accent}"></span>
							<span class="min-w-0 flex-1 truncate font-medium text-stone-900">{template.title}</span>
							<span class="text-stone-500">{template.minutes} min</span>
						</a>
					</li>
				{/each}
			</ul>
		</section>
	</main>
</div>
