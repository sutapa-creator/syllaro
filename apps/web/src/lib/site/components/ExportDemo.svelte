<script lang="ts">
	import { onDestroy } from 'svelte';
	import { fly } from 'svelte/transition';
	import { Download, FileArchive, FileCode, Globe, PackageOpen } from '@lucide/svelte';

	/** Shows what's inside each export, then what an LMS hears back from a SCORM package. */
	type Format = 'scorm12' | 'web';
	let format: Format = $state('scorm12');

	const FILES: Record<Format, { name: string; note: string }[]> = {
		scorm12: [
			{ name: 'imsmanifest.xml', note: 'tells the LMS what this is' },
			{ name: 'index.html', note: 'the page the LMS opens' },
			{ name: 'course.js', note: 'your lessons and blocks' },
			{ name: 'player.js', note: 'the learner player' },
			{ name: 'assets/', note: 'your uploaded images' }
		],
		web: [
			{ name: 'index.html', note: 'open it, the course runs' },
			{ name: 'course.js', note: 'your lessons and blocks' },
			{ name: 'player.js', note: 'the learner player' },
			{ name: 'assets/', note: 'your uploaded images' }
		]
	};

	const SCRIPT: [key: string, value: string][] = [
		['cmi.core.lesson_status', 'incomplete'],
		['cmi.core.lesson_location', 'lesson-2'],
		['cmi.suspend_data', '{"answers":{…}}'],
		['cmi.core.score.raw', '100'],
		['cmi.core.lesson_status', 'passed'],
		['cmi.core.session_time', '0000:09:41.00']
	];

	let log: { id: number; key: string; value: string }[] = $state([]);
	let isRunning = $state(false);
	let timer: ReturnType<typeof setInterval> | undefined;

	function simulate() {
		clearInterval(timer);
		log = [];
		isRunning = true;
		let index = 0;
		timer = setInterval(() => {
			const line = SCRIPT[index];
			if (!line) {
				clearInterval(timer);
				isRunning = false;
				return;
			}
			log = [...log, { id: index, key: line[0], value: line[1] }];
			index++;
		}, 550);
	}

	onDestroy(() => clearInterval(timer));
</script>

<div class="grid gap-6 lg:grid-cols-2">
	<div class="rounded-[1.75rem] border border-ink/10 bg-white p-6">
		<div class="grid grid-cols-2 gap-2 rounded-2xl bg-paper p-1.5">
			{#each [['scorm12', 'SCORM 1.2', FileArchive], ['web', 'Website', Globe]] as const as [value, label, Icon] (value)}
				<button
					type="button"
					aria-pressed={format === value}
					class="flex items-center justify-center gap-2 rounded-xl py-2.5 font-semibold transition {format === value ? 'bg-ink text-paper' : 'text-ink/60 hover:text-ink'}"
					onclick={() => (format = value)}><Icon size={17} /> {label}</button
				>
			{/each}
		</div>

		<p class="mt-5 text-sm text-ink/60">
			{format === 'scorm12'
				? 'Upload it to almost any LMS. Tracks completion, score, pass/fail, time and where the learner left off.'
				: 'Plain HTML with no tracking. Put it on any web host, intranet or shared drive.'}
		</p>

		{#key format}
			<ul class="mt-5 space-y-1.5 font-mono text-sm" in:fly={{ y: 10, duration: 350 }}>
				<li class="flex items-center gap-2 font-semibold text-ink"><PackageOpen size={16} class="text-coral" /> spotting-phishing-emails-{format}.zip</li>
				{#each FILES[format] as file, index (file.name)}
					<li class="flex items-center gap-2 pl-6 text-ink/80" in:fly={{ x: -12, delay: 60 * index, duration: 300 }}>
						<FileCode size={14} class="shrink-0 text-ink/35" />
						<span>{file.name}</span>
						<span class="truncate font-sans text-xs text-ink/40">· {file.note}</span>
					</li>
				{/each}
			</ul>
		{/key}

		<a
			href="/templates/spot-the-phish/download/{format}"
			class="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper transition hover:bg-coral"
			download><Download size={15} /> Download a real {format === 'scorm12' ? 'SCORM' : 'website'} package</a
		>
		<p class="mt-2 text-xs text-ink/45">The phishing template, exported live. Upload it to your LMS and see for yourself.</p>
	</div>

	<div class="flex flex-col rounded-[1.75rem] bg-ink p-6 text-paper">
		<div class="flex items-center justify-between">
			<p class="font-semibold">What your LMS hears</p>
			<button
				type="button"
				class="rounded-full bg-zest px-4 py-1.5 text-sm font-semibold text-ink transition hover:bg-white disabled:opacity-50"
				onclick={simulate}
				disabled={isRunning}>{log.length ? 'Run again' : 'Simulate a learner'}</button
			>
		</div>
		<ol class="mt-5 flex-1 space-y-1.5 font-mono text-[0.8rem]" aria-live="polite">
			{#each log as line (line.id)}
				<li class="flex gap-2" in:fly={{ y: 8, duration: 250 }}>
					<span class="text-paper/40">LMSSetValue</span>
					<span class="text-zest">{line.key}</span>
					<span class="truncate text-paper/80">“{line.value}”</span>
				</li>
			{:else}
				<li class="text-paper/45">A SCORM package reports back to the LMS as the learner works. Press the button to watch one learner take the course.</li>
			{/each}
		</ol>
		{#if log.length === SCRIPT.length}
			<div class="mt-5 grid grid-cols-4 gap-2 text-center" in:fly={{ y: 10 }}>
				{#each [['Status', 'Passed'], ['Score', '100%'], ['Time', '9m 41s'], ['Resume', 'On']] as [label, value] (label)}
					<div class="rounded-xl bg-paper/10 py-3">
						<p class="text-[0.65rem] tracking-widest text-paper/50 uppercase">{label}</p>
						<p class="mt-1 font-display text-lg font-bold text-zest">{value}</p>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</div>
