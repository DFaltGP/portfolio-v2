<script lang="ts">
	import UiIcon from "../UiIcon.svelte";
	import { useI18n } from "$lib/i18n";
	import { pushToast, returnToStackTarget } from "$lib/stores";

	const { copy } = useI18n();

	function notifyCvDownload() {
		pushToast({
			variant: "info",
			icon: "file-download",
			title: $copy.toasts.cvDownloadTitle,
			description: $copy.toasts.cvDownloadDescription
		});
	}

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

<section aria-labelledby="about-heading" class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
	<div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 mb-16 items-start">
		<div class="lg:col-span-7 space-y-5">
			<h2
				id="about-heading"
				class="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.02em] text-ink"
			>
				{$copy.about.heading}
			</h2>
			<p class="text-base sm:text-lg text-ink-secondary leading-relaxed max-w-[65ch]">
				{$copy.about.bio}
			</p>
			<div class="pt-1 flex flex-wrap items-center gap-x-6 gap-y-2">
				<a
					href="/guilherme_pacheco_dev_curriculum.pdf"
					download
					on:click={notifyCvDownload}
					class="group inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-spark-soft hover:text-spark underline decoration-spark-border hover:decoration-spark transition-colors"
				>
					<UiIcon name="file-download" size={17} />
					<span>{$copy.about.resumeLink}</span>
				</a>

				<a
					href="https://github.com/DFaltGP/inovabank"
					target="_blank"
					rel="noopener noreferrer"
					aria-label={`${$copy.about.inovaBankLink} — ${$copy.a11y.externalHint}`}
					class="group inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ink-secondary hover:text-ink underline decoration-electric-border hover:decoration-electric transition-colors"
				>
					<UiIcon name="github" size={16} class="text-electric group-hover:text-spark transition-colors" />
					<span>{$copy.about.inovaBankLink}</span>
					<span class="arrow-glide arrow-glide-ne inline-flex text-spark" aria-hidden="true">
						<UiIcon name="arrow-top-right" size={14} />
					</span>
				</a>
			</div>
		</div>

		<div class="lg:col-span-5 space-y-3">
			<h3 class="text-xs font-mono font-semibold text-ink-muted">
				{$copy.about.snapshotHeading}
			</h3>
			<dl class="surface-bevel grid grid-cols-2 gap-px bg-border rounded-xl border border-border overflow-hidden">
				{#each $copy.about.snapshot as fact, i}
					<div class="relative bg-surface p-4 sm:p-5 flex flex-col-reverse gap-1">
						<span
							aria-hidden="true"
							class="absolute top-3 right-3 h-1.5 w-1.5 {i % 2 === 0
								? 'rotate-45 bg-spark'
								: 'rounded-[1px] bg-electric'}"
						></span>
						<dt class="text-xs text-ink-muted leading-snug">
							{fact.label}
						</dt>
						<dd class="font-mono text-base sm:text-lg font-bold tabular-nums text-ink pr-4">
							{fact.value}
						</dd>
					</div>
				{/each}
			</dl>
		</div>
	</div>

	<div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
		<div class="lg:col-span-8 space-y-6">
			<h3 class="text-lg sm:text-xl font-bold tracking-tight text-ink">
				{$copy.about.experienceHeading}
			</h3>

			<ol class="divide-y divide-border border-y border-border">
				{#each $copy.about.experience as job, idx (job.id)}
					<li
						id={job.id}
						tabindex="-1"
						class="anchor-target scroll-mt-24 py-8 px-2 sm:px-3 -mx-2 sm:-mx-3 rounded-lg grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline focus:outline-none focus-visible:ring-2 focus-visible:ring-spark"
					>
						<p class="sm:col-span-3 inline-flex items-center gap-2 font-mono text-xs sm:text-sm tabular-nums text-ink-muted">
							<span
								aria-hidden="true"
								class="inline-block h-1.5 w-1.5 rotate-45 shrink-0 {idx < 2
									? 'bg-spark'
									: 'bg-electric'}"
							></span>
							<span>{job.period}</span>
						</p>

						<div class="sm:col-span-9 space-y-3">
							<div class="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
								<h4 class="text-lg font-bold text-ink">{job.role}</h4>
								<span class="text-ink-muted" aria-hidden="true">·</span>
								<span class="text-base font-medium text-electric-soft">{job.company}</span>
							</div>

							<p class="text-base text-ink-secondary leading-relaxed max-w-[65ch]">
								{job.description}
							</p>

							<ul
								class="flex flex-wrap gap-2 pt-1"
								aria-label={`${$copy.a11y.techUsedIn} ${job.company}`}
							>
								{#each job.tags as tag}
									<li class="rounded border border-border bg-surface px-2.5 py-1 font-mono text-xs text-ink-muted">
										{tag}
									</li>
								{/each}
							</ul>

							{#if $returnToStackTarget?.targetId === job.id}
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
					</li>
				{/each}
			</ol>
		</div>

		<div class="lg:col-span-4 space-y-6">
			<h3 class="text-lg sm:text-xl font-bold tracking-tight text-ink">
				{$copy.about.educationHeading}
			</h3>

			<ol class="surface-bevel rounded-xl border border-border bg-surface divide-y divide-border overflow-hidden">
				{#each $copy.about.education as edu, i}
					<li class="p-6 space-y-2.5">
						<p
							class="inline-flex items-center gap-2 font-mono text-xs tabular-nums {i === 0
								? 'text-electric-soft'
								: 'text-spark-soft'}"
						>
							<span
								aria-hidden="true"
								class="inline-block h-1.5 w-1.5 {i === 0
									? 'rounded-full bg-electric'
									: 'rotate-45 bg-spark'}"
							></span>
							<span>{edu.period}</span>
						</p>
						<div class="space-y-1">
							<h4 class="text-base font-bold text-ink leading-snug">{edu.degree}</h4>
							<p class="text-sm font-medium text-ink-secondary">
								{edu.institution}
							</p>
						</div>
						<p class="text-sm text-ink-muted leading-relaxed">
							{edu.description}
						</p>
					</li>
				{/each}
			</ol>
		</div>
	</div>
</section>
