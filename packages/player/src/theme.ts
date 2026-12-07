import { HEX_COLOR_PATTERN, type FontFamily, type Theme } from '@syllaro/course-schema';

const FONT_STACKS: Readonly<Record<FontFamily, string>> = {
	sans: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
	serif: "'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, serif",
	rounded: "ui-rounded, 'SF Pro Rounded', 'Nunito', 'Varela Round', system-ui, sans-serif"
};

const FALLBACK_ACCENT = '#0f766e';

/** CSS custom properties every player component reads. */
export function themeStyle(theme: Theme): string {
	// Validated again here because this string is written straight into a style attribute.
	const accent = HEX_COLOR_PATTERN.test(theme.accentColor) ? theme.accentColor : FALLBACK_ACCENT;
	const font = FONT_STACKS[theme.fontFamily] ?? FONT_STACKS.sans;
	return [
		`--syllaro-accent: ${accent}`,
		`--syllaro-accent-soft: color-mix(in srgb, ${accent} 9%, white)`,
		`--syllaro-font: ${font}`,
		'--syllaro-text: #1c1917',
		'--syllaro-muted: #57534e',
		'--syllaro-border: #e7e5e4',
		'--syllaro-surface: #ffffff',
		'--syllaro-bg: #fafaf9',
		'--syllaro-radius: 14px'
	].join('; ');
}
