<script lang="ts">
	import { onMount, onDestroy } from "svelte";

	export let ariaLabel = "Interactive white 3D Rubik's cube";

	let containerEl: HTMLButtonElement | undefined;
	let canvasEl: HTMLCanvasElement | undefined;
	let reducedMotion = false;
	let hydrated = false;

	type Vec3 = [number, number, number];
	type Axis = 0 | 1 | 2;

	interface Cubelet {
		/** Current integer grid coordinates in {-1, 0, 1} */
		pos: Vec3;
		/** Orientation matrix (3x3 row-major) */
		rot: number[];
		/** Which faces on the cubelet are exterior (painted glossy white) vs interior (dark obsidian) */
		exterior: [boolean, boolean, boolean, boolean, boolean, boolean];
	}

	interface ActiveTwist {
		axis: Axis;
		layer: -1 | 0 | 1;
		dir: 1 | -1;
		startTime: number;
		duration: number;
	}

	// 6 local faces: +X, -X, +Y, -Y, +Z, -Z
	const FACE_NORMALS: Vec3[] = [
		[1, 0, 0],
		[-1, 0, 0],
		[0, 1, 0],
		[0, -1, 0],
		[0, 0, 1],
		[0, 0, -1]
	];

	// Quad vertices per face (CCW when viewed from outside)
	const HALF = 0.455;
	const FACE_VERTS: Vec3[][] = [
		// +X
		[
			[HALF, -HALF, HALF],
			[HALF, -HALF, -HALF],
			[HALF, HALF, -HALF],
			[HALF, HALF, HALF]
		],
		// -X
		[
			[-HALF, -HALF, -HALF],
			[-HALF, -HALF, HALF],
			[-HALF, HALF, HALF],
			[-HALF, HALF, -HALF]
		],
		// +Y (down in screen Y, up in world — we keep Y up and flip on projection)
		[
			[-HALF, HALF, HALF],
			[HALF, HALF, HALF],
			[HALF, HALF, -HALF],
			[-HALF, HALF, -HALF]
		],
		// -Y
		[
			[-HALF, -HALF, -HALF],
			[HALF, -HALF, -HALF],
			[HALF, -HALF, HALF],
			[-HALF, -HALF, HALF]
		],
		// +Z
		[
			[-HALF, -HALF, HALF],
			[HALF, -HALF, HALF],
			[HALF, HALF, HALF],
			[-HALF, HALF, HALF]
		],
		// -Z
		[
			[HALF, -HALF, -HALF],
			[-HALF, -HALF, -HALF],
			[-HALF, HALF, -HALF],
			[HALF, HALF, -HALF]
		]
	];

	function matIdentity(): number[] {
		return [1, 0, 0, 0, 1, 0, 0, 0, 1];
	}

	function matRotX(a: number): number[] {
		const c = Math.cos(a);
		const s = Math.sin(a);
		return [1, 0, 0, 0, c, -s, 0, s, c];
	}

	function matRotY(a: number): number[] {
		const c = Math.cos(a);
		const s = Math.sin(a);
		return [c, 0, s, 0, 1, 0, -s, 0, c];
	}

	function matRotZ(a: number): number[] {
		const c = Math.cos(a);
		const s = Math.sin(a);
		return [c, -s, 0, s, c, 0, 0, 0, 1];
	}

	function matAxisRot(axis: Axis, angle: number): number[] {
		if (axis === 0) return matRotX(angle);
		if (axis === 1) return matRotY(angle);
		return matRotZ(angle);
	}

	function matMul(a: number[], b: number[]): number[] {
		return [
			a[0] * b[0] + a[1] * b[3] + a[2] * b[6],
			a[0] * b[1] + a[1] * b[4] + a[2] * b[7],
			a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
			a[3] * b[0] + a[4] * b[3] + a[5] * b[6],
			a[3] * b[1] + a[4] * b[4] + a[5] * b[7],
			a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
			a[6] * b[0] + a[7] * b[3] + a[8] * b[6],
			a[6] * b[1] + a[7] * b[4] + a[8] * b[7],
			a[6] * b[2] + a[7] * b[5] + a[8] * b[8]
		];
	}

	function matVec(m: number[], v: Vec3): Vec3 {
		return [
			m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
			m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
			m[6] * v[0] + m[7] * v[1] + m[8] * v[2]
		];
	}

	function normalize(v: Vec3): Vec3 {
		const l = Math.hypot(v[0], v[1], v[2]) || 1;
		return [v[0] / l, v[1] / l, v[2] / l];
	}

	function dot(a: Vec3, b: Vec3): number {
		return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
	}

	function clamp(n: number, min: number, max: number): number {
		return Math.max(min, Math.min(max, n));
	}

	function easeOutExpo(t: number): number {
		return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
	}

	function createCubelets(): Cubelet[] {
		const list: Cubelet[] = [];
		for (let x = -1; x <= 1; x++) {
			for (let y = -1; y <= 1; y++) {
				for (let z = -1; z <= 1; z++) {
					list.push({
						pos: [x, y, z],
						rot: matIdentity(),
						exterior: [x === 1, x === -1, y === 1, y === -1, z === 1, z === -1]
					});
				}
			}
		}
		return list;
	}

	// Studio lights (world space, camera looking from +Z toward origin)
	const KEY_LIGHT = normalize([-0.55, 0.78, 0.65]);
	const FILL_LIGHT = normalize([0.72, -0.25, 0.52]);
	const COOL_ELECTRIC_RIM = normalize([-0.78, 0.42, 0.22]);
	const CYBER_YELLOW_RIM = normalize([0.78, -0.58, 0.25]);
	const CAM_Z = 9.4;

	let cubelets = createCubelets();
	let activeTwist: ActiveTwist | null = null;
	let lastAxis: Axis = 1;
	let nextTwistAt = 0;

	// Pointer tilt (smoothly damped)
	let targetTiltX = 0;
	let targetTiltY = 0;
	let currentTiltX = 0;
	let currentTiltY = 0;

	let rafId = 0;
	let isVisible = true;
	let isDocumentVisible = true;
	let lastFrameTime = 0;
	let elapsedSec = 0;
	let resizeObserver: ResizeObserver | undefined;
	let intersectionObserver: IntersectionObserver | undefined;

	function triggerTwist(now: number, force = false) {
		if (activeTwist && !force) return;
		if (activeTwist && force) {
			commitTwist(activeTwist);
			activeTwist = null;
		}
		const axes: Axis[] = ([0, 1, 2] as Axis[]).filter((a) => a !== lastAxis);
		const axis = axes[Math.floor(Math.random() * axes.length)];
		const layers: (-1 | 0 | 1)[] = [-1, 1, -1, 1, 0];
		const layer = layers[Math.floor(Math.random() * layers.length)];
		const dir: 1 | -1 = Math.random() > 0.5 ? 1 : -1;
		lastAxis = axis;
		activeTwist = {
			axis,
			layer,
			dir,
			startTime: now,
			duration: 760
		};
		nextTwistAt = now + 2650;
	}

	function commitTwist(twist: ActiveTwist) {
		const m = matAxisRot(twist.axis, (Math.PI / 2) * twist.dir);
		for (const c of cubelets) {
			if (Math.round(c.pos[twist.axis]) === twist.layer) {
				const rotated = matVec(m, c.pos);
				c.pos = [Math.round(rotated[0]), Math.round(rotated[1]), Math.round(rotated[2])];
				c.rot = matMul(m, c.rot);
				// Re-orthogonalize integer rotation matrix to prevent drift
				c.rot = c.rot.map((v) => Math.round(v));
			}
		}
	}

	function drawRoundedQuad(
		ctx: CanvasRenderingContext2D,
		pts: [number, number][],
		insetRatio: number,
		cornerRatio: number
	) {
		const cx = (pts[0][0] + pts[1][0] + pts[2][0] + pts[3][0]) * 0.25;
		const cy = (pts[0][1] + pts[1][1] + pts[2][1] + pts[3][1]) * 0.25;

		const q: [number, number][] = pts.map(([x, y]) => [
			x + (cx - x) * insetRatio,
			y + (cy - y) * insetRatio
		]);

		ctx.beginPath();
		for (let i = 0; i < 4; i++) {
			const prev = q[(i + 3) % 4];
			const curr = q[i];
			const next = q[(i + 1) % 4];

			const pInX = curr[0] + (prev[0] - curr[0]) * cornerRatio;
			const pInY = curr[1] + (prev[1] - curr[1]) * cornerRatio;
			const pOutX = curr[0] + (next[0] - curr[0]) * cornerRatio;
			const pOutY = curr[1] + (next[1] - curr[1]) * cornerRatio;

			if (i === 0) {
				ctx.moveTo(pInX, pInY);
			} else {
				ctx.lineTo(pInX, pInY);
			}
			ctx.quadraticCurveTo(curr[0], curr[1], pOutX, pOutY);
		}
		ctx.closePath();
	}

	function renderFrame(now: number) {
		if (!canvasEl || reducedMotion) return;
		const ctx = canvasEl.getContext("2d");
		if (!ctx) return;

		if (!lastFrameTime) {
			lastFrameTime = now;
			nextTwistAt = now + 1150;
		}
		const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
		lastFrameTime = now;
		elapsedSec += dt;

		// Smooth pointer damping
		currentTiltX += (targetTiltX - currentTiltX) * Math.min(1, dt * 7);
		currentTiltY += (targetTiltY - currentTiltY) * Math.min(1, dt * 7);

		// Handle slice twist progression
		let twistMatrix: number[] | null = null;
		if (activeTwist) {
			const t = clamp((now - activeTwist.startTime) / activeTwist.duration, 0, 1);
			const eased = easeOutExpo(t);
			twistMatrix = matAxisRot(activeTwist.axis, (Math.PI / 2) * activeTwist.dir * eased);
			if (t >= 1) {
				commitTwist(activeTwist);
				activeTwist = null;
				twistMatrix = null;
			}
		} else if (now >= nextTwistAt) {
			triggerTwist(now);
		}

		const width = canvasEl.width;
		const height = canvasEl.height;
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		const cssW = width / dpr;
		const cssH = height / dpr;

		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, cssW, cssH);

		// Base sculptural isometric angle + gentle continuous drift + pointer tilt
		const baseRotY = 0.64 + elapsedSec * 0.24 + currentTiltY;
		const baseRotX = 0.5 + Math.sin(elapsedSec * 0.42) * 0.07 + currentTiltX;
		const baseRotZ = Math.sin(elapsedSec * 0.28) * 0.04;

		const worldMat = matMul(matRotZ(baseRotZ), matMul(matRotX(baseRotX), matRotY(baseRotY)));
		const floatY = Math.sin(elapsedSec * 1.15) * 3.2;

		// Compensate perspective pitch foreshortening (~3.5% downward shift) so visual midpoint lands on exact (50%, 50%)
		const centerX = cssW * 0.5;
		const centerY = cssH * 0.465 + floatY;
		const scale = Math.min(cssW, cssH) * 0.51;

		// Soft studio cast shadow beneath the floating cube
		const shadowRadiusX = Math.min(cssW, cssH) * (0.28 - floatY * 0.002);
		const shadowRadiusY = shadowRadiusX * 0.26;
		const shadowY = cssH * 0.865;
		const shadowGrad = ctx.createRadialGradient(
			centerX,
			shadowY,
			shadowRadiusX * 0.08,
			centerX,
			shadowY,
			shadowRadiusX
		);
		shadowGrad.addColorStop(0, "rgba(0, 0, 0, 0.7)");
		shadowGrad.addColorStop(0.55, "rgba(0, 0, 0, 0.26)");
		shadowGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
		ctx.save();
		ctx.translate(centerX, shadowY);
		ctx.scale(1, shadowRadiusY / shadowRadiusX);
		ctx.beginPath();
		ctx.arc(0, 0, shadowRadiusX, 0, Math.PI * 2);
		ctx.fillStyle = shadowGrad;
		ctx.fill();
		ctx.restore();

		// Sort cubelets back-to-front by camera distance
		const prepared = cubelets.map((c) => {
			const isTwisting =
				activeTwist !== null &&
				twistMatrix !== null &&
				Math.round(c.pos[activeTwist.axis]) === activeTwist.layer;

			const localPos = isTwisting && twistMatrix ? matVec(twistMatrix, c.pos) : c.pos;
			const localRot = isTwisting && twistMatrix ? matMul(twistMatrix, c.rot) : c.rot;

			const worldCenter = matVec(worldMat, localPos);
			const totalRot = matMul(worldMat, localRot);

			const dx = worldCenter[0];
			const dy = worldCenter[1];
			const dz = worldCenter[2] - CAM_Z;
			const distSq = dx * dx + dy * dy + dz * dz;

			return { c, worldCenter, totalRot, distSq };
		});

		prepared.sort((a, b) => b.distSq - a.distSq);

		// Render each cubelet's front-facing faces
		for (const item of prepared) {
			const { c, worldCenter, totalRot } = item;

			for (let f = 0; f < 6; f++) {
				const worldNormal = matVec(totalRot, FACE_NORMALS[f]);
				const faceWorldCenter: Vec3 = [
					worldCenter[0] + worldNormal[0] * HALF,
					worldCenter[1] + worldNormal[1] * HALF,
					worldCenter[2] + worldNormal[2] * HALF
				];

				const viewVec = normalize([
					-faceWorldCenter[0],
					-faceWorldCenter[1],
					CAM_Z - faceWorldCenter[2]
				]);
				const ndotv = dot(worldNormal, viewVec);
				if (ndotv <= 0.01) continue;

				const verts = FACE_VERTS[f];
				const projected: [number, number][] = [];
				for (let k = 0; k < 4; k++) {
					const rv = matVec(totalRot, verts[k]);
					const wx = worldCenter[0] + rv[0];
					const wy = worldCenter[1] + rv[1];
					const wz = worldCenter[2] + rv[2];
					const persp = CAM_Z / (CAM_Z - wz);
					projected.push([centerX + wx * scale * 0.245 * persp, centerY - wy * scale * 0.245 * persp]);
				}

				const isExterior = c.exterior[f];

				if (!isExterior) {
					// Matte dark mechanical interior exposed during slice twists
					drawRoundedQuad(ctx, projected, 0.01, 0.06);
					ctx.fillStyle = "#0f1114";
					ctx.fill();
					continue;
				}

				// White glossy ceramic shading with dark studio shadow reflections
				const keyDiff = clamp(dot(worldNormal, KEY_LIGHT), 0, 1);
				const fillDiff = clamp(dot(worldNormal, FILL_LIGHT), 0, 1);
				const fresnel = Math.pow(1 - clamp(ndotv, 0, 1), 2.2);

				// Reflection vector R = 2*(N·V)*N - V
				const rx = 2 * ndotv * worldNormal[0] - viewVec[0];
				const ry = 2 * ndotv * worldNormal[1] - viewVec[1];
				const rz = 2 * ndotv * worldNormal[2] - viewVec[2];

				// Sharp studio "negative fill" black reflection band across the horizon of glossy white faces
				const horizonBand = Math.exp(-Math.pow((ry + 0.08 + rx * 0.24) * 3.1, 2));
				// Secondary specular studio softbox highlight
				const specBand = Math.pow(clamp(dot(normalize([rx, ry, rz]), KEY_LIGHT), 0, 1), 6);

				// Base alabaster luminance modulated by key light & soft dark shadow gradient
				const baseLum = clamp(0.46 + keyDiff * 0.46 + fillDiff * 0.14 - (1 - ndotv) * 0.12, 0.18, 0.99);

				// Gradient endpoints across the quad (bright top-left to darker reflected lower-right)
				const lightLum = clamp(baseLum + 0.09 + specBand * 0.18, 0.24, 1);
				const midDarkLum = clamp(baseLum - horizonBand * 0.44, 0.09, 0.96);
				const edgeDarkLum = clamp(baseLum - 0.16 - horizonBand * 0.24 + fresnel * 0.14, 0.08, 0.92);

				const toGray = (l: number, cool = 0) => {
					const r = Math.round(clamp(l * 252 - cool * 4, 14, 255));
					const g = Math.round(clamp(l * 253 - cool * 2, 16, 255));
					const b = Math.round(clamp(l * 255 + cool * 3, 20, 255));
					return `rgb(${r}, ${g}, ${b})`;
				};

				// Subtle dark anthracite backing recess for tight crisp seams
				drawRoundedQuad(ctx, projected, 0.0, 0.09);
				ctx.fillStyle = "#0b0d10";
				ctx.fill();

				// Main glossy white beveled ceramic tile
				drawRoundedQuad(ctx, projected, 0.035, 0.15);

				const grad = ctx.createLinearGradient(
					projected[3][0],
					projected[3][1],
					projected[1][0],
					projected[1][1]
				);
				grad.addColorStop(0, toGray(lightLum, 0.4));
				grad.addColorStop(0.48, toGray(midDarkLum, 1.2));
				grad.addColorStop(0.76, toGray(clamp(midDarkLum + 0.12, 0.12, 0.97), 0.7));
				grad.addColorStop(1, toGray(edgeDarkLum, 1.0));

				ctx.fillStyle = grad;
				ctx.fill();

				// Subtle soft electric-blue (#5AB2FF) studio bounce on upper-left grazing bevels
				const electricRim = Math.pow(clamp(dot(worldNormal, COOL_ELECTRIC_RIM), 0, 1), 2.8) * fresnel;
				if (electricRim > 0.04) {
					ctx.fillStyle = `rgba(90, 178, 255, ${(electricRim * 0.22).toFixed(3)})`;
					ctx.fill();
				}

				// Subtle cyberpunk-yellow (#FCEB00) rim glint on lower-right grazing bevels
				const yellowRim = Math.pow(clamp(dot(worldNormal, CYBER_YELLOW_RIM), 0, 1), 3) * fresnel;
				if (yellowRim > 0.04) {
					ctx.fillStyle = `rgba(252, 235, 0, ${(yellowRim * 0.18).toFixed(3)})`;
					ctx.fill();
				}

				// Precision bevel highlight stroke
				const strokeAlpha = clamp(0.18 + keyDiff * 0.55 + specBand * 0.25, 0.16, 0.86);
				ctx.strokeStyle = `rgba(255, 255, 255, ${strokeAlpha.toFixed(3)})`;
				ctx.lineWidth = 1;
				ctx.stroke();
			}
		}
	}

	function loop(now: number) {
		if (!isVisible || !isDocumentVisible || reducedMotion) {
			rafId = 0;
			return;
		}
		renderFrame(now);
		rafId = requestAnimationFrame(loop);
	}

	function startLoop() {
		if (rafId || reducedMotion || !isVisible || !isDocumentVisible) return;
		lastFrameTime = 0;
		rafId = requestAnimationFrame(loop);
	}

	function stopLoop() {
		if (rafId) {
			cancelAnimationFrame(rafId);
			rafId = 0;
		}
	}

	function syncCanvasSize() {
		if (!canvasEl || !containerEl) return;
		const rect = containerEl.getBoundingClientRect();
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		const size = Math.max(240, Math.round(Math.min(rect.width, rect.height)));
		if (canvasEl.width !== Math.round(size * dpr) || canvasEl.height !== Math.round(size * dpr)) {
			canvasEl.width = Math.round(size * dpr);
			canvasEl.height = Math.round(size * dpr);
		}
	}

	function handlePointerMove(e: PointerEvent) {
		if (!containerEl || reducedMotion) return;
		const rect = containerEl.getBoundingClientRect();
		const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
		const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
		targetTiltY = clamp(nx * 0.34, -0.34, 0.34);
		targetTiltX = clamp(-ny * 0.28, -0.28, 0.28);
	}

	function handlePointerLeave() {
		targetTiltX = 0;
		targetTiltY = 0;
	}

	function handleInteract() {
		if (reducedMotion) return;
		triggerTwist(performance.now(), true);
	}

	onMount(() => {
		const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
		reducedMotion = mq.matches;
		hydrated = true;

		const onMotionChange = (e: MediaQueryListEvent) => {
			reducedMotion = e.matches;
			if (reducedMotion) {
				stopLoop();
			} else {
				syncCanvasSize();
				startLoop();
			}
		};
		mq.addEventListener("change", onMotionChange);

		const onVisibility = () => {
			isDocumentVisible = !document.hidden;
			if (isDocumentVisible) startLoop();
			else stopLoop();
		};
		document.addEventListener("visibilitychange", onVisibility);

		if (containerEl) {
			resizeObserver = new ResizeObserver(() => {
				syncCanvasSize();
				if (!reducedMotion && isVisible && isDocumentVisible) {
					renderFrame(performance.now());
				}
			});
			resizeObserver.observe(containerEl);

			intersectionObserver = new IntersectionObserver(
				(entries) => {
					isVisible = entries[0]?.isIntersecting ?? true;
					if (isVisible) startLoop();
					else stopLoop();
				},
				{ threshold: 0.05 }
			);
			intersectionObserver.observe(containerEl);
		}

		syncCanvasSize();
		if (!reducedMotion) {
			startLoop();
		}

		return () => {
			stopLoop();
			mq.removeEventListener("change", onMotionChange);
			document.removeEventListener("visibilitychange", onVisibility);
			resizeObserver?.disconnect();
			intersectionObserver?.disconnect();
		};
	});

	onDestroy(() => {
		stopLoop();
	});
</script>

<button
	bind:this={containerEl}
	type="button"
	on:pointermove={handlePointerMove}
	on:pointerleave={handlePointerLeave}
	on:click={handleInteract}
	aria-label={ariaLabel}
	class="cube-stage hud-corners relative w-full max-w-[360px] sm:max-w-[400px] lg:max-w-[430px] aspect-square mx-auto block overflow-hidden rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spark cursor-pointer select-none bg-transparent border-0 p-0"
>
	<!-- Precision optical calibration ring & axis micro-ticks concentrically centered at (180, 180) -->
	<svg
		viewBox="0 0 360 360"
		fill="none"
		aria-hidden="true"
		class="pointer-events-none relative block w-full h-full"
	>
		<circle
			cx="180"
			cy="180"
			r="146"
			stroke="#353941"
			stroke-width="1"
			stroke-dasharray="3 7"
			stroke-opacity="0.72"
		/>
		<circle
			cx="180"
			cy="180"
			r="134"
			stroke="#5ab2ff"
			stroke-width="1"
			stroke-opacity="0.2"
			stroke-dasharray="48 160"
			stroke-dashoffset="18"
		/>
		<line x1="180" y1="22" x2="180" y2="34" stroke="#5ab2ff" stroke-opacity="0.6" stroke-width="1.5" />
		<line x1="180" y1="326" x2="180" y2="338" stroke="#fceb00" stroke-opacity="0.6" stroke-width="1.5" />
		<line x1="22" y1="180" x2="34" y2="180" stroke="#4d535e" stroke-width="1.5" />
		<line x1="326" y1="180" x2="338" y2="180" stroke="#4d535e" stroke-width="1.5" />
	</svg>

	<!-- Crisp SSR & prefers-reduced-motion sculptural white Rubik's cube concentrically centered at (180, 180) -->
	<svg
		viewBox="0 0 360 360"
		fill="none"
		aria-hidden="true"
		class="pointer-events-none absolute inset-0 w-full h-full block transition-opacity duration-300 {hydrated && !reducedMotion
			? 'opacity-0'
			: 'opacity-100'}"
	>
		<defs>
			<radialGradient id="cube-ground-shadow" cx="50%" cy="50%" r="50%">
				<stop offset="0%" stop-color="#000000" stop-opacity="0.72" />
				<stop offset="55%" stop-color="#000000" stop-opacity="0.28" />
				<stop offset="100%" stop-color="#000000" stop-opacity="0" />
			</radialGradient>

			<linearGradient id="tile-top-bright" x1="0%" y1="0%" x2="100%" y2="100%">
				<stop offset="0%" stop-color="#ffffff" />
				<stop offset="52%" stop-color="#e4e9f0" />
				<stop offset="78%" stop-color="#cfd6e0" />
				<stop offset="100%" stop-color="#f1f3f6" />
			</linearGradient>

			<linearGradient id="tile-left-reflect" x1="0%" y1="0%" x2="100%" y2="100%">
				<stop offset="0%" stop-color="#f1f3f6" />
				<stop offset="44%" stop-color="#1f2124" />
				<stop offset="70%" stop-color="#5ab2ff" stop-opacity="0.45" />
				<stop offset="100%" stop-color="#cfd6e0" />
			</linearGradient>

			<linearGradient id="tile-right-shadow" x1="0%" y1="0%" x2="100%" y2="100%">
				<stop offset="0%" stop-color="#cfd6e0" />
				<stop offset="45%" stop-color="#1f2124" />
				<stop offset="76%" stop-color="#4d535e" />
				<stop offset="100%" stop-color="#fceb00" stop-opacity="0.35" />
			</linearGradient>
		</defs>

		<!-- Ground shadow -->
		<ellipse cx="180" cy="312" rx="96" ry="20" fill="url(#cube-ground-shadow)" />

		<!-- Centered & proportioned inside the r=134/146 optical calibration rings -->
		<g transform="translate(180 180) scale(0.91) translate(-180 -174)">
			<!-- Dark obsidian mechanical chassis -->
			<polygon points="180,46 292,110 292,238 180,302 68,238 68,110" fill="#0f1114" />

			<!-- Top face 3x3 glossy alabaster tiles -->
			<g stroke="#ffffff" stroke-opacity="0.7" stroke-width="1" stroke-linejoin="round">
				<polygon points="180,53 213,72 180,91 147,72" fill="url(#tile-top-bright)" />
				<polygon points="217,74 250,93 217,112 184,93" fill="url(#tile-top-bright)" />
				<polygon points="254,95 286,113 254,132 221,113" fill="url(#tile-top-bright)" />

				<polygon points="143,74 176,93 143,112 110,93" fill="url(#tile-top-bright)" />
				<polygon points="180,95 213,114 180,133 147,114" fill="url(#tile-top-bright)" />
				<polygon points="217,116 250,135 217,154 184,135" fill="url(#tile-top-bright)" />

				<polygon points="106,95 139,114 106,133 74,114" fill="url(#tile-top-bright)" />
				<polygon points="143,116 176,135 143,154 110,135" fill="url(#tile-top-bright)" />
				<polygon points="180,137 213,156 180,175 147,156" fill="url(#tile-top-bright)" />
			</g>

			<!-- Left face 3x3 white ceramic with dark horizon shadow reflection -->
			<g stroke="#ffffff" stroke-opacity="0.45" stroke-width="1" stroke-linejoin="round">
				<polygon points="73,120 105,139 105,176 73,157" fill="url(#tile-left-reflect)" />
				<polygon points="110,141 142,160 142,197 110,178" fill="url(#tile-left-reflect)" />
				<polygon points="147,162 177,180 177,217 147,199" fill="url(#tile-left-reflect)" />

				<polygon points="73,162 105,181 105,218 73,199" fill="url(#tile-left-reflect)" />
				<polygon points="110,183 142,202 142,239 110,220" fill="url(#tile-left-reflect)" />
				<polygon points="147,204 177,222 177,259 147,241" fill="url(#tile-left-reflect)" />

				<polygon points="73,204 105,223 105,256 73,237" fill="url(#tile-left-reflect)" />
				<polygon points="110,225 142,244 142,277 110,258" fill="url(#tile-left-reflect)" />
				<polygon points="147,246 177,264 177,296 147,278" fill="url(#tile-left-reflect)" />
			</g>

			<!-- Right face 3x3 deep black reflection sweep over white ceramic -->
			<g stroke="#ffffff" stroke-opacity="0.28" stroke-width="1" stroke-linejoin="round">
				<polygon points="183,180 213,162 213,199 183,217" fill="url(#tile-right-shadow)" />
				<polygon points="218,160 250,141 250,178 218,197" fill="url(#tile-right-shadow)" />
				<polygon points="255,139 287,120 287,157 255,176" fill="url(#tile-right-shadow)" />

				<polygon points="183,222 213,204 213,241 183,259" fill="url(#tile-right-shadow)" />
				<polygon points="218,202 250,183 250,220 218,239" fill="url(#tile-right-shadow)" />
				<polygon points="255,181 287,162 287,199 255,218" fill="url(#tile-right-shadow)" />

				<polygon points="183,264 213,246 213,278 183,296" fill="url(#tile-right-shadow)" />
				<polygon points="218,244 250,225 250,258 218,277" fill="url(#tile-right-shadow)" />
				<polygon points="255,223 287,204 287,237 255,256" fill="url(#tile-right-shadow)" />
			</g>
		</g>
	</svg>

	<!-- Interactive 60fps 3D White Rubik's Cube Canvas (hydrated & motion-safe) -->
	<canvas
		bind:this={canvasEl}
		aria-hidden="true"
		class="absolute inset-0 w-full h-full block transition-opacity duration-300 {hydrated && !reducedMotion
			? 'opacity-100'
			: 'opacity-0 pointer-events-none'}"
	></canvas>
</button>
