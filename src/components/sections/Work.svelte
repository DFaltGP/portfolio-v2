<script lang="ts">
	import UiIcon from "../UiIcon.svelte";
	import { useI18n } from "$lib/i18n";
	import { returnToStackTarget } from "$lib/stores";

	const { copy } = useI18n();

	function handleBackToStack(event: MouseEvent) {
		event.preventDefault();
		const returnInfo = $returnToStackTarget;
		const sourceEl = returnInfo?.sourceLinkId
			? document.getElementById(returnInfo.sourceLinkId)
			: null;
		const fallbackEl = document.getElementById("stack-heading");
		const focusTarget = sourceEl ?? fallbackEl;

		if (typeof window !== "undefined") {
			try {
				window.history.replaceState(
					null,
					"",
					`${window.location.pathname}${window.location.search}#stack`
				);
			} catch {
				// Ignore history restrictions
			}
		}

		if (focusTarget) {
			const prefersReduced =
				typeof window !== "undefined" &&
				window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			focusTarget.scrollIntoView({
				behavior: prefersReduced ? "auto" : "smooth",
				block: "center"
			});
			focusTarget.focus({ preventScroll: true });
		}
		returnToStackTarget.set(null);
	}
</script>

<section aria-labelledby="work-heading" class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
	<div class="max-w-[65ch] space-y-4 mb-14">
		<h2
			id="work-heading"
			class="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.02em] text-ink"
		>
			{$copy.work.heading}
		</h2>
		<p class="text-base sm:text-lg text-ink-secondary leading-relaxed">
			{$copy.work.intro}
		</p>
	</div>

	<div class="divide-y divide-border border-y border-border">
		{#each $copy.work.featured as item (item.id)}
			<article
				id={item.id}
				tabindex="-1"
				class="anchor-target scroll-mt-24 py-10 lg:py-12 px-2 sm:px-3 -mx-2 sm:-mx-3 rounded-lg grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start focus:outline-none focus-visible:ring-2 focus-visible:ring-spark"
			>
				<div class="lg:col-span-5 space-y-4">
					<div class="flex flex-wrap items-center gap-2">
						<div
							class="inline-flex flex-wrap items-center gap-2 rounded-md border px-3.5 py-2 {item.metricKind ===
							'benchmark'
								? 'border-spark-border bg-spark-tint'
								: 'border-electric-border bg-electric-tint'}"
						>
							<span
								class="inline-block h-1.5 w-1.5 rotate-45 shrink-0 {item.metricKind === 'benchmark'
									? 'bg-spark'
									: 'bg-electric'}"
								aria-hidden="true"
							></span>
							<span
								class="font-mono text-sm font-semibold tabular-nums {item.metricKind === 'benchmark'
									? 'text-spark'
									: 'text-electric-soft'}"
							>
								{item.metric}
							</span>
							<span class="text-xs text-ink-secondary">
								<span aria-hidden="true">·</span> {item.metricContext}
							</span>
						</div>
					</div>

					<div class="space-y-1.5">
						<h3 class="text-xl sm:text-2xl font-bold tracking-tight text-ink">
							{item.title}
						</h3>
						<p class="text-sm font-medium text-electric-soft">
							{item.org}
						</p>
						<p class="font-mono text-xs text-ink-muted">
							{item.provenance}
						</p>
					</div>

					<ul
						class="flex flex-wrap gap-2 pt-1"
						aria-label={`${$copy.a11y.techUsedIn} ${item.title}`}
					>
						{#each item.tags as tag}
							<li class="rounded border border-border bg-surface px-2.5 py-1 font-mono text-xs text-ink-secondary">
								{tag}
							</li>
						{/each}
					</ul>

					{#if $returnToStackTarget?.targetId === item.id}
						<div class="pt-1">
							<a
								href="#stack"
								on:click={handleBackToStack}
								class="inline-flex min-h-11 items-center gap-1.5 font-mono text-xs text-spark-soft hover:text-spark transition-colors"
							>
								<UiIcon name="arrow-left" size={15} />
								<span>{$copy.work.backToStack}</span>
							</a>
						</div>
					{/if}
				</div>

				<dl class="lg:col-span-7 grid grid-cols-1 gap-5">
					<div class="space-y-1">
						<dt class="inline-flex items-center gap-2 text-xs font-mono font-semibold text-ink-muted">
							<span class="inline-block h-1.5 w-1.5 rounded-[1px] bg-border-control" aria-hidden="true"></span>
							<span>{$copy.work.labels.challenge}</span>
						</dt>
						<dd class="text-base text-ink-secondary leading-relaxed max-w-[65ch]">
							{item.challenge}
						</dd>
					</div>

					<div class="space-y-1">
						<dt class="inline-flex items-center gap-2 text-xs font-mono font-semibold text-electric-soft">
							<span class="inline-block h-1.5 w-1.5 rounded-[1px] bg-electric" aria-hidden="true"></span>
							<span>{$copy.work.labels.architecture}</span>
						</dt>
						<dd class="text-base text-ink-secondary leading-relaxed max-w-[65ch]">
							{item.architecture}
						</dd>
					</div>

					<div class="space-y-1">
						<dt class="inline-flex items-center gap-2 text-xs font-mono font-semibold text-spark-soft">
							<span class="inline-block h-1.5 w-1.5 rotate-45 bg-spark" aria-hidden="true"></span>
							<span>{$copy.work.labels.outcome}</span>
						</dt>
						<dd class="text-base font-medium text-ink leading-relaxed max-w-[65ch]">
							{item.outcome}
						</dd>
					</div>
				</dl>
			</article>
		{/each}
	</div>

	<div class="mt-16 space-y-6">
		<h3 class="text-lg sm:text-xl font-bold tracking-tight text-ink">
			{$copy.work.secondaryHeading}
		</h3>

		<div class="grid grid-cols-1 md:grid-cols-2 gap-6">
			{#each $copy.work.secondary as project (project.id)}
				<article
					id={project.id}
					tabindex="-1"
					class="anchor-target surface-bevel scroll-mt-24 rounded-xl border border-border hover:border-border-strong bg-surface p-6 flex flex-col justify-between gap-5 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-spark"
				>
					<div class="space-y-3">
						<div class="flex flex-wrap items-center justify-between gap-2">
							<p class="text-xs font-medium text-electric-soft">{project.org}</p>
							<span class="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-spark-soft">
								<span class="inline-block h-1.5 w-1.5 rotate-45 bg-spark" aria-hidden="true"></span>
								<span>{project.metric}</span>
							</span>
						</div>

						<div class="space-y-1">
							<h4 class="text-lg font-bold text-ink">
								{project.title}
							</h4>
							<p class="font-mono text-xs text-ink-muted">
								{project.provenance}
							</p>
						</div>

						<p class="text-sm sm:text-base text-ink-secondary leading-relaxed">
							{project.summary}
						</p>
					</div>

					<div class="space-y-2 pt-3 border-t border-border">
						<ul
							class="flex flex-wrap gap-2"
							aria-label={`${$copy.a11y.techUsedIn} ${project.title}`}
						>
							{#each project.tags as tag}
								<li class="rounded border border-border bg-canvas px-2.5 py-1 font-mono text-xs text-ink-muted">
									{tag}
								</li>
							{/each}
						</ul>

						{#if $returnToStackTarget?.targetId === project.id}
							<a
								href="#stack"
								on:click={handleBackToStack}
								class="inline-flex min-h-11 items-center gap-1.5 font-mono text-xs text-spark-soft hover:text-spark transition-colors"
							>
								<UiIcon name="arrow-left" size={15} />
								<span>{$copy.work.backToStack}</span>
							</a>
						{/if}
					</div>
				</article>
			{/each}
		</div>
	</div>
</section>
