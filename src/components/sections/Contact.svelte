<script lang="ts">
	import { onMount, onDestroy, tick } from "svelte";
	import { fade, slide } from "svelte/transition";
	import { cubicOut } from "svelte/easing";
	import UiIcon from "../UiIcon.svelte";
	import { useI18n } from "$lib/i18n";
	import { pushToast, triggerFerrisCelebration } from "$lib/stores";

	export let initialContactStatus: "sent" | "fallback" | "invalid" | "rate_limited" | null = null;

	const { copy, locale } = useI18n();

	const EMAIL = "gpachecodiniz@gmail.com";
	const WHATSAPP_NUMBER = "5537984052174";
	const DRAFT_STORAGE_KEY = "gpacheco-contact-draft";
	const MAX_URI_BODY_CHARS = 1200;
	const CLIENT_FETCH_TIMEOUT_MS = 10000;

	let brazilTime = "";
	let clockTimer: ReturnType<typeof setInterval>;
	let retryTimer: ReturnType<typeof setInterval> | undefined;
	let retrySecondsLeft = 0;
	let initialRetrySeconds = 0;
	let rateLimitUnlocked = false;
	let reducedMotion = false;

	let nameInput: HTMLInputElement | undefined;
	let emailInput: HTMLInputElement | undefined;
	let messageInput: HTMLTextAreaElement | undefined;
	let successPanel: HTMLDivElement | undefined;
	let confirmPanel: HTMLDivElement | undefined;
	let rateLimitPanel: HTMLDivElement | undefined;
	let undoClearBtn: HTMLButtonElement | undefined;

	function updateBrazilClock() {
		try {
			const fmtLocale = $locale === "pt" ? "pt-BR" : "en-US";
			brazilTime = new Intl.DateTimeFormat(fmtLocale, {
				timeZone: "America/Sao_Paulo",
				hour: "2-digit",
				minute: "2-digit",
				hour12: false
			}).format(new Date());
		} catch {
			brazilTime = "UTC-3";
		}
	}

	let formData = {
		name: "",
		email: "",
		message: "",
		botField: ""
	};

	let submittedEmail = "";
	let hydrated = false;

	interface DraftSnapshot {
		name: string;
		email: string;
		message: string;
	}

	let clearedDraftSnapshot: DraftSnapshot | null = null;
	let lastSubmittedDraft: DraftSnapshot | null = null;

	let submitStatus:
		| "idle"
		| "sending"
		| "success"
		| "confirm_channel"
		| "rate_limited"
		| "validation_error" =
		initialContactStatus === "sent"
			? "success"
			: initialContactStatus === "fallback"
				? "confirm_channel"
				: initialContactStatus === "invalid"
					? "validation_error"
					: initialContactStatus === "rate_limited"
						? "rate_limited"
						: "idle";

	function persistDraft() {
		if (!hydrated || typeof sessionStorage === "undefined") return;
		try {
			sessionStorage.setItem(
				DRAFT_STORAGE_KEY,
				JSON.stringify({
					name: formData.name,
					email: formData.email,
					message: formData.message
				})
			);
		} catch {
			// Ignore restricted storage
		}
	}

	function clearSavedDraft() {
		if (typeof sessionStorage === "undefined") return;
		try {
			sessionStorage.removeItem(DRAFT_STORAGE_KEY);
		} catch {
			// Ignore restricted storage
		}
	}

	async function fetchWithTimeout(
		input: RequestInfo | URL,
		init: RequestInit,
		timeoutMs = CLIENT_FETCH_TIMEOUT_MS
	): Promise<Response> {
		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), timeoutMs);
		try {
			return await fetch(input, { ...init, signal: controller.signal });
		} finally {
			clearTimeout(timer);
		}
	}

	onMount(() => {
		const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
		reducedMotion = mq.matches;
		const onChange = (e: MediaQueryListEvent) => (reducedMotion = e.matches);
		mq.addEventListener("change", onChange);

		try {
			const saved = sessionStorage.getItem(DRAFT_STORAGE_KEY);
			if (saved) {
				const parsed = JSON.parse(saved);
				formData = {
					...formData,
					name: typeof parsed.name === "string" ? parsed.name.slice(0, 120) : "",
					email: typeof parsed.email === "string" ? parsed.email.slice(0, 160) : "",
					message: typeof parsed.message === "string" ? parsed.message.slice(0, 3000) : ""
				};
			}
		} catch {
			// Ignore malformed draft
		}
		hydrated = true;

		if (initialContactStatus) {
			if (initialContactStatus === "invalid") {
				submitStatus = "idle";
				pushToast({
					variant: "error",
					icon: "circle-alert",
					title: $copy.toasts.validationTitle,
					description: $copy.toasts.validationDescription
				});
			}
			try {
				const url = new URL(window.location.href);
				if (url.searchParams.has("contact")) {
					url.searchParams.delete("contact");
					window.history.replaceState({}, "", url.toString());
				}
			} catch {
				// Ignore history restrictions
			}
		}

		updateBrazilClock();
		clockTimer = setInterval(updateBrazilClock, 30000);

		return () => mq.removeEventListener("change", onChange);
	});

	onDestroy(() => {
		clearInterval(clockTimer);
		if (retryTimer) clearInterval(retryTimer);
	});

	$: if ($locale) {
		updateBrazilClock();
	}

	$: if (hydrated) {
		formData.name;
		formData.email;
		formData.message;
		persistDraft();
	}

	$: hasDraftContent = Boolean(
		formData.name.trim() || formData.email.trim() || formData.message.trim()
	);

	$: hasPrefilledDraft = hydrated && hasDraftContent;

	$: whatsappHasDraft = Boolean(formData.name.trim() || formData.message.trim());

	let copyState: "idle" | "copied" | "error" = "idle";
	let copyTimer: ReturnType<typeof setTimeout>;

	async function copyTextSafe(text: string): Promise<boolean> {
		try {
			if (navigator?.clipboard?.writeText) {
				await navigator.clipboard.writeText(text);
				return true;
			}
		} catch {
			// Fall back to selection copy below
		}

		try {
			const area = document.createElement("textarea");
			area.value = text;
			area.setAttribute("readonly", "");
			area.style.position = "fixed";
			area.style.opacity = "0";
			document.body.appendChild(area);
			area.select();
			const ok = document.execCommand("copy");
			document.body.removeChild(area);
			return ok;
		} catch {
			return false;
		}
	}

	async function copyEmail() {
		const ok = await copyTextSafe(EMAIL);
		copyState = ok ? "copied" : "error";
		if (ok) {
			pushToast({
				variant: "success",
				icon: "copy",
				title: $copy.toasts.emailCopiedTitle,
				description: $copy.toasts.emailCopiedDescription
			});
		} else {
			pushToast({
				variant: "error",
				icon: "circle-alert",
				title: $copy.toasts.emailCopyErrorTitle,
				description: $copy.toasts.emailCopyErrorDescription
			});
		}
		clearTimeout(copyTimer);
		copyTimer = setTimeout(() => {
			copyState = "idle";
		}, 3200);
	}

	let touched = {
		name: false,
		email: false,
		message: false
	};

	let draftCopyState: "idle" | "copied" | "error" = "idle";
	let draftCopyTimer: ReturnType<typeof setTimeout>;

	const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

	$: nameError =
		touched.name && formData.name.trim().length < 2 ? $copy.contact.errors.nameRequired : "";
	$: emailError =
		touched.email && !EMAIL_RE.test(formData.email.trim())
			? $copy.contact.errors.emailInvalid
			: "";
	$: messageError =
		touched.message && formData.message.trim().length < 10
			? $copy.contact.errors.messageShort
			: "";

	$: messageNearLimit = formData.message.length >= 2800;

	function clearTransientStatus() {
		clearedDraftSnapshot = null;
		if (
			submitStatus === "confirm_channel" ||
			submitStatus === "validation_error" ||
			(submitStatus === "rate_limited" && rateLimitUnlocked)
		) {
			submitStatus = "idle";
			rateLimitUnlocked = false;
		}
	}

	function validateAndFocusFirstInvalid(): boolean {
		touched = { name: true, email: true, message: true };
		if (formData.name.trim().length < 2) {
			nameInput?.focus();
			return false;
		}
		if (!EMAIL_RE.test(formData.email.trim())) {
			emailInput?.focus();
			return false;
		}
		if (formData.message.trim().length < 10) {
			messageInput?.focus();
			return false;
		}
		return true;
	}

	function clipForUri(text: string): { value: string; clipped: boolean } {
		if (text.length <= MAX_URI_BODY_CHARS) {
			return { value: text, clipped: false };
		}
		return {
			value: `${text.slice(0, MAX_URI_BODY_CHARS - 20).trimEnd()}…\n\n${$copy.contact.longDraftClippedNote}`,
			clipped: true
		};
	}

	$: resolvedSubject = $copy.contact.defaultSubject;

	$: rawEmailBody = (() => {
		const senderLine = formData.name.trim()
			? `${formData.name.trim()}${formData.email.trim() ? ` (${formData.email.trim()})` : ""}`
			: formData.email.trim();
		return [senderLine, formData.message.trim()].filter(Boolean).join("\n\n");
	})();

	$: rawWhatsappBody = (() => {
		if (!whatsappHasDraft) return "";
		return [
			formData.name.trim()
				? `*${formData.name.trim()}*${formData.email.trim() ? ` (${formData.email.trim()})` : ""}`
				: "",
			formData.message.trim()
		]
			.filter(Boolean)
			.join("\n\n");
	})();

	$: clippedEmailBody = clipForUri(rawEmailBody);
	$: clippedWhatsappBody = clipForUri(rawWhatsappBody);
	$: isLongDraftForUri = clippedEmailBody.clipped || clippedWhatsappBody.clipped;

	$: mailtoHref = `mailto:${EMAIL}?subject=${encodeURIComponent(resolvedSubject)}${clippedEmailBody.value ? `&body=${encodeURIComponent(clippedEmailBody.value)}` : ""}`;

	$: whatsappComposedHref = whatsappHasDraft
		? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(clippedWhatsappBody.value)}`
		: `https://wa.me/${WHATSAPP_NUMBER}`;

	// Choose the single primary fallback CTA honestly:
	// - Long draft (>1200 chars) -> Copy message (so we never recommend a truncating URI link as primary)
	// - English -> Email app (international recruiting default)
	// - Portuguese -> WhatsApp (dominant BR channel)
	$: primaryFallbackChannel =
		hasPrefilledDraft && isLongDraftForUri
			? "copy"
			: $locale === "en"
				? "email"
				: "whatsapp";

	$: resetHref = $locale === "en" ? "/?lang=en#contact" : "/#contact";

	const PRIMARY_FALLBACK_CLASS =
		"press-tactile metal-primary inline-flex min-h-11 items-center gap-2 rounded-md px-4 text-xs font-bold text-canvas cursor-pointer";
	const SECONDARY_FALLBACK_CLASS =
		"press-tactile inline-flex min-h-11 items-center gap-2 rounded-md border border-border-control bg-canvas hover:border-spark hover:bg-surface-raised px-3.5 text-xs font-semibold text-ink cursor-pointer";

	async function startRateLimitCooldown(seconds: number) {
		if (retryTimer) clearInterval(retryTimer);
		const clamped = Math.max(5, Math.min(seconds, 600));
		initialRetrySeconds = clamped;
		retrySecondsLeft = clamped;
		rateLimitUnlocked = false;
		await tick();
		rateLimitPanel?.focus();
		retryTimer = setInterval(() => {
			retrySecondsLeft -= 1;
			if (retrySecondsLeft <= 0) {
				retrySecondsLeft = 0;
				if (retryTimer) clearInterval(retryTimer);
				retryTimer = undefined;
				if (submitStatus === "rate_limited") {
					// Keep panel mounted in unlocked state so keyboard focus and fallback CTAs are never yanked away
					rateLimitUnlocked = true;
				}
			}
		}, 1000);
	}

	function formatCooldown(totalSeconds: number): string {
		const mins = Math.floor(totalSeconds / 60);
		const secs = totalSeconds % 60;
		return mins > 0 ? `${mins}m ${String(secs).padStart(2, "0")}s` : `${secs}s`;
	}

	async function enterSuccess() {
		submittedEmail = formData.email.trim();
		lastSubmittedDraft = {
			name: formData.name,
			email: formData.email,
			message: formData.message
		};
		submitStatus = "success";
		clearedDraftSnapshot = null;
		rateLimitUnlocked = false;
		clearSavedDraft();
		triggerFerrisCelebration();
		pushToast({
			variant: "success",
			icon: "check-circle",
			title: $copy.toasts.messageSentTitle,
			description: $copy.toasts.messageSentDescription
		});
		await tick();
		successPanel?.focus();
	}

	async function enterConfirmChannel() {
		submitStatus = "confirm_channel";
		rateLimitUnlocked = false;
		pushToast({
			variant: "spark",
			icon: "info",
			title: $copy.toasts.fallbackTitle,
			description: $copy.toasts.fallbackDescription
		});
		await tick();
		confirmPanel?.focus();
	}

	async function handleSubmit() {
		if (
			submitStatus === "sending" ||
			(submitStatus === "rate_limited" && retrySecondsLeft > 0)
		) {
			return;
		}

		if (!validateAndFocusFirstInvalid()) {
			pushToast({
				variant: "error",
				icon: "circle-alert",
				title: $copy.toasts.validationTitle,
				description: $copy.toasts.validationDescription
			});
			return;
		}

		clearedDraftSnapshot = null;
		rateLimitUnlocked = false;
		submitStatus = "sending";

		// 1. Verified server relay first (/api/contact: Resend / Web3Forms / Webhook / FormSubmit + rate limit)
		try {
			const apiRes = await fetchWithTimeout("/api/contact", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					name: formData.name.trim(),
					email: formData.email.trim(),
					subject: resolvedSubject,
					message: formData.message.trim(),
					botField: formData.botField
				})
			});

			if (apiRes.status === 429) {
				const errBody = await apiRes.json().catch(() => ({}));
				const headerRetry = Number(apiRes.headers.get("Retry-After"));
				const retryAfter =
					typeof errBody.retryAfterSeconds === "number"
						? errBody.retryAfterSeconds
						: Number.isFinite(headerRetry) && headerRetry > 0
							? headerRetry
							: 60;
				submitStatus = "rate_limited";
				pushToast({
					variant: "error",
					icon: "circle-alert",
					title: $copy.toasts.rateLimitedTitle,
					description: $copy.toasts.rateLimitedDescription
				});
				await startRateLimitCooldown(retryAfter);
				return;
			}

			if (apiRes.status === 400) {
				submitStatus = "idle";
				validateAndFocusFirstInvalid();
				pushToast({
					variant: "error",
					icon: "circle-alert",
					title: $copy.toasts.serverRejectedTitle,
					description: $copy.toasts.serverRejectedDescription
				});
				return;
			}

			if (apiRes.ok) {
				const data = await apiRes.json();
				if (data.ok && data.mode === "delivered") {
					await enterSuccess();
					return;
				}
			}
		} catch {
			// Timeout or network issue — fall through to verified Netlify Forms check below
		}

		// 2. Netlify Forms collector on production hosts (reject static stub echoes)
		if (
			typeof window !== "undefined" &&
			window.location.hostname !== "localhost" &&
			window.location.hostname !== "127.0.0.1"
		) {
			try {
				const formBody = new URLSearchParams({
					"form-name": "portfolio-contact",
					"bot-field": formData.botField,
					name: formData.name.trim(),
					email: formData.email.trim(),
					subject: resolvedSubject,
					message: formData.message.trim()
				});

				const netlifyRes = await fetchWithTimeout("/__forms.html", {
					method: "POST",
					headers: { "Content-Type": "application/x-www-form-urlencoded" },
					body: formBody.toString()
				});

				if (netlifyRes.ok) {
					const responseBody = await netlifyRes.text().catch(() => "");
					if (!responseBody.includes('data-netlify="true"')) {
						await enterSuccess();
						return;
					}
				}
			} catch {
				// Handled gracefully below
			}
		}

		await enterConfirmChannel();
	}

	async function clearDraftWithUndo() {
		clearedDraftSnapshot = {
			name: formData.name,
			email: formData.email,
			message: formData.message
		};
		formData = { name: "", email: "", message: "", botField: "" };
		touched = { name: false, email: false, message: false };
		if (!(submitStatus === "rate_limited" && retrySecondsLeft > 0)) {
			submitStatus = "idle";
			rateLimitUnlocked = false;
		}
		draftCopyState = "idle";
		clearSavedDraft();
		pushToast({
			variant: "info",
			icon: "replay",
			title: $copy.toasts.draftClearedTitle,
			description: $copy.toasts.draftClearedDescription,
			durationMs: 6500,
			actionLabel: $copy.contact.undoClearBtn,
			onAction: undoClearDraft
		});
		await tick();
		undoClearBtn?.focus();
	}

	async function undoClearDraft() {
		if (!clearedDraftSnapshot) return;
		const snap = clearedDraftSnapshot;
		clearedDraftSnapshot = null;
		formData = {
			name: snap.name,
			email: snap.email,
			message: snap.message,
			botField: ""
		};
		await tick();
		nameInput?.focus();
	}

	async function editSubmittedEmail() {
		if (lastSubmittedDraft) {
			formData = {
				name: lastSubmittedDraft.name,
				email: lastSubmittedDraft.email,
				message: lastSubmittedDraft.message,
				botField: ""
			};
		}
		submittedEmail = "";
		touched = { name: false, email: false, message: false };
		submitStatus = "idle";
		rateLimitUnlocked = false;
		await tick();
		emailInput?.focus();
		emailInput?.select();
	}

	async function resetForm() {
		clearedDraftSnapshot = null;
		lastSubmittedDraft = null;
		rateLimitUnlocked = false;
		formData = { name: "", email: "", message: "", botField: "" };
		submittedEmail = "";
		touched = { name: false, email: false, message: false };
		submitStatus = "idle";
		draftCopyState = "idle";
		retrySecondsLeft = 0;
		initialRetrySeconds = 0;
		if (retryTimer) {
			clearInterval(retryTimer);
			retryTimer = undefined;
		}
		clearSavedDraft();
		await tick();
		nameInput?.focus();
	}

	async function copyFormattedDraft() {
		const trimmedName = formData.name.trim();
		const trimmedEmail = formData.email.trim();
		const fromValue =
			trimmedName && trimmedEmail
				? `${trimmedName} <${trimmedEmail}>`
				: trimmedName || trimmedEmail;
		const headerLines = [
			`${$copy.contact.draftTo}: ${EMAIL}`,
			fromValue ? `${$copy.contact.draftFrom}: ${fromValue}` : "",
			`${$copy.contact.draftSubject}: ${resolvedSubject}`
		].filter(Boolean);
		const body = formData.message.trim();
		const text = body ? `${headerLines.join("\n")}\n\n${body}` : headerLines.join("\n");
		const ok = await copyTextSafe(text);
		draftCopyState = ok ? "copied" : "error";
		if (ok) {
			pushToast({
				variant: "success",
				icon: "copy",
				title: $copy.toasts.draftCopiedTitle,
				description: $copy.toasts.draftCopiedDescription
			});
		} else {
			pushToast({
				variant: "error",
				icon: "circle-alert",
				title: $copy.toasts.draftCopyErrorTitle,
				description: $copy.toasts.draftCopyErrorDescription
			});
		}
		clearTimeout(draftCopyTimer);
		draftCopyTimer = setTimeout(() => (draftCopyState = "idle"), 3500);
	}
</script>

<section aria-labelledby="contact-heading" class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
	<!-- Clean, Minimalist Section Header (consistent with Work, About & Stack) -->
	<div class="max-w-2xl space-y-3 mb-10 lg:mb-12">
		<h2
			id="contact-heading"
			class="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.02em] text-ink"
		>
			{$copy.contact.heading}
		</h2>

		<p class="text-base sm:text-lg text-ink-secondary leading-relaxed">
			{$copy.contact.intro}
		</p>

		<div class="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs">
			<span class="inline-flex items-center gap-2 text-ink-secondary">
				<UiIcon name="mail-check" size={15} class="text-spark" />
				<span>{$copy.contact.slaBadge}</span>
			</span>

			{#if brazilTime}
				<span class="inline-flex items-center gap-1.5 font-mono tabular-nums text-ink-muted">
					<UiIcon name="clock" size={14} class="text-electric" />
					<span>{$copy.contact.timezoneLabel} · {brazilTime}</span>
				</span>
			{/if}
		</div>
	</div>

	<!-- Horizontal 3-Column Hairline Social Channel Bar -->
	<div class="surface-bevel grid grid-cols-1 md:grid-cols-3 gap-px bg-border rounded-xl border border-border overflow-hidden mb-10 lg:mb-12">
		<a
			href="https://linkedin.com/in/gpachecodev"
			target="_blank"
			rel="noopener noreferrer"
			aria-label={`LinkedIn (in/gpachecodev) — ${$copy.a11y.externalHint}`}
			class="group bg-surface hover:bg-surface-raised px-5 py-4 flex items-center justify-between gap-3 transition-colors duration-200 min-h-16 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-spark"
		>
			<div class="flex items-center gap-3.5 min-w-0">
				<span
					class="icon-lift inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-strong bg-canvas text-electric group-hover:text-spark group-hover:border-spark-border shrink-0"
					aria-hidden="true"
				>
					<UiIcon name="linkedin" size={19} />
				</span>
				<div class="min-w-0">
					<p class="text-sm font-bold text-ink">LinkedIn</p>
					<p class="font-mono text-xs text-ink-muted truncate">in/gpachecodev</p>
				</div>
			</div>
			<span class="arrow-glide arrow-glide-ne inline-flex text-spark shrink-0" aria-hidden="true">
				<UiIcon name="arrow-top-right" size={15} />
			</span>
		</a>

		<a
			href="https://github.com/DFaltGP"
			target="_blank"
			rel="noopener noreferrer"
			aria-label={`GitHub (@DFaltGP) — ${$copy.a11y.externalHint}`}
			class="group bg-surface hover:bg-surface-raised px-5 py-4 flex items-center justify-between gap-3 transition-colors duration-200 min-h-16 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-spark"
		>
			<div class="flex items-center gap-3.5 min-w-0">
				<span
					class="icon-lift inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-strong bg-canvas text-electric group-hover:text-spark group-hover:border-spark-border shrink-0"
					aria-hidden="true"
				>
					<UiIcon name="github" size={19} />
				</span>
				<div class="min-w-0">
					<p class="text-sm font-bold text-ink">GitHub</p>
					<p class="font-mono text-xs text-ink-muted truncate">@DFaltGP</p>
				</div>
			</div>
			<span class="arrow-glide arrow-glide-ne inline-flex text-spark shrink-0" aria-hidden="true">
				<UiIcon name="arrow-top-right" size={15} />
			</span>
		</a>

		<a
			href={whatsappComposedHref}
			target="_blank"
			rel="noopener noreferrer"
			aria-label={`WhatsApp (${whatsappHasDraft ? $copy.contact.whatsappDraftSub : "+55 37 98405-2174"}) — ${$copy.a11y.externalHint}`}
			class="group bg-surface hover:bg-surface-raised px-5 py-4 flex items-center justify-between gap-3 transition-colors duration-200 min-h-16 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-spark"
		>
			<div class="flex items-center gap-3.5 min-w-0">
				<span
					class="icon-lift inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-strong bg-canvas text-electric group-hover:text-spark group-hover:border-spark-border shrink-0"
					aria-hidden="true"
				>
					<UiIcon name="whatsapp" size={19} />
				</span>
				<div class="min-w-0">
					<p class="text-sm font-bold text-ink">WhatsApp</p>
					<p class="font-mono text-xs truncate {whatsappHasDraft ? 'text-spark-soft' : 'text-ink-muted'}">
						{whatsappHasDraft ? $copy.contact.whatsappDraftSub : $copy.contact.whatsappSub}
					</p>
				</div>
			</div>
			<span class="arrow-glide arrow-glide-ne inline-flex text-spark shrink-0" aria-hidden="true">
				<UiIcon name="arrow-top-right" size={15} />
			</span>
		</a>
	</div>

	<!-- Top-Aligned Two-Column Split: Direct Email & Note | Open Message Form -->
	<div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
		<!-- Left Column: Direct Email + Editorial Context -->
		<div class="lg:col-span-5 space-y-5">
			<div class="surface-bevel rounded-xl border border-border bg-surface p-5 space-y-4">
				<div class="flex flex-wrap items-center justify-between gap-3">
					<div class="min-w-0">
						<p class="text-xs text-ink-muted">{$copy.contact.emailLabel}</p>
						<a
							href={`mailto:${EMAIL}`}
							class="inline-flex min-h-11 items-center font-mono text-sm font-semibold text-ink hover:text-electric-soft transition-colors break-all"
						>
							{EMAIL}
						</a>
					</div>

					<button
						type="button"
						on:click={copyEmail}
						class="press-tactile inline-flex min-h-11 items-center gap-1.5 rounded-md border border-border-control bg-canvas hover:border-spark hover:bg-surface-raised px-3.5 text-xs font-semibold text-ink cursor-pointer shrink-0"
					>
						<UiIcon
							name={copyState === "copied" ? "check" : "copy"}
							size={15}
							class={copyState === "copied" ? "text-success" : "text-electric"}
						/>
						<span>
							{copyState === "copied" ? $copy.contact.copiedBtn : $copy.contact.copyBtn}
						</span>
					</button>
				</div>

				<p class="pt-4 border-t border-border text-sm text-ink-secondary leading-relaxed">
					{$copy.contact.formSub}
				</p>

				<div aria-live="polite" class="sr-only">
					{#if copyState === "copied"}
						{$copy.contact.copiedLiveAnnouncement}
					{/if}
				</div>
			</div>
		</div>

		<!-- Right Column: Minimalist, Open Message Form (fixed-height error slots eliminate layout jump) -->
		<div class="lg:col-span-7">
			{#if submitStatus === "success"}
				<div
					bind:this={successPanel}
					tabindex="-1"
					role="status"
					aria-live="polite"
					in:fade={{ duration: reducedMotion ? 0 : 200 }}
					class="surface-bevel rounded-xl border border-success-border bg-success-bg p-6 space-y-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-spark"
				>
					<div class="flex items-start gap-3.5">
						<UiIcon name="check-circle" size={24} class="text-success mt-0.5" />
						<div class="space-y-1.5">
							<p class="text-lg font-bold text-ink">{$copy.contact.successTitle}</p>
							{#if submittedEmail}
								<p class="text-sm text-ink-secondary leading-relaxed">
									{$copy.contact.successBodyPrefix}
									<span class="font-mono font-semibold text-ink break-all">{submittedEmail}</span>
									{$copy.contact.successBodySuffix}
								</p>
							{:else}
								<p class="text-sm text-ink-secondary leading-relaxed">
									{$copy.contact.noJsSentBody}
								</p>
							{/if}
						</div>
					</div>

					<div class="flex flex-wrap gap-2.5">
						{#if submittedEmail && lastSubmittedDraft}
							<button
								type="button"
								on:click={editSubmittedEmail}
								class="press-tactile inline-flex min-h-11 items-center gap-2 rounded-md border border-border-control bg-surface px-4 text-sm font-semibold text-ink hover:border-spark hover:bg-surface-raised cursor-pointer"
							>
								{$copy.contact.fixEmailBtn}
							</button>
						{/if}
						<a
							href={resetHref}
							on:click|preventDefault={resetForm}
							class="press-tactile inline-flex min-h-11 items-center gap-2 rounded-md border border-border-control bg-canvas px-4 text-sm font-semibold text-ink-secondary hover:border-spark hover:text-ink hover:bg-surface-raised cursor-pointer"
						>
							{$copy.contact.newMessageBtn}
						</a>
					</div>
				</div>
			{:else}
				<form
					name="portfolio-contact"
					action="/api/contact"
					method="POST"
					data-netlify="true"
					data-netlify-honeypot="bot-field"
					novalidate={hydrated}
					on:submit|preventDefault={handleSubmit}
					class="space-y-3"
				>
					<input type="hidden" name="form-name" value="portfolio-contact" />
					<input type="hidden" name="subject" value={resolvedSubject} />
					<input type="hidden" name="lang" value={$locale} />
					<p class="hidden" aria-hidden="true">
						<label>
							Don’t fill this out:
							<input
								name="bot-field"
								autocomplete="off"
								bind:value={formData.botField}
								tabindex="-1"
							/>
						</label>
					</p>

					<div class="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5">
						<div class="space-y-1.5 min-w-0">
							<label class="block text-xs font-medium text-ink-secondary" for="contact-name">
								{$copy.contact.fields.name} <span class="text-spark" aria-hidden="true">*</span>
							</label>
							<input
								bind:this={nameInput}
								id="contact-name"
								name="name"
								type="text"
								autocomplete="name"
								required
								minlength="2"
								maxlength="120"
								bind:value={formData.name}
								on:input={clearTransientStatus}
								on:blur={() => (touched.name = true)}
								aria-invalid={nameError ? "true" : undefined}
								aria-describedby={nameError ? "contact-name-error" : undefined}
								placeholder={$copy.contact.fields.namePlaceholder}
								class="surface-bevel w-full min-h-11 rounded-md border bg-surface px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted transition-colors {nameError
									? 'border-danger'
									: 'border-border-control focus:border-spark'}"
							/>
							<div class="min-h-5">
								{#if nameError}
									<p id="contact-name-error" role="alert" class="text-xs leading-5 text-danger">
										{nameError}
									</p>
								{/if}
							</div>
						</div>

						<div class="space-y-1.5 min-w-0">
							<label class="block text-xs font-medium text-ink-secondary" for="contact-email">
								{$copy.contact.fields.email} <span class="text-spark" aria-hidden="true">*</span>
							</label>
							<input
								bind:this={emailInput}
								id="contact-email"
								name="email"
								type="email"
								autocomplete="email"
								required
								maxlength="160"
								bind:value={formData.email}
								on:input={clearTransientStatus}
								on:blur={() => (touched.email = true)}
								aria-invalid={emailError ? "true" : undefined}
								aria-describedby={emailError ? "contact-email-error" : undefined}
								placeholder={$copy.contact.fields.emailPlaceholder}
								class="surface-bevel w-full min-h-11 rounded-md border bg-surface px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted transition-colors {emailError
									? 'border-danger'
									: 'border-border-control focus:border-spark'}"
							/>
							<div class="min-h-5">
								{#if emailError}
									<p id="contact-email-error" role="alert" class="text-xs leading-5 text-danger">
										{emailError}
									</p>
								{/if}
							</div>
						</div>
					</div>

					<div class="space-y-1.5">
						<div class="flex items-baseline justify-between gap-2">
							<label class="block text-xs font-medium text-ink-secondary" for="contact-message">
								{$copy.contact.fields.message} <span class="text-spark" aria-hidden="true">*</span>
							</label>
							{#if formData.message.length > 0}
								<span
									class="font-mono text-xs tabular-nums {messageNearLimit
										? 'text-spark-soft font-semibold'
										: 'text-ink-muted'}"
								>
									{formData.message.length}/3000
								</span>
							{/if}
						</div>
						<textarea
							bind:this={messageInput}
							id="contact-message"
							name="message"
							rows="4"
							required
							minlength="10"
							maxlength="3000"
							bind:value={formData.message}
							on:input={clearTransientStatus}
							on:blur={() => (touched.message = true)}
							aria-invalid={messageError ? "true" : undefined}
							aria-describedby={messageError ? "contact-message-error" : undefined}
							placeholder={$copy.contact.fields.messagePlaceholder}
							class="surface-bevel w-full rounded-md border bg-surface px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted leading-relaxed transition-colors {messageError
								? 'border-danger'
								: 'border-border-control focus:border-spark'}"
						></textarea>

						<span class="sr-only" aria-live="polite">
							{messageNearLimit ? $copy.contact.fields.messageNearLimit : ""}
						</span>

						<div class="min-h-5">
							{#if messageError}
								<p id="contact-message-error" role="alert" class="text-xs leading-5 text-danger">
									{messageError}
								</p>
							{/if}
						</div>
					</div>

					{#if !hydrated && submitStatus === "validation_error"}
						<div
							role="alert"
							class="rounded-lg border border-danger-border bg-danger-bg p-4 text-xs sm:text-sm text-danger leading-relaxed"
						>
							{$copy.contact.errors.serverValidation}
						</div>
					{/if}

					{#if submitStatus === "rate_limited"}
						<div
							bind:this={rateLimitPanel}
							tabindex="-1"
							in:slide={{ duration: reducedMotion ? 0 : 180, easing: cubicOut }}
							class="rounded-lg {rateLimitUnlocked
								? 'bg-surface border border-border-strong'
								: 'border border-danger-border bg-danger-bg'} p-4 space-y-3 text-xs sm:text-sm leading-relaxed focus:outline-none focus-visible:ring-2 focus-visible:ring-spark"
						>
							{#if rateLimitUnlocked}
								<p role="status" aria-live="polite" class="text-success font-medium">
									{$copy.contact.errors.rateLimitedReady}
								</p>
							{:else}
								<p role="alert" class="text-danger">
									{$copy.contact.errors.rateLimited}{#if initialRetrySeconds > 0}
										{" "}{$copy.contact.errors.rateLimitedWaitPrefix}
										{formatCooldown(initialRetrySeconds)}.
									{/if}
								</p>
								{#if retrySecondsLeft > 0}
									<p aria-hidden="true" class="font-mono text-xs tabular-nums text-ink-secondary">
										{$copy.contact.errors.rateLimitedWaitPrefix} {formatCooldown(retrySecondsLeft)}.
									</p>
								{/if}
							{/if}

							{#if hasPrefilledDraft && isLongDraftForUri}
								<p class="text-xs text-ink-secondary">
									{$copy.contact.longDraftUriHint}
								</p>
							{/if}

							<div class="flex flex-wrap gap-2.5">
								{#if primaryFallbackChannel === "copy" && hasPrefilledDraft}
									<button
										type="button"
										on:click={copyFormattedDraft}
										class={PRIMARY_FALLBACK_CLASS}
									>
										<UiIcon name={draftCopyState === "copied" ? "check" : "copy"} size={15} />
										<span>
											{draftCopyState === "copied"
												? $copy.contact.copiedFullMessage
												: $copy.contact.copyFullMessage}
										</span>
									</button>
								{/if}

								{#if primaryFallbackChannel === "email"}
									<a href={mailtoHref} class={PRIMARY_FALLBACK_CLASS}>
										<UiIcon name="email-fast" size={16} />
										<span>{$copy.contact.directEmailBtn}</span>
									</a>
								{/if}

								<a
									href={whatsappComposedHref}
									target="_blank"
									rel="noopener noreferrer"
									aria-label={`${$copy.contact.whatsappSendBtn} — ${$copy.a11y.externalHint}`}
									class={primaryFallbackChannel === "whatsapp"
										? PRIMARY_FALLBACK_CLASS
										: SECONDARY_FALLBACK_CLASS}
								>
									<UiIcon name="whatsapp" size={16} />
									<span>{$copy.contact.whatsappSendBtn}</span>
								</a>

								{#if primaryFallbackChannel !== "email"}
									<a href={mailtoHref} class={SECONDARY_FALLBACK_CLASS}>
										<UiIcon name="email-fast" size={16} />
										<span>{$copy.contact.directEmailBtn}</span>
									</a>
								{/if}

								{#if hasPrefilledDraft && primaryFallbackChannel !== "copy"}
									<button
										type="button"
										on:click={copyFormattedDraft}
										class={SECONDARY_FALLBACK_CLASS}
									>
										<UiIcon name={draftCopyState === "copied" ? "check" : "copy"} size={15} />
										<span>
											{draftCopyState === "copied"
												? $copy.contact.copiedFullMessage
												: $copy.contact.copyFullMessage}
										</span>
									</button>
								{/if}
							</div>

							<div aria-live="polite" class="sr-only">
								{#if draftCopyState === "copied"}
									{$copy.contact.copiedDraftLiveAnnouncement}
								{/if}
							</div>
						</div>

						<div class="pt-1 flex flex-wrap items-center justify-between gap-3">
							<button
								type="submit"
								disabled={retrySecondsLeft > 0}
								class="press-tactile inline-flex min-h-11 items-center gap-2 rounded-md border border-border-control bg-surface hover:border-spark hover:bg-surface-raised disabled:opacity-60 px-4 text-xs font-semibold text-ink-secondary hover:text-ink cursor-pointer disabled:cursor-not-allowed"
							>
								<UiIcon name="replay" size={14} />
								<span class="tabular-nums">
									{retrySecondsLeft > 0
										? `${$copy.contact.retryInPrefix} ${formatCooldown(retrySecondsLeft)}`
										: $copy.contact.retryAutoBtn}
								</span>
							</button>

							{#if hasDraftContent}
								<button
									type="button"
									on:click={clearDraftWithUndo}
									class="inline-flex min-h-11 items-center px-2 text-xs font-medium text-ink-muted hover:text-ink transition-colors cursor-pointer"
								>
									{$copy.contact.clearDraftBtn}
								</button>
							{:else if clearedDraftSnapshot}
								<button
									bind:this={undoClearBtn}
									type="button"
									on:click={undoClearDraft}
									class="press-tactile inline-flex min-h-11 items-center gap-1.5 rounded-md border border-spark-border bg-spark-tint px-3 text-xs font-semibold text-spark-soft hover:border-spark hover:text-ink transition-colors cursor-pointer"
								>
									<UiIcon name="replay" size={14} />
									<span>{$copy.contact.undoClearBtn}</span>
								</button>
							{/if}
						</div>
					{:else if submitStatus === "confirm_channel"}
						<div
							bind:this={confirmPanel}
							tabindex="-1"
							role="status"
							aria-live="polite"
							in:slide={{ duration: reducedMotion ? 0 : 220, easing: cubicOut }}
							class="rounded-lg border border-spark-border bg-spark-tint p-5 space-y-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-spark"
						>
							<div class="space-y-1">
								<p class="text-sm sm:text-base font-bold text-ink">
									{hasPrefilledDraft ? $copy.contact.confirmTitle : $copy.contact.confirmNoDraftTitle}
								</p>
								<p class="text-xs sm:text-sm text-ink-secondary leading-relaxed">
									{hasPrefilledDraft ? $copy.contact.confirmBody : $copy.contact.confirmNoDraftBody}
								</p>
								{#if hasPrefilledDraft && isLongDraftForUri}
									<p class="text-xs text-spark-soft pt-1">
										{$copy.contact.longDraftUriHint}
									</p>
								{/if}
							</div>

							<div class="flex flex-wrap gap-2.5">
								{#if primaryFallbackChannel === "copy" && hasPrefilledDraft}
									<button
										type="button"
										on:click={copyFormattedDraft}
										class={PRIMARY_FALLBACK_CLASS}
									>
										<UiIcon name={draftCopyState === "copied" ? "check" : "copy"} size={15} />
										<span>
											{draftCopyState === "copied"
												? $copy.contact.copiedFullMessage
												: $copy.contact.copyFullMessage}
										</span>
									</button>
								{/if}

								{#if primaryFallbackChannel === "email"}
									<a href={mailtoHref} class={PRIMARY_FALLBACK_CLASS}>
										<UiIcon name="email-fast" size={16} />
										<span>{$copy.contact.openMailApp}</span>
									</a>
								{/if}

								<a
									href={whatsappComposedHref}
									target="_blank"
									rel="noopener noreferrer"
									aria-label={`${$copy.contact.whatsappSendBtn} — ${$copy.a11y.externalHint}`}
									class={primaryFallbackChannel === "whatsapp"
										? PRIMARY_FALLBACK_CLASS
										: SECONDARY_FALLBACK_CLASS}
								>
									<UiIcon name="whatsapp" size={17} />
									<span>{$copy.contact.whatsappSendBtn}</span>
								</a>

								{#if primaryFallbackChannel !== "email"}
									<a href={mailtoHref} class={SECONDARY_FALLBACK_CLASS}>
										<UiIcon name="email-fast" size={16} />
										<span>{$copy.contact.openMailApp}</span>
									</a>
								{/if}

								{#if hasPrefilledDraft && primaryFallbackChannel !== "copy"}
									<button
										type="button"
										on:click={copyFormattedDraft}
										class={SECONDARY_FALLBACK_CLASS}
									>
										<UiIcon name={draftCopyState === "copied" ? "check" : "copy"} size={15} />
										<span>
											{draftCopyState === "copied"
												? $copy.contact.copiedFullMessage
												: $copy.contact.copyFullMessage}
										</span>
									</button>
								{/if}
							</div>

							<div aria-live="polite" class="sr-only">
								{#if draftCopyState === "copied"}
									{$copy.contact.copiedDraftLiveAnnouncement}
								{/if}
							</div>
						</div>

						<div class="pt-1 flex flex-wrap items-center justify-between gap-3">
							<button
								type="submit"
								class="press-tactile inline-flex min-h-11 items-center gap-2 rounded-md border border-border-control bg-surface hover:border-spark hover:bg-surface-raised px-4 text-xs font-semibold text-ink-secondary hover:text-ink cursor-pointer"
							>
								<UiIcon name="replay" size={14} />
								<span>{$copy.contact.retryAutoBtn}</span>
							</button>

							{#if hasDraftContent}
								<button
									type="button"
									on:click={clearDraftWithUndo}
									class="inline-flex min-h-11 items-center px-2 text-xs font-medium text-ink-muted hover:text-ink transition-colors cursor-pointer"
								>
									{$copy.contact.clearDraftBtn}
								</button>
							{:else if clearedDraftSnapshot}
								<button
									bind:this={undoClearBtn}
									type="button"
									on:click={undoClearDraft}
									class="press-tactile inline-flex min-h-11 items-center gap-1.5 rounded-md border border-spark-border bg-spark-tint px-3 text-xs font-semibold text-spark-soft hover:border-spark hover:text-ink transition-colors cursor-pointer"
								>
									<UiIcon name="replay" size={14} />
									<span>{$copy.contact.undoClearBtn}</span>
								</button>
							{/if}
						</div>
					{:else}
						<div class="pt-1 flex flex-wrap items-center justify-between gap-3">
							<button
								type="submit"
								disabled={submitStatus === "sending"}
								class="press-tactile metal-primary w-full sm:w-auto inline-flex min-h-12 items-center justify-center gap-2 rounded-md disabled:opacity-60 px-6 text-sm font-bold text-canvas cursor-pointer disabled:cursor-not-allowed"
							>
								<UiIcon
									name={submitStatus === "sending" ? "loading" : "send"}
									size={18}
									class={submitStatus === "sending" ? "motion-safe:animate-spin" : ""}
								/>
								<span>
									{submitStatus === "sending"
										? $copy.contact.submitSending
										: $copy.contact.submitIdle}
								</span>
							</button>

							{#if hasDraftContent}
								<button
									type="button"
									on:click={clearDraftWithUndo}
									class="inline-flex min-h-11 items-center px-2 text-xs font-medium text-ink-muted hover:text-ink transition-colors cursor-pointer"
								>
									{$copy.contact.clearDraftBtn}
								</button>
							{:else if clearedDraftSnapshot}
								<button
									bind:this={undoClearBtn}
									type="button"
									on:click={undoClearDraft}
									class="press-tactile inline-flex min-h-11 items-center gap-1.5 rounded-md border border-spark-border bg-spark-tint px-3 text-xs font-semibold text-spark-soft hover:border-spark hover:text-ink transition-colors cursor-pointer"
								>
									<UiIcon name="replay" size={14} />
									<span>{$copy.contact.undoClearBtn}</span>
								</button>
							{/if}
						</div>
					{/if}
				</form>
			{/if}
		</div>
	</div>
</section>
