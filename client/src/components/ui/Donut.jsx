import React from "react";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

export default function Donut({ high = 0, medium = 0, low = 0 }) {
	const data = {
		labels: ["High", "Medium", "Low"],
		datasets: [
			{
				data: [high, medium, low],
				backgroundColor: ["#ef4444", "#f59e0b", "#22c55e"],
				borderWidth: 0,
			},
		],
	};
	const options = { plugins: { legend: { labels: { color: "#e5e7eb" } } }, cutout: "65%" };
	return <Doughnut data={data} options={options} />;
}




