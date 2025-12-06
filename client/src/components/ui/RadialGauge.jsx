import React from "react";

export default function RadialGauge({ value = 0, size = 120, label = "Score" }) {
	const clamped = Math.max(0, Math.min(100, Math.round(value)));
	const angle = (clamped / 100) * 360;

	return (
		<div className="flex flex-col items-center gap-2">
			<div
				className="relative rounded-full"
				style={{
					width: size,
					height: size,
					background: `conic-gradient(#22c55e ${angle}deg, rgba(255,255,255,0.08) ${angle}deg)`,
					boxShadow: "0 0 0 1px rgba(255,255,255,0.08) inset",
				}}
			>
				<div className="absolute inset-2 rounded-full bg-neutral-950 grid place-items-center">
					<div className="text-2xl font-semibold text-white">{clamped}</div>
					<div className="text-[11px] text-zinc-400">{label}</div>
				</div>
			</div>
		</div>
	);
}




