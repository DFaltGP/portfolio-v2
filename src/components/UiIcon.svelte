<script module lang="ts">
	export type { IconName } from "$lib/iconify-icons";
</script>

<script lang="ts">
	import Icon from "@iconify/svelte";
	import { ICONIFY_ICONS, type IconName } from "$lib/iconify-icons";

	export let name: IconName;
	export let size: number | string = 18;
	let className = "";
	export { className as class };
</script>

<Icon
	icon={ICONIFY_ICONS[name]}
	width={size}
	height={size}
	mode="svg"
	aria-hidden="true"
	focusable="false"
	class={`shrink-0 ${className}`}
/>
