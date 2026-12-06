<script lang="ts">
	import { onMount, onDestroy } from "svelte";
	import { activeSection, returnToStackTarget } from "$lib/stores";
	import { useI18n } from "$lib/i18n";
	import Hero from "../components/sections/Hero.svelte";
	import Work from "../components/sections/Work.svelte";
	import About from "../components/sections/About.svelte";
	import Stack from "../components/sections/Stack.svelte";
	import Contact from "../components/sections/Contact.svelte";
	import type { PageData } from "./$types";

	export let data: PageData;

	const { copy, locale } = useI18n();

	const sectionIds = ["home", "work", "about", "stack", "contact"];
	let observer: IntersectionObserver | undefined;

	function updateFromScroll() {
		if (typeof window === "undefined") return;
		const nearBottom =
			window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80;
		if (nearBottom) {
			activeSection.set("contact");
			return;
		}
		if (window.scrollY < 160) {
			activeSection.set("home");
		}
	}

	function handleWindowKeydown(event: KeyboardEvent) {
		if (event.key === "Escape" && $returnToStackTarget) {
			returnToStackTarget.set(null);
		}
	}

	onMount(() => {
		const sections = sectionIds
			.map((id) => document.getElementById(id))
			.filter((el): el is HTMLElement => Boolean(el));

		observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						activeSection.set(entry.target.id);
					}
				}
			},
			{ rootMargin: "-25% 0px -55% 0px", threshold: 0 }
		);

		sections.forEach((section) => observer?.observe(section));
		window.addEventListener("scroll", updateFromScroll, { passive: true });
		updateFromScroll();

		return () => {
			window.removeEventListener("scroll", updateFromScroll);
		};
	});

	onDestroy(() => observer?.disconnect());
</script>

<svelte:window on:keydown={handleWindowKeydown} />

<svelte:head>
	<title>{$copy.meta.title}</title>
	<meta name="description" content={$copy.meta.description} />

	<meta property="og:type" content="website" />
	<meta property="og:locale" content={$locale === "en" ? "en_US" : "pt_BR"} />
	<meta
		property="og:url"
		content={$locale === "en"
			? "https://guilhermepachecodev.netlify.app/?lang=en"
			: "https://guilhermepachecodev.netlify.app"}
	/>
	<meta property="og:title" content={$copy.meta.title} />
	<meta property="og:description" content={$copy.meta.description} />
	<meta property="og:image" content="https://guilhermepachecodev.netlify.app/preview-banner.png" />
</svelte:head>

<div id="home" tabindex="-1" class="scroll-mt-20 focus:outline-none">
	<Hero />
</div>

<div id="work" tabindex="-1" class="relative scroll-mt-20 border-t border-border focus:outline-none">
	<div
		aria-hidden="true"
		class="pointer-events-none absolute -top-px left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 bg-canvas"
	>
		<span class="h-px w-6 bg-electric"></span>
		<span class="h-1.5 w-1.5 rotate-45 bg-spark"></span>
		<span class="h-px w-6 bg-electric"></span>
	</div>
	<Work />
</div>

<div id="about" tabindex="-1" class="relative scroll-mt-20 border-t border-border focus:outline-none">
	<div
		aria-hidden="true"
		class="pointer-events-none absolute -top-px left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 bg-canvas"
	>
		<span class="h-px w-6 bg-spark"></span>
		<span class="h-1.5 w-1.5 rotate-45 bg-electric"></span>
		<span class="h-px w-6 bg-spark"></span>
	</div>
	<About />
</div>

<div id="stack" tabindex="-1" class="relative scroll-mt-20 border-t border-border focus:outline-none">
	<div
		aria-hidden="true"
		class="pointer-events-none absolute -top-px left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 bg-canvas"
	>
		<span class="h-px w-6 bg-electric"></span>
		<span class="h-1.5 w-1.5 rotate-45 bg-spark"></span>
		<span class="h-px w-6 bg-electric"></span>
	</div>
	<Stack />
</div>

<div id="contact" tabindex="-1" class="relative scroll-mt-20 border-t border-border focus:outline-none">
	<div
		aria-hidden="true"
		class="pointer-events-none absolute -top-px left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 bg-canvas"
	>
		<span class="h-px w-6 bg-spark"></span>
		<span class="h-1.5 w-1.5 rotate-45 bg-electric"></span>
		<span class="h-px w-6 bg-spark"></span>
	</div>
	<Contact initialContactStatus={data?.contactStatus ?? null} />
</div>
