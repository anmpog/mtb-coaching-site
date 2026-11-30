/**
 * Returns a NodeList of focusable elements
 * that exist within the passed parent HTMLElement
 *
 * @param parent - HTML element containing the elements we want reference to
 * @returns - a NodeList of the focusable elements contained in `parent`
 */
export default function getFocusableElements(
  parent: HTMLElement,
): NodeListOf<HTMLElement> | [] {
  if (!parent) {
    console.warn('You need to pass a parent HTMLElement')
    return []
  }

  // This is not an axhaustive list of elements that could be contained in
  // parent
  return parent.querySelectorAll(
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]):not([disabled]), details:not([disabled]), summary:not(:disabled)',
  )
}
