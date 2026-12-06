<script lang="ts">
	import { onMount } from "svelte";
	import { fade, fly } from "svelte/transition";
	import { cubicOut } from "svelte/easing";
	import UiIcon from "./UiIcon.svelte";
	import type { IconName } from "$lib/iconify-icons";
	import { useI18n } from "$lib/i18n";
	import {
		toasts,
		dismissToast,
		pauseToast,
		resumeToast,
		type ToastItem,
		type ToastVariant
	} from "$lib/stores";

	const { copy } = useI18n();

	let reducedMotion = false;

	onMount(() => {
		const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
		reducedMotion = mq.matches;
		const onChange = (e: MediaQueryListEvent) => (reducedMotion = e.matches);
		mq.addEventListener("change", onChange);
		return () => mq.removeEventListener("change", onChange);
	});

	const VARIANT_STYLES: Record<
		ToastVariant,
		{ container: string; iconColor: string; defaultIcon: IconName }
	> = {
		success: {
			container: "border-success-border bg-success-bg",
			iconColor: "text-success",
			defaultIcon: "check-circle"
		},
		error: {
			container: "border-danger-border bg-danger-bg",
			iconColor: "text-danger",
			defaultIcon: "circle-alert"
		},
		spark: {
			container: "border-spark-border bg-spark-tint",
			iconColor: "text-spark",
			defaultIcon: "info"
		},
		info: {
			container: "border-electric-border bg-surface",
			iconColor: "text-electric",
			defaultIcon: "info"
		}
	};

	function handleKeydown(event: KeyboardEvent, id: string) {
		if (event.key === "Escape") {
			event.stopPropagation();
			dismissToast(id);
		}
	}

	function triggerAction(toast: ToastItem) {
		toast.onAction?.();
		dismissToast(toast.id);
	}
</script>

<div
	aria-label={$copy.a11y.notificationsRegion}
	class="pointer-events-none fixed inset-x-4 bottom-4 sm:left-auto sm:right-6 sm:bottom-6 sm:w-[23.5rem] z-50 flex flex-col gap-2.5"
>
	{#each $toasts as toast (toast.id)}
		{@const style = VARIANT_STYLES[toast.variant]}
		{@const iconName = toast.icon ?? style.defaultIcon}
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
		<div
			role={toast.variant === "error" ? "alert" : "status"}
			aria-live={toast.variant === "error" ? "assertive" : "polite"}
			aria-atomic="true"
			on:mouseenter={() => pauseToast(toast.id)}
			on:mouseleave={() => resumeToast(toast.id)}
			on:focusin={() => pauseToast(toast.id)}
			on:focusout={() => resumeToast(toast.id)}
			on:keydown={(e) => handleKeydown(e, toast.id)}
			in:fly={{ y: reducedMotion ? 0 : 12, duration: reducedMotion ? 0 : 210, easing: cubicOut }}
			out:fade={{ duration: reducedMotion ? 0 : 140 }}
			class="pointer-events-auto surface-bevel rounded-xl border p-3.5 shadow-elevated flex items-start gap-3 {style.container}"
		>
			<span
				class="mt-0.5 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-canvas shrink-0 {style.iconColor}"
				aria-hidden="true"
			>
				<UiIcon name={iconName} size={17} />
			</span>

			<div class="min-w-0 flex-1 space-y-0.5 pt-0.5">
				<p class="text-sm font-bold text-ink leading-snug">{toast.title}</p>
				{#if toast.description}
					<p class="text-xs text-ink-secondary leading-relaxed">{toast.description}</p>
				{/if}
				{#if toast.actionLabel && toast.onAction}
					<div class="pt-1.5">
						<button
							type="button"
							on:click={() => triggerAction(toast)}
							class="press-tactile inline-flex min-h-9 items-center rounded-md border border-spark-border bg-canvas px-3 text-xs font-semibold text-spark-soft hover:border-spark hover:text-ink cursor-pointer"
						>
							{toast.actionLabel}
						</button>
					</div>
				{/if}
			</div>

			<button
				type="button"
				on:click={() => dismissToast(toast.id)}
				aria-label={$copy.a11y.dismissNotification}
				class="-mr-1 -mt-1 inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-ink-muted hover:text-ink hover:bg-surface-raised transition-colors cursor-pointer shrink-0"
			>
				<UiIcon name="close" size={16} />
			</button>
		</div>
	{/each}
</div>
