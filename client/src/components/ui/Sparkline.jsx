import React from "react";

export default function Sparkline({ values = [], width = 160, height = 40, color = "#22c55e" }) {
	if (!values.length) return null;
	const min = Math.min(...values), max = Math.max(...values);
	const norm = (v) => (1 - (v - min) / Math.max(1, max - min)) * (height - 2) + 1;
	const step = values.length > 1 ? (width - 2) / (values.length - 1) : width - 2;
	const d = values
		.map((v, i) => `${i === 0 ? "M" : "L"} ${1 + i * step} ${norm(v)}`)
		.join(" ");
	return (
		<svg width={width} height={height} className="opacity-80">
			<path d={d} fill="none" stroke={color} strokeWidth="2" />
		</svg>
	);
}




