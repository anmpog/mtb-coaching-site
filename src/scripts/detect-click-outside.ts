/**
 * Returns a boolean indicating whether or not an event target is a descendant
 * of the given element
 *
 * @param  elem - HTML element we want to detect clicks outside of
 * @param  event - standard browser mouse event
 * @returns {boolean} boolean that indicates whether event target is descendant
 * of the elem param
 */

export default function detectClickOutside(
  event: MouseEvent,
  elem: HTMLElement,
): boolean {
  const target = event.target as Node
  return elem.contains(target)
}
