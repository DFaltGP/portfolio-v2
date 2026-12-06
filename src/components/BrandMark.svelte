<script lang="ts">
	export let size = 26;
	export let idPrefix = "brand";
	export let interactive = false;
</script>

<svg
	width={size}
	height={size}
	viewBox="0 0 32 32"
	fill="none"
	aria-hidden="true"
	class="shrink-0 {interactive
		? 'transition-transform duration-200 ease-[var(--ease-out-expo)] group-hover:scale-[1.06]'
		: ''}"
>
	<defs>
		<linearGradient id="{idPrefix}-rim" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
			<stop offset="0%" stop-color="#5ab2ff" />
			<stop offset="28%" stop-color="#707887" />
			<stop offset="74%" stop-color="#4d535e" />
			<stop offset="100%" stop-color="#353941" />
		</linearGradient>
		<linearGradient id="{idPrefix}-plate" x1="16" y1="2.2" x2="16" y2="29.8" gradientUnits="userSpaceOnUse">
			<stop offset="0%" stop-color="#26292e" />
			<stop offset="100%" stop-color="#13161a" />
		</linearGradient>
		<linearGradient id="{idPrefix}-g" x1="10.5" y1="8" x2="10.5" y2="24" gradientUnits="userSpaceOnUse">
			<stop offset="0%" stop-color="#f1f3f6" />
			<stop offset="100%" stop-color="#cfd6e0" />
		</linearGradient>
		<linearGradient id="{idPrefix}-p" x1="22" y1="8" x2="22" y2="24" gradientUnits="userSpaceOnUse">
			<stop offset="0%" stop-color="#85c7ff" />
			<stop offset="100%" stop-color="#5ab2ff" />
		</linearGradient>
	</defs>

	<!-- Outer chamfered metallic housing -->
	<path d="M6 1H26L31 6V26L26 31H6L1 26V6Z" fill="url(#{idPrefix}-rim)" />
	<path d="M6.7 2.2H25.3L29.8 6.7V25.3L25.3 29.8H6.7L2.2 25.3V6.7Z" fill="url(#{idPrefix}-plate)" />

	<!-- Brushed titanium G + Soft Electric Blue P architectural monogram -->
	<path d="M8 8H15V10.6H8.6V21.4H12.4V17.6H10.6V15H15V24H8L6 22V10Z" fill="url(#{idPrefix}-g)" />
	<path
		fill-rule="evenodd"
		clip-rule="evenodd"
		d="M18 8H24L26 10V15.6L24 17.6H20.6V24H18ZM20.6 10.6V15H23.4V10.6Z"
		fill="url(#{idPrefix}-p)"
	/>

	<!-- Cyberpunk Yellow kinetic diamond spark -->
	<path
		d="M23.9 19.8L26 21.9L23.9 24L21.8 21.9Z"
		fill="#fceb00"
		class={interactive ? "transition-opacity duration-200 group-hover:opacity-95" : ""}
	/>
</svg>
