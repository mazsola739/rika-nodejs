/**
 * The page is built with plain DOM calls. `h()` makes an element with its attributes, event
 * listeners and children in one call: `h('button', { class: 'button', onclick: go }, 'Go')`.
 */

export type Child = Node | string | number | false | null | undefined | Child[]

type Props = Record<string, unknown>

/** Flattens the children and turns text into text nodes; false, null and undefined are skipped. */
export const nodes = (...children: Child[]): Node[] =>
	children.flat(Infinity as 1).flatMap((child) => {
		if (child === false || child === null || child === undefined) return []
		return [child instanceof Node ? child : document.createTextNode(String(child))]
	})

export const h = <K extends keyof HTMLElementTagNameMap>(
	tag: K,
	props: Props | null = null,
	...children: Child[]
): HTMLElementTagNameMap[K] => {
	const element = document.createElement(tag)
	for (const [key, value] of Object.entries(props ?? {})) {
		if (value === undefined || value === null || value === false) continue
		if (key === 'class') element.className = String(value)
		else if (key.startsWith('on') && typeof value === 'function') {
			element.addEventListener(key.slice(2), value as EventListener)
		} else if (key.startsWith('aria-') || key.startsWith('data-') || key === 'role') {
			element.setAttribute(key, String(value))
		} else if (key in element) {
			;(element as unknown as Record<string, unknown>)[key] = value
		} else element.setAttribute(key, value === true ? '' : String(value))
	}
	element.append(...nodes(...children))
	return element
}

/** Puts new children in place of the old ones. */
export const replace = (element: Element, ...children: Child[]) =>
	element.replaceChildren(...nodes(...children))

/** Sets or removes an attribute: `toggleAttribute(tab, 'aria-current', 'page' or null)`. */
export const setAttribute = (element: Element, name: string, value: string | null) => {
	if (value === null) element.removeAttribute(name)
	else element.setAttribute(name, value)
}
