<script lang="ts">
	import "./layout.css";
	import Nav from "../components/Nav.svelte";
	import FerrisCompanion from "../components/FerrisCompanion.svelte";
	import ToastViewport from "../components/ToastViewport.svelte";
	import { createI18nContext } from "$lib/i18n";
	import type { LayoutData } from "./$types";

	export let data: LayoutData;

	// Request-scoped Svelte context initialized from SSR locals (zero cross-request bleed)
	const { copy } = createI18nContext(data?.initialLocale ?? "pt");
</script>

<a
	id="skip-to-content"
	href="#main-content"
	class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-50 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2.5 focus:text-sm focus:font-bold focus:text-canvas focus-visible:ring-spark"
>
	{$copy.a11y.skipToContent}
</a>

<Nav />

<main id="main-content" tabindex="-1" class="min-h-screen w-full bg-canvas text-ink focus:outline-none">
	<slot />
</main>

<footer id="site-footer" class="border-t border-border bg-canvas">
	<div
		class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6"
	>
		<FerrisCompanion />

		<p class="text-xs text-ink-muted">
			© {new Date().getFullYear()} <span translate="no" class="notranslate text-ink-secondary">Guilherme Pacheco</span>.
			{$copy.footer.colophon}
		</p>
	</div>
</footer>

<ToastViewport />
