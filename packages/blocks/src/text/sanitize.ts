import DOMPurify from 'dompurify';

/** Exactly what the text editor can produce; anything else is removed. */
const ALLOWED_TAGS = ['p', 'br', 'h2', 'h3', 'strong', 'em', 'u', 's', 'code', 'pre', 'blockquote', 'ul', 'ol', 'li', 'a', 'hr'];
const ALLOWED_ATTR = ['href', 'target', 'rel'];

let hasLinkHook = false;

function ensureLinkHook(): void {
	if (hasLinkHook) return;
	hasLinkHook = true;
	// Links always open in a new tab. Navigating the course frame would unload the course
	// and end the learner's LMS session.
	DOMPurify.addHook('afterSanitizeAttributes', (node) => {
		if (node.tagName === 'A') {
			node.setAttribute('target', '_blank');
			node.setAttribute('rel', 'noopener noreferrer');
		}
	});
}

/** Cleans author-written HTML before it is shown to learners. Returns '' where there is no DOM. */
export function sanitizeRichText(html: string): string {
	if (!DOMPurify.isSupported) return '';
	ensureLinkHook();
	return DOMPurify.sanitize(html, { ALLOWED_TAGS, ALLOWED_ATTR });
}
