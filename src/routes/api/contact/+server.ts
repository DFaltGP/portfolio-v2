import { json, redirect } from "@sveltejs/kit";
import { env } from "$env/dynamic/private";
import type { RequestHandler } from "./$types";

const TARGET_EMAIL = "gpachecodiniz@gmail.com";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const UPSTREAM_TIMEOUT_MS = 5000;

const rateWindowMs = 10 * 60 * 1000;
const maxRequestsPerWindow = 6;
const ipHits = new Map<string, number[]>();

function checkRateLimit(ip: string): { limited: boolean; retryAfterSeconds: number } {
	const now = Date.now();
	const recent = (ipHits.get(ip) ?? []).filter((ts) => now - ts < rateWindowMs);
	if (recent.length >= maxRequestsPerWindow) {
		ipHits.set(ip, recent);
		const oldest = recent[0] ?? now;
		const retryAfterSeconds = Math.max(5, Math.ceil((rateWindowMs - (now - oldest)) / 1000));
		return { limited: true, retryAfterSeconds };
	}
	recent.push(now);
	ipHits.set(ip, recent);
	return { limited: false, retryAfterSeconds: 0 };
}

function buildFormRedirect(
	status: "sent" | "fallback" | "invalid" | "rate_limited",
	request: Request,
	fallbackLang?: string | null
): string {
	let lang: string | null = fallbackLang === "en" || fallbackLang === "pt" ? fallbackLang : null;
	const referer = request.headers.get("referer");
	if (referer) {
		try {
			const refUrl = new URL(referer);
			const refLang = refUrl.searchParams.get("lang");
			if (refLang === "en" || refLang === "pt") {
				lang = refLang;
			}
		} catch {
			// Ignore malformed referer
		}
	}
	const params = new URLSearchParams();
	if (lang) params.set("lang", lang);
	params.set("contact", status);
	return `/?${params.toString()}#contact`;
}

export const POST: RequestHandler = async ({ request, getClientAddress }) => {
	const contentType = request.headers.get("content-type") ?? "";
	const isFormPost =
		contentType.includes("application/x-www-form-urlencoded") ||
		contentType.includes("multipart/form-data");

	let clientIp = "unknown";
	try {
		clientIp = getClientAddress();
	} catch {
		clientIp = "local";
	}

	const rate = checkRateLimit(clientIp);
	if (rate.limited) {
		if (isFormPost) {
			throw redirect(303, buildFormRedirect("rate_limited", request));
		}
		return json(
			{ ok: false, reason: "rate_limited", retryAfterSeconds: rate.retryAfterSeconds },
			{ status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
		);
	}

	let body: Record<string, unknown>;
	try {
		if (isFormPost) {
			const form = await request.formData();
			body = {
				name: form.get("name"),
				email: form.get("email"),
				subject: form.get("subject"),
				message: form.get("message"),
				botField: form.get("bot-field") ?? form.get("botField"),
				lang: form.get("lang")
			};
		} else {
			body = await request.json();
		}
	} catch {
		if (isFormPost) {
			throw redirect(303, buildFormRedirect("invalid", request));
		}
		return json({ ok: false, reason: "invalid_payload" }, { status: 400 });
	}

	const formLang = typeof body.lang === "string" ? body.lang : null;
	const botField = String(body.botField ?? "").trim();
	if (botField.length > 0) {
		if (isFormPost) throw redirect(303, buildFormRedirect("sent", request, formLang));
		return json({ ok: true, mode: "delivered" });
	}

	const name = String(body.name ?? "").trim().slice(0, 120);
	const email = String(body.email ?? "").trim().slice(0, 160);
	const subject =
		String(body.subject ?? "").trim().slice(0, 160) || "Contato Portfólio — Backend .NET";
	const message = String(body.message ?? "").trim().slice(0, 3000);

	if (name.length < 2 || !EMAIL_RE.test(email) || message.length < 10) {
		if (isFormPost) {
			throw redirect(303, buildFormRedirect("invalid", request, formLang));
		}
		return json({ ok: false, reason: "validation_error" }, { status: 400 });
	}

	// 1. Optional Resend integration if RESEND_API_KEY is configured in environment
	if (env.RESEND_API_KEY) {
		try {
			const res = await fetch("https://api.resend.com/emails", {
				method: "POST",
				signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
				headers: {
					Authorization: `Bearer ${env.RESEND_API_KEY}`,
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					from: env.RESEND_FROM_EMAIL || "Portfolio Contact <onboarding@resend.dev>",
					to: [TARGET_EMAIL],
					reply_to: email,
					subject: `[Portfólio] ${subject} — ${name}`,
					text: `Nome: ${name}\nE-mail: ${email}\nAssunto: ${subject}\n\n${message}`
				})
			});
			if (res.ok) {
				if (isFormPost) throw redirect(303, buildFormRedirect("sent", request, formLang));
				return json({ ok: true, mode: "delivered", provider: "resend" });
			}
		} catch (err) {
			if (err && typeof err === "object" && "status" in err) throw err;
			// Fall through to next provider
		}
	}

	// 2. Optional Web3Forms integration if WEB3FORMS_ACCESS_KEY is configured
	if (env.WEB3FORMS_ACCESS_KEY) {
		try {
			const res = await fetch("https://api.web3forms.com/submit", {
				method: "POST",
				signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
				headers: {
					"Content-Type": "application/json",
					Accept: "application/json"
				},
				body: JSON.stringify({
					access_key: env.WEB3FORMS_ACCESS_KEY,
					name,
					email,
					subject: `[Portfólio] ${subject}`,
					message
				})
			});
			if (res.ok) {
				if (isFormPost) throw redirect(303, buildFormRedirect("sent", request, formLang));
				return json({ ok: true, mode: "delivered", provider: "web3forms" });
			}
		} catch (err) {
			if (err && typeof err === "object" && "status" in err) throw err;
			// Fall through to next provider
		}
	}

	// 3. Optional generic webhook (Discord / Slack / n8n / Make)
	if (env.CONTACT_WEBHOOK_URL) {
		try {
			const res = await fetch(env.CONTACT_WEBHOOK_URL, {
				method: "POST",
				signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					content: `**Novo contato no portfólio**\n**Nome:** ${name}\n**E-mail:** ${email}\n**Assunto:** ${subject}\n\n${message}`,
					name,
					email,
					subject,
					message
				})
			});
			if (res.ok) {
				if (isFormPost) throw redirect(303, buildFormRedirect("sent", request, formLang));
				return json({ ok: true, mode: "delivered", provider: "webhook" });
			}
		} catch (err) {
			if (err && typeof err === "object" && "status" in err) throw err;
			// Fall through to FormSubmit
		}
	}

	// 4. Keyless FormSubmit AJAX relay to gpachecodiniz@gmail.com
	try {
		const res = await fetch(`https://formsubmit.co/ajax/${TARGET_EMAIL}`, {
			method: "POST",
			signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
			headers: {
				"Content-Type": "application/json",
				Accept: "application/json",
				Origin: "https://guilhermepachecodev.netlify.app",
				Referer: "https://guilhermepachecodev.netlify.app/"
			},
			body: JSON.stringify({
				name,
				email,
				_replyto: email,
				_subject: `[Portfólio] ${subject} — ${name}`,
				message,
				_template: "table"
			})
		});

		if (res.ok) {
			const data = (await res.json().catch(() => ({}))) as {
				success?: string | boolean;
				message?: string;
			};
			if (data.success === true || data.success === "true") {
				if (isFormPost) throw redirect(303, buildFormRedirect("sent", request, formLang));
				return json({ ok: true, mode: "delivered", provider: "formsubmit" });
			}
			if (isFormPost) throw redirect(303, buildFormRedirect("fallback", request, formLang));
			return json({
				ok: true,
				mode: "relay_pending",
				detail: data.message ?? "pending_activation"
			});
		}
	} catch (err) {
		if (err && typeof err === "object" && "status" in err) throw err;
		// Network restricted or offline
	}

	if (isFormPost) throw redirect(303, buildFormRedirect("fallback", request, formLang));
	return json({ ok: true, mode: "relay_pending" });
};
