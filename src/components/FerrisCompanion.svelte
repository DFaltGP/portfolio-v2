<script lang="ts">
	import { onMount } from "svelte";
	import { fade } from "svelte/transition";
	import { useI18n } from "$lib/i18n";
	import { ferrisMood } from "$lib/stores";

	const { copy } = useI18n();

	let quoteIndex = -1;
	let waving = false;
	let reducedMotion = false;
	let waveTimer: ReturnType<typeof setTimeout>;

	onMount(() => {
		const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
		reducedMotion = mq.matches;
		const onChange = (e: MediaQueryListEvent) => (reducedMotion = e.matches);
		mq.addEventListener("change", onChange);
		return () => mq.removeEventListener("change", onChange);
	});

	function interactWithFerris() {
		quoteIndex = (quoteIndex + 1) % $copy.footer.ferrisQuotes.length;
		waving = false;
		clearTimeout(waveTimer);
		requestAnimationFrame(() => {
			waving = true;
			waveTimer = setTimeout(() => {
				waving = false;
			}, 520);
		});
	}

	$: activeMessage =
		$ferrisMood === "celebrate"
			? $copy.footer.ferrisCelebration
			: quoteIndex >= 0
				? $copy.footer.ferrisQuotes[quoteIndex]
				: "";
</script>

<div class="flex flex-col sm:flex-row sm:items-center gap-3">
	<button
		type="button"
		on:click={interactWithFerris}
		aria-label={`${$copy.footer.ferrisHint} — ${$copy.footer.ferrisButtonLabel}`}
		class="group press-tactile surface-bevel inline-flex min-h-11 items-center gap-3 rounded-lg border border-border-control bg-surface px-3.5 py-2 text-left hover:border-spark hover:bg-surface-raised cursor-pointer"
		class:ferris-active={waving || $ferrisMood === "celebrate"}
	>
		<svg
			width="38"
			height="28"
			viewBox="0 0 64 46"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			aria-hidden="true"
			class="shrink-0"
		>
			<!-- Left & Right Claws (Cyberpunk Yellow #FCEB00) -->
			<g class="ferris-claw-left">
				<path
					d="M15 24C9 21 6 15 9 10C11 7 15 8 15 12L13 15L17 14C19 16 18 21 15 24Z"
					fill="#fceb00"
					stroke="#fff34d"
					stroke-width="1.5"
					stroke-linejoin="round"
				/>
			</g>
			<g class="ferris-claw-right">
				<path
					d="M49 24C55 21 58 15 55 10C53 7 49 8 49 12L51 15L47 14C45 16 46 21 49 24Z"
					fill="#fceb00"
					stroke="#fff34d"
					stroke-width="1.5"
					stroke-linejoin="round"
				/>
			</g>

			<!-- Crab Legs -->
			<path
				d="M18 33L11 40M23 35L18 42M46 33L53 40M41 35L46 42"
				stroke="#fceb00"
				stroke-width="2.4"
				stroke-linecap="round"
			/>

			<!-- Spiky Cyberpunk Yellow Shell -->
			<path
				d="M15 29C15 19 22 13 32 13C42 13 49 19 49 29C49 34 44 37 32 37C20 37 15 34 15 29Z"
				fill="#fceb00"
			/>
			<path
				d="M19 17L22 12L26 15L32 10L38 15L42 12L45 17"
				stroke="#fff34d"
				stroke-width="1.8"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>

			<!-- Eyes with soft electric-blue catchlights -->
			<circle cx="26" cy="25" r="3.4" fill="#0f1114" />
			<circle cx="38" cy="25" r="3.4" fill="#0f1114" />
			<circle cx="27" cy="24" r="1.15" fill="#5ab2ff" />
			<circle cx="39" cy="24" r="1.15" fill="#5ab2ff" />

			<!-- Gentle Smile -->
			<path
				d="M29 30.5C30.2 32 33.8 32 35 30.5"
				stroke="#0f1114"
				stroke-width="2"
				stroke-linecap="round"
			/>
		</svg>

		<span class="text-xs font-medium text-ink-secondary group-hover:text-ink transition-colors">
			{$copy.footer.ferrisHint}
		</span>
	</button>

	<p
		aria-live={$ferrisMood === "celebrate" ? "off" : "polite"}
		class="text-xs text-ink-muted max-w-[54ch] leading-relaxed min-h-4"
	>
		{#if activeMessage}
			{#key activeMessage}
				<span in:fade={{ duration: reducedMotion ? 0 : 180 }} class="text-electric-soft">
					{activeMessage}
				</span>
			{/key}
		{/if}
	</p>
</div>
