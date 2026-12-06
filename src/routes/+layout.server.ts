import type { LayoutServerLoad } from "./$types";

export type InitialContactStatus = "sent" | "fallback" | "invalid" | "rate_limited" | null;

const VALID_CONTACT_STATUSES = new Set(["sent", "fallback", "invalid", "rate_limited"]);

export const load: LayoutServerLoad = ({ locals, url }) => {
	const rawStatus = url.searchParams.get("contact");
	const contactStatus: InitialContactStatus =
		rawStatus && VALID_CONTACT_STATUSES.has(rawStatus)
			? (rawStatus as Exclude<InitialContactStatus, null>)
			: null;

	return {
		initialLocale: locals.locale,
		contactStatus
	};
};
