/** Joins the class names that are set: `cx('a', on && 'b')`. */
export const cx = (...classes: (string | false | null | undefined)[]) =>
	classes.filter(Boolean).join(' ')

/** The colours of the text in a terminal. */
export type TermTone = 'ink' | 'muted' | 'green' | 'yellow' | 'red' | 'blue'
export const term = (tone: TermTone) => `terminal__text--${tone}`
