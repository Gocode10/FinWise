import { useEffect, useRef, useState } from "react";

export default function useCountUp(target = 0, ms = 800) {
	const [n, setN] = useState(0);
	const start = useRef(typeof performance !== "undefined" ? performance.now() : Date.now());

	useEffect(() => {
		let raf;
		const begin = typeof performance !== "undefined" ? performance.now() : Date.now();
		start.current = begin;
		const tick = (t) => {
			const now = typeof performance !== "undefined" ? t : Date.now();
			const p = Math.min(1, (now - start.current) / ms);
			setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
			if (p < 1) raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	}, [target, ms]);

	return n;
}




