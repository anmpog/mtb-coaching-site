/**
 * Determines whether a mouse event occurred outside of a given element
 *
 *
 * @param  event - standard MouseEvent
 * @param  elem - HTML element to detect clicks outside of
 * @returns `true` if eventTarget is outside the given element; `false` if the
 * eventTarget is a descendant of the given element
 *
 */

export default function detectClickOutside(
  event: MouseEvent,
  elem: HTMLElement,
): boolean {
  const target = event.target as Node
  return !elem.contains(target)
}
