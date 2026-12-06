<script lang="ts">
	import UiIcon from "../UiIcon.svelte";
	import RubiksCube from "../RubiksCube.svelte";
	import { useI18n } from "$lib/i18n";
	import { pushToast } from "$lib/stores";

	const { copy } = useI18n();

	function notifyCvDownload() {
		pushToast({
			variant: "info",
			icon: "file-download",
			title: $copy.toasts.cvDownloadTitle,
			description: $copy.toasts.cvDownloadDescription
		});
	}
</script>

<section aria-labelledby="hero-heading" class="hero-stage">
	<div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 lg:pt-24 lg:pb-32">
		<div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
			<div class="lg:col-span-7 space-y-8 hero-enter">
				<div class="space-y-5">
					<h1
						id="hero-heading"
						class="text-4xl sm:text-5xl lg:text-[3.85rem] font-bold tracking-[-0.03em] leading-[1.06] text-ink"
					>
						<span class="text-ink-secondary">{$copy.hero.headlineStart}</span><span class="text-ink">{$copy.hero.headlineAccent}</span>
					</h1>

					<div class="flex items-center gap-2" aria-hidden="true">
						<span class="h-0.5 w-10 rounded-full bg-spark"></span>
						<span class="h-0.5 w-4 rounded-full bg-electric"></span>
						<span class="h-px w-12 bg-border-strong"></span>
					</div>

					<p class="text-base sm:text-lg text-ink-secondary leading-[1.7] max-w-[52ch]">
						{$copy.hero.introBody}
					</p>
				</div>

				<div class="flex flex-wrap items-center gap-3.5">
					<a
						href="#work"
						class="group press-tactile metal-primary inline-flex min-h-12 items-center justify-center gap-2.5 rounded-md px-6 text-base font-bold text-canvas"
					>
						<span>{$copy.hero.primaryCta}</span>
						<span class="arrow-glide arrow-glide-down inline-flex" aria-hidden="true">
							<UiIcon name="arrow-down" size={18} />
						</span>
					</a>

					<a
						href="/guilherme_pacheco_dev_curriculum.pdf"
						download
						on:click={notifyCvDownload}
						class="group press-tactile surface-bevel inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-border-control bg-surface hover:border-spark hover:bg-surface-raised px-5 text-sm font-semibold text-ink"
					>
						<UiIcon
							name="file-download"
							size={18}
							class="text-electric group-hover:text-spark transition-colors"
						/>
						<span>{$copy.hero.cvCta}</span>
					</a>
				</div>

				<div class="pt-6 border-t border-border flex flex-wrap items-center justify-between gap-4">
					<span class="inline-flex items-center gap-2 text-sm text-ink-muted">
						<UiIcon name="globe" size={15} class="text-electric" />
						<span>{$copy.hero.availability}</span>
					</span>

					<div class="flex items-center gap-4">
						<a
							href="https://github.com/DFaltGP"
							target="_blank"
							rel="noopener noreferrer"
							aria-label={`GitHub (@DFaltGP) — ${$copy.a11y.externalHint}`}
							class="group inline-flex min-h-11 items-center gap-1.5 font-mono text-xs font-medium text-ink-secondary hover:text-ink transition-colors"
						>
							<UiIcon
								name="github"
								size={16}
								class="text-electric group-hover:text-spark transition-colors"
							/>
							<span>GitHub</span>
							<span class="arrow-glide arrow-glide-ne inline-flex text-spark" aria-hidden="true">
								<UiIcon name="arrow-top-right" size={13} />
							</span>
						</a>

						<a
							href="https://linkedin.com/in/gpachecodev"
							target="_blank"
							rel="noopener noreferrer"
							aria-label={`LinkedIn (in/gpachecodev) — ${$copy.a11y.externalHint}`}
							class="group inline-flex min-h-11 items-center gap-1.5 font-mono text-xs font-medium text-ink-secondary hover:text-ink transition-colors"
						>
							<UiIcon
								name="linkedin"
								size={16}
								class="text-electric group-hover:text-spark transition-colors"
							/>
							<span>LinkedIn</span>
							<span class="arrow-glide arrow-glide-ne inline-flex text-spark" aria-hidden="true">
								<UiIcon name="arrow-top-right" size={13} />
							</span>
						</a>
					</div>
				</div>
			</div>

			<div class="lg:col-span-5 hero-enter-delayed flex items-center justify-center">
				<RubiksCube ariaLabel={$copy.a11y.cubeAria} />
			</div>
		</div>
	</div>
</section>
