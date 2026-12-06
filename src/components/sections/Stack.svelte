<script lang="ts">
	import { onMount } from "svelte";
	import { flip } from "svelte/animate";
	import { fade } from "svelte/transition";
	import { cubicOut } from "svelte/easing";
	import UiIcon from "../UiIcon.svelte";
	import { useI18n, type StackCategory, type StackDomain } from "$lib/i18n";
	import { returnToStackTarget } from "$lib/stores";

	const { copy } = useI18n();

	const domainOrder: StackDomain[] = ["backend", "fiscal", "systems"];

	let activeCategory: StackCategory = "all";
	let hasInteracted = false;
	let reducedMotion = false;

	onMount(() => {
		const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
		reducedMotion = mqMotion.matches;
		const onMotionChange = (e: MediaQueryListEvent) => (reducedMotion = e.matches);
		mqMotion.addEventListener("change", onMotionChange);

		return () => {
			mqMotion.removeEventListener("change", onMotionChange);
		};
	});

	function selectCategory(cat: StackCategory) {
		hasInteracted = true;
		activeCategory = cat;
	}

	function handleProvenanceJump(target: string, sourceLinkId: string) {
		const targetId = target.replace(/^#/, "");
		returnToStackTarget.set({ targetId, sourceLinkId });
		requestAnimationFrame(() => {
			const el = document.getElementById(targetId);
			if (el) {
				el.focus({ preventScroll: true });
			}
		});
	}

	$: visibleDomains =
		activeCategory === "all" ? domainOrder : domainOrder.filter((d) => d === activeCategory);

	$: totalVisibleCount =
		activeCategory === "all"
			? $copy.stack.items.length
			: $copy.stack.items.filter((item) => item.category === activeCategory).length;

	$: liveStatusMessage = hasInteracted
		? `${$copy.a11y.stackCountPrefix} ${totalVisibleCount} ${$copy.a11y.stackCountSuffix}`
		: "";
</script>

<section aria-labelledby="stack-heading" class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
	<div class="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
		<div class="max-w-[60ch] space-y-3">
			<h2
				id="stack-heading"
				tabindex="-1"
				class="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.02em] text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-spark rounded"
			>
				{$copy.stack.heading}
			</h2>
			<p class="text-base sm:text-lg text-ink-secondary leading-relaxed">
				{$copy.stack.intro}
			</p>
		</div>

		<div
			role="group"
			aria-label={$copy.a11y.filterStack}
			class="flex flex-wrap gap-2"
		>
			{#each $copy.stack.categories as cat}
				<button
					type="button"
					on:click={() => selectCategory(cat.id)}
					aria-pressed={activeCategory === cat.id}
					class="press-tactile inline-flex min-h-11 items-center rounded-md px-3.5 text-xs sm:text-sm font-semibold cursor-pointer {activeCategory ===
					cat.id
						? 'border border-accent metal-primary text-canvas'
						: 'border border-border-control bg-surface text-ink-secondary hover:border-spark hover:text-ink'}"
				>
					{cat.label}
				</button>
			{/each}
		</div>
	</div>

	<p class="sr-only" aria-live="polite">
		{liveStatusMessage}
	</p>

	<div id="stack-grid" class="space-y-10">
		{#each visibleDomains as domain (domain)}
			{@const domainItems = $copy.stack.items.filter((item) => item.category === domain)}
			<div
				animate:flip={{ duration: reducedMotion ? 0 : 240, easing: cubicOut }}
				in:fade={{ duration: reducedMotion ? 0 : 180 }}
				class="space-y-3.5"
			>
				<h3 class="inline-flex items-center gap-2 text-xs font-mono font-semibold text-ink-muted">
					<span
						aria-hidden="true"
						class="inline-block h-1.5 w-1.5 rotate-45 {domain === 'fiscal'
							? 'bg-spark'
							: domain === 'backend'
								? 'bg-electric'
								: 'bg-accent'}"
					></span>
					<span>{$copy.stack.domainHeadings[domain]}</span>
				</h3>

				<ul
					class="surface-bevel grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border rounded-xl border border-border overflow-hidden"
				>
					{#each domainItems as item (item.id)}
						<li
							class="group bg-surface hover:bg-surface-raised p-6 flex flex-col justify-between gap-5 transition-colors duration-200 {domainItems.length %
								2 ===
							1
								? 'sm:last:col-span-2 lg:last:col-span-1'
								: ''}"
						>
							<div class="space-y-4">
								<div class="flex items-center justify-between gap-3">
									<span
										class="icon-lift inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-strong bg-canvas text-electric group-hover:text-spark group-hover:border-spark-border shrink-0"
										aria-hidden="true"
									>
										<UiIcon name={item.icon} size={22} />
									</span>

									<span class="font-mono text-xs text-ink-muted text-right">
										{item.role}
									</span>
								</div>

								<div class="space-y-1.5">
									<h4 class="text-base font-bold text-ink leading-snug">
										{item.name}
									</h4>
									<p class="text-sm text-ink-secondary leading-relaxed">
										{item.summary}
									</p>
								</div>
							</div>

							<a
								id={`stack-link-${item.id}`}
								href={item.target}
								on:click={() => handleProvenanceJump(item.target, `stack-link-${item.id}`)}
								aria-label={`${item.name} — ${$copy.stack.usedInPrefix} ${item.usedIn}`}
								class="inline-flex min-h-11 items-center justify-between gap-2 pt-3 border-t border-border font-mono text-xs text-ink-secondary hover:text-spark-soft transition-colors"
							>
								<span class="leading-snug">{$copy.stack.usedInPrefix} {item.usedIn}</span>
								<span class="arrow-glide arrow-glide-up inline-flex text-spark shrink-0" aria-hidden="true">
									<UiIcon name="arrow-up" size={14} />
								</span>
							</a>
						</li>
					{/each}
				</ul>
			</div>
		{/each}
	</div>
</section>
