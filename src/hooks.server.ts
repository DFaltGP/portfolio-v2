import type { Handle } from "@sveltejs/kit";

function detectFromAcceptLanguage(header: string | null): "pt" | "en" {
	if (!header) return "pt";
	const languages = header
		.split(",")
		.map((part) => part.split(";")[0]?.trim().toLowerCase() ?? "")
		.filter(Boolean);

	for (const lang of languages) {
		if (lang.startsWith("pt")) return "pt";
		if (lang.startsWith("en")) return "en";
	}
	return "pt";
}

export const handle: Handle = async ({ event, resolve }) => {
	const queryLang = event.url.searchParams.get("lang")?.toLowerCase();
	const cookieLang = event.cookies.get("gpacheco-locale")?.toLowerCase();

	let resolvedLocale: "pt" | "en";
	if (queryLang === "en" || queryLang === "pt") {
		resolvedLocale = queryLang;
	} else if (cookieLang === "en" || cookieLang === "pt") {
		resolvedLocale = cookieLang;
	} else {
		resolvedLocale = detectFromAcceptLanguage(event.request.headers.get("accept-language"));
	}

	event.locals.locale = resolvedLocale;
	const htmlLang = resolvedLocale === "en" ? "en" : "pt-BR";

	return resolve(event, {
		transformPageChunk: ({ html }) => html.replace("%lang%", htmlLang)
	});
};
