/**
 * Fades an element up into place the first time it scrolls into view.
 * Content stays visible without JavaScript, and with reduced motion it simply appears.
 */
export function reveal(node: HTMLElement, delay = 0) {
	if (typeof IntersectionObserver === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

	node.style.opacity = '0';
	node.style.transform = 'translateY(28px)';
	node.style.transition = `opacity 800ms var(--ease-swift) ${delay}ms, transform 800ms var(--ease-swift) ${delay}ms`;

	const observer = new IntersectionObserver(
		([entry]) => {
			if (!entry?.isIntersecting) return;
			node.style.opacity = '1';
			node.style.transform = 'none';
			observer.disconnect();
		},
		{ rootMargin: '0px 0px -10% 0px' }
	);
	observer.observe(node);
	return { destroy: () => observer.disconnect() };
}
