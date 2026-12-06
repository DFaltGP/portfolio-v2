<script lang="ts">
	import { onMount, onDestroy, tick } from "svelte";
	import { fade, slide } from "svelte/transition";
	import { cubicOut } from "svelte/easing";
	import BrandMark from "./BrandMark.svelte";
	import UiIcon from "./UiIcon.svelte";
	import { activeSection, returnToStackTarget } from "$lib/stores";
	import { useI18n } from "$lib/i18n";

	const { copy, locale, setLocale } = useI18n();

	let isMobileOpen = false;
	let scrollProgress = 0;
	let reducedMotion = false;
	let topNavEl: HTMLElement | undefined;
	let mobileToggleBtn: HTMLButtonElement | undefined;
	let mobileDrawerEl: HTMLDivElement | undefined;
	let mobileCloseBtn: HTMLButtonElement | undefined;

	function setDrawerEnvironmentLock(locked: boolean) {
		if (typeof document === "undefined") return;
		document.body.style.overflow = locked ? "hidden" : "";
		const targets = [
			document.getElementById("skip-to-content") as (HTMLElement & { inert: boolean }) | null,
			topNavEl as (HTMLElement & { inert: boolean }) | undefined,
			document.getElementById("main-content") as (HTMLElement & { inert: boolean }) | null,
			document.getElementById("site-footer") as (HTMLElement & { inert: boolean }) | null
		];
		for (const el of targets) {
			if (el) el.inert = locked;
		}
	}

	async function openMobile() {
		isMobileOpen = true;
		setDrawerEnvironmentLock(true);
		await tick();
		mobileCloseBtn?.focus();
	}

	function closeMobile(restoreFocus = false) {
		if (!isMobileOpen) return;
		isMobileOpen = false;
		setDrawerEnvironmentLock(false);
		if (restoreFocus) {
			mobileToggleBtn?.focus();
		}
	}

	function handleNavClick(targetId?: string) {
		const wasMobileOpen = isMobileOpen;
		returnToStackTarget.set(null);
		closeMobile(false);
		if (wasMobileOpen && targetId) {
			requestAnimationFrame(() => {
				document.getElementById(targetId)?.focus({ preventScroll: true });
			});
		}
	}

	function handleKeydown(event: KeyboardEvent) {
		if (!isMobileOpen) return;

		if (event.key === "Escape") {
			event.preventDefault();
			closeMobile(true);
			return;
		}

		if (event.key === "Tab" && mobileDrawerEl) {
			const focusables = Array.from(
				mobileDrawerEl.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")
			);
			if (focusables.length === 0) return;

			const first = focusables[0];
			const last = focusables[focusables.length - 1];
			const active = document.activeElement as HTMLElement | null;

			if (event.shiftKey && active === first) {
				event.preventDefault();
				last.focus();
			} else if (!event.shiftKey && active === last) {
				event.preventDefault();
				first.focus();
			}
		}
	}

	function updateProgress() {
		const scrollable = document.documentElement.scrollHeight - window.innerHeight;
		if (scrollable <= 0) {
			scrollProgress = 0;
			return;
		}
		scrollProgress = Math.min(1, Math.max(0, window.scrollY / scrollable));
	}

	onMount(() => {
		const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
		reducedMotion = mqMotion.matches;
		const onMotionChange = (e: MediaQueryListEvent) => (reducedMotion = e.matches);
		mqMotion.addEventListener("change", onMotionChange);

		const mqDesktop = window.matchMedia("(min-width: 768px)");
		const onDesktopChange = (e: MediaQueryListEvent) => {
			if (e.matches && isMobileOpen) {
				closeMobile(false);
			}
		};
		mqDesktop.addEventListener("change", onDesktopChange);

		updateProgress();
		window.addEventListener("scroll", updateProgress, { passive: true });
		window.addEventListener("resize", updateProgress, { passive: true });

		return () => {
			mqMotion.removeEventListener("change", onMotionChange);
			mqDesktop.removeEventListener("change", onDesktopChange);
			window.removeEventListener("scroll", updateProgress);
			window.removeEventListener("resize", updateProgress);
		};
	});

	onDestroy(() => {
		setDrawerEnvironmentLock(false);
	});
</script>

<svelte:window on:keydown={handleKeydown} />

<!-- Opaque header without backdrop-filter so position:fixed mobile overlay covers the full viewport -->
<header class="sticky top-0 z-40 border-b border-border bg-canvas">
	<nav
		bind:this={topNavEl}
		aria-label={$copy.a11y.mainNav}
		class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3"
	>
		<a
			href="#home"
			on:click={() => handleNavClick("home")}
			class="group inline-flex min-h-11 items-center gap-2.5 text-ink hover:text-spark transition-colors whitespace-nowrap shrink-0"
		>
			<BrandMark size={26} idPrefix="nav-brand" interactive />
			<span translate="no" class="notranslate text-base font-bold tracking-tight">
				Guilherme Pacheco
			</span>
			<span class="hidden lg:inline-block text-xs text-ink-muted border-l border-border pl-2.5">
				{$copy.nav.roleTag}
			</span>
		</a>

		<div class="hidden md:flex items-center gap-1">
			{#each $copy.nav.links as link}
				<a
					href={`#${link.id}`}
					on:click={() => handleNavClick(link.id)}
					aria-current={$activeSection === link.id ? "location" : undefined}
					class="relative inline-flex min-h-11 items-center px-3.5 text-sm font-medium rounded-md whitespace-nowrap shrink-0 transition-colors duration-200 {$activeSection ===
					link.id
						? 'text-ink bg-surface border border-border'
						: 'text-ink-muted hover:text-ink hover:bg-surface/80 border border-transparent'}"
				>
					<span>{link.label}</span>
					{#if $activeSection === link.id}
						<span
							class="pointer-events-none absolute inset-x-3 bottom-1 h-0.5 rounded-full bg-spark"
							aria-hidden="true"
						></span>
					{/if}
				</a>
			{/each}
		</div>

		<div class="hidden md:flex items-center gap-2.5 shrink-0">
			<a
				href={$locale === "pt" ? "?lang=en" : "?lang=pt"}
				hreflang={$locale === "pt" ? "en" : "pt-BR"}
				on:click|preventDefault={() => setLocale($locale === "pt" ? "en" : "pt")}
				aria-label={`PT / EN — ${$copy.a11y.switchLang}`}
				class="press-tactile inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-border-control bg-surface hover:border-electric px-3 text-xs font-mono whitespace-nowrap shrink-0 cursor-pointer"
			>
				<span class="inline-flex items-center gap-1.5">
					<span
						class="inline-flex h-4 w-4 overflow-hidden rounded-full ring-1 shrink-0 {$locale === 'pt'
							? 'ring-spark'
							: 'ring-border-strong'}"
						aria-hidden="true"
					>
						<UiIcon name="flag-br" size={16} />
					</span>
					<span class={$locale === "pt" ? "font-bold text-ink" : "text-ink-muted"}>PT</span>
				</span>
				<span class="text-border-control" aria-hidden="true">/</span>
				<span class="inline-flex items-center gap-1.5">
					<span
						class="inline-flex h-4 w-4 overflow-hidden rounded-full ring-1 shrink-0 {$locale === 'en'
							? 'ring-spark'
							: 'ring-border-strong'}"
						aria-hidden="true"
					>
						<UiIcon name="flag-us" size={16} />
					</span>
					<span class={$locale === "en" ? "font-bold text-ink" : "text-ink-muted"}>EN</span>
				</span>
			</a>

			<a
				href="#contact"
				on:click={() => handleNavClick("contact")}
				aria-current={$activeSection === "contact" ? "location" : undefined}
				class="press-tactile metal-primary inline-flex min-h-11 items-center justify-center rounded-md px-4 text-xs font-bold text-canvas whitespace-nowrap shrink-0 {$activeSection ===
				'contact'
					? 'ring-2 ring-spark ring-offset-2 ring-offset-canvas'
					: ''}"
			>
				{$copy.nav.cta}
			</a>
		</div>

		<div class="flex md:hidden items-center gap-2 shrink-0">
			<a
				href={$locale === "pt" ? "?lang=en" : "?lang=pt"}
				hreflang={$locale === "pt" ? "en" : "pt-BR"}
				on:click|preventDefault={() => setLocale($locale === "pt" ? "en" : "pt")}
				aria-label={`PT / EN — ${$copy.a11y.switchLang}`}
				class="press-tactile inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-border-control bg-surface hover:border-electric px-2.5 text-xs font-mono cursor-pointer"
			>
				<span class="inline-flex items-center gap-1">
					<span
						class="inline-flex h-3.5 w-3.5 overflow-hidden rounded-full ring-1 shrink-0 {$locale === 'pt'
							? 'ring-spark'
							: 'ring-border-strong'}"
						aria-hidden="true"
					>
						<UiIcon name="flag-br" size={14} />
					</span>
					<span class={$locale === "pt" ? "font-bold text-ink" : "text-ink-muted"}>PT</span>
				</span>
				<span class="text-border-control" aria-hidden="true">/</span>
				<span class="inline-flex items-center gap-1">
					<span
						class="inline-flex h-3.5 w-3.5 overflow-hidden rounded-full ring-1 shrink-0 {$locale === 'en'
							? 'ring-spark'
							: 'ring-border-strong'}"
						aria-hidden="true"
					>
						<UiIcon name="flag-us" size={14} />
					</span>
					<span class={$locale === "en" ? "font-bold text-ink" : "text-ink-muted"}>EN</span>
				</span>
			</a>

			<button
				bind:this={mobileToggleBtn}
				type="button"
				on:click={() => (isMobileOpen ? closeMobile(true) : openMobile())}
				aria-expanded={isMobileOpen}
				aria-controls="mobile-nav-drawer"
				aria-label={isMobileOpen ? $copy.a11y.closeMenu : $copy.a11y.openMenu}
				class="press-tactile inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-border-control bg-surface text-ink hover:border-spark cursor-pointer"
			>
				<UiIcon name={isMobileOpen ? "close" : "menu"} size={20} />
			</button>
		</div>
	</nav>

	<!-- Electric-blue to Cyberpunk-yellow reading progress rail (GPU scaleX only) -->
	<div class="h-0.5 w-full bg-transparent overflow-hidden" aria-hidden="true">
		<div
			class="scroll-rail-fill cyber-rail h-full w-full"
			style="transform: scaleX({scrollProgress});"
		></div>
	</div>

	{#if isMobileOpen}
		<!-- svelte-ignore a11y_click_events_have_key_events -->
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div
			on:click={() => closeMobile(true)}
			transition:fade={{ duration: reducedMotion ? 0 : 160 }}
			class="fixed inset-x-0 top-0 bottom-0 z-40 bg-canvas/85 md:hidden"
		></div>

		<div
			bind:this={mobileDrawerEl}
			id="mobile-nav-drawer"
			role="dialog"
			aria-modal="true"
			aria-label={$copy.a11y.mainNav}
			in:slide={{ duration: reducedMotion ? 0 : 220, easing: cubicOut }}
			out:slide={{ duration: reducedMotion ? 0 : 150, easing: cubicOut }}
			class="fixed inset-x-0 top-0 z-50 md:hidden border-b border-border surface-bevel bg-surface px-4 pt-3 pb-5 space-y-4 shadow-elevated"
		>
			<div class="flex items-center justify-between gap-3 pb-2 border-b border-border">
				<span class="inline-flex items-center gap-2.5">
					<BrandMark size={24} idPrefix="drawer-brand" />
					<span translate="no" class="notranslate text-base font-bold tracking-tight text-ink">
						Guilherme Pacheco
					</span>
				</span>
				<button
					bind:this={mobileCloseBtn}
					type="button"
					on:click={() => closeMobile(true)}
					aria-label={$copy.a11y.closeMenu}
					class="press-tactile inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-border-control bg-canvas text-ink hover:border-spark cursor-pointer"
				>
					<UiIcon name="close" size={20} />
				</button>
			</div>

			<div class="flex flex-col gap-1">
				{#each $copy.nav.links as link}
					<a
						href={`#${link.id}`}
						on:click={() => handleNavClick(link.id)}
						aria-current={$activeSection === link.id ? "location" : undefined}
						class="flex min-h-11 items-center justify-between rounded-md px-3 text-base font-medium transition-colors {$activeSection ===
						link.id
							? 'bg-surface-raised text-ink'
							: 'text-ink-secondary hover:bg-surface-raised hover:text-ink'}"
					>
						<span>{link.label}</span>
						{#if $activeSection === link.id}
							<span class="h-4 w-0.5 rounded-full bg-spark" aria-hidden="true"></span>
						{/if}
					</a>
				{/each}
			</div>

			<div class="pt-3 border-t border-border">
				<a
					href="#contact"
					on:click={() => handleNavClick("contact")}
					aria-current={$activeSection === "contact" ? "location" : undefined}
					class="press-tactile metal-primary w-full inline-flex min-h-11 items-center justify-center rounded-md px-4 text-sm font-bold text-canvas"
				>
					{$copy.nav.cta}
				</a>
			</div>
		</div>
	{/if}
</header>
