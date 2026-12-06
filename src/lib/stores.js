import { writable } from "svelte/store";

export const activeSection = writable("home");
export const ferrisMood = writable("idle");

/**
 * Tracks a jump from #stack to a #work or #about target so the user gets
 * a focus-safe "Back to tools" return path.
 * @type {import("svelte/store").Writable<{ targetId: string; sourceLinkId: string } | null>}
 */
export const returnToStackTarget = writable(null);

/** @type {ReturnType<typeof setTimeout> | undefined} */
let celebrateTimer;

export function triggerFerrisCelebration() {
	ferrisMood.set("celebrate");
	if (celebrateTimer !== undefined) {
		clearTimeout(celebrateTimer);
	}
	celebrateTimer = setTimeout(() => {
		ferrisMood.set("idle");
	}, 2600);
}

/**
 * @typedef {"success" | "error" | "spark" | "info"} ToastVariant
 * @typedef {import("$lib/iconify-icons").IconName} IconName
 * @typedef {{
 *   id: string;
 *   variant: ToastVariant;
 *   icon?: IconName;
 *   title: string;
 *   description?: string;
 *   durationMs: number;
 *   actionLabel?: string;
 *   onAction?: () => void;
 * }} ToastItem
 */

/** @type {import("svelte/store").Writable<ToastItem[]>} */
export const toasts = writable([]);

let toastSeq = 0;

/** @type {Map<string, { timer: ReturnType<typeof setTimeout> | undefined; startedAt: number; remainingMs: number }>} */
const toastTimers = new Map();

/**
 * @param {string} id
 */
export function dismissToast(id) {
	const entry = toastTimers.get(id);
	if (entry?.timer !== undefined) {
		clearTimeout(entry.timer);
	}
	toastTimers.delete(id);
	toasts.update((list) => list.filter((item) => item.id !== id));
}

/**
 * @param {string} id
 */
export function pauseToast(id) {
	const entry = toastTimers.get(id);
	if (!entry || entry.timer === undefined) return;
	clearTimeout(entry.timer);
	entry.timer = undefined;
	entry.remainingMs = Math.max(800, entry.remainingMs - (Date.now() - entry.startedAt));
}

/**
 * @param {string} id
 */
export function resumeToast(id) {
	if (typeof window === "undefined") return;
	const entry = toastTimers.get(id);
	if (!entry || entry.timer !== undefined) return;
	entry.startedAt = Date.now();
	entry.timer = setTimeout(() => dismissToast(id), entry.remainingMs);
}

/**
 * @param {{
 *   variant?: ToastVariant;
 *   icon?: IconName;
 *   title: string;
 *   description?: string;
 *   durationMs?: number;
 *   actionLabel?: string;
 *   onAction?: () => void;
 * }} input
 * @returns {string}
 */
export function pushToast(input) {
	const variant = input.variant ?? "info";
	const defaultDuration = variant === "error" || variant === "spark" ? 5800 : 4200;
	const durationMs = input.durationMs ?? defaultDuration;
	const id = `toast-${++toastSeq}`;

	/** @type {ToastItem} */
	const item = {
		id,
		variant,
		icon: input.icon,
		title: input.title,
		description: input.description,
		durationMs,
		actionLabel: input.actionLabel,
		onAction: input.onAction
	};

	toasts.update((current) => {
		// Replace identical consecutive toast instead of stacking duplicates on rapid clicks
		const deduped = current.filter(
			(existing) =>
				!(
					existing.variant === item.variant &&
					existing.title === item.title &&
					existing.description === item.description
				)
		);

		for (const removed of current) {
			if (!deduped.includes(removed)) {
				const stale = toastTimers.get(removed.id);
				if (stale?.timer !== undefined) clearTimeout(stale.timer);
				toastTimers.delete(removed.id);
			}
		}

		const next = [...deduped, item];
		while (next.length > 3) {
			const dropped = next.shift();
			if (dropped) {
				const old = toastTimers.get(dropped.id);
				if (old?.timer !== undefined) clearTimeout(old.timer);
				toastTimers.delete(dropped.id);
			}
		}
		return next;
	});

	if (typeof window !== "undefined" && durationMs > 0) {
		const timer = setTimeout(() => dismissToast(id), durationMs);
		toastTimers.set(id, {
			timer,
			startedAt: Date.now(),
			remainingMs: durationMs
		});
	}

	return id;
}
