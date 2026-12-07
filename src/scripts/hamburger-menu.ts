// Source: Andy Bell
// https://piccalil.li/blog/build-a-fully-responsive-progressively-enhanced-burger-menu/
// Adapted for my specific use case.

import detectClickOutside from './detect-click-outside.js'
import getFocusableElements from './get-focusable-elements.js'

class BurgerMenu extends HTMLElement {
  #controller!: AbortController
  #initialMarkup: string | undefined
  #state = null

  constructor() {
    super()

    this.#state = new Proxy(
      {
        status: 'closed',
        enabled: false,
      },
      {
        set: (state, key, value) => {
          const oldValue = state[key]

          state[key] = value

          // Try/Catch?
          if (oldValue !== value) {
            this.synchronizeDOM()
          }

          return true
        },
      },
    )
  }

  get breakpoint() {
    return parseInt(this.getAttribute('data-breakpoint') || 9999, 10)
  }

  connectedCallback() {
    // js-enabled class is used for children to adapt enhanced presentation
    this.classList.add('js-enabled')

    // Create controller when element is attached to DOM
    this.#controller = new AbortController()

    if (this.#initialMarkup === undefined) {
      this.#initialMarkup = this.innerHTML
    }

    // Media query listener to work in concert with CSS media queries
    this.mediaQueryListener = window.matchMedia(
      `(max-width: ${this.breakpoint}px)`,
    )

    // Render markup
    this.render()

    const updateEnabledState = () => {
      // If viewport width does not fulfill media query and menu is open,
      // close menu
      if (this.#state.enabled === true && this.#state.status === 'open') {
        this.#state.status = 'closed'
        this.#state.enabled = this.mediaQueryListener.matches
      }
      this.#state.enabled = this.mediaQueryListener.matches
    }

    // setting initial enabled state based on media query constraints
    updateEnabledState()

    // Listen for media query changes that would disable menu
    this.mediaQueryListener.addEventListener('change', updateEnabledState, {
      signal: this.#controller.signal,
    })
  }

  disconnectedCallback() {
    this.#controller.abort()
    this.classList.remove('js-enabled')
    this.#state.status = 'closed'
  }

  render() {
    this.innerHTML = `
      <div class="burger-menu" data-element="burger-root">
        <button class="burger-menu__trigger" data-element="burger-menu-trigger" type="button" aria-label="Open menu">
          <span class="burger-menu__bar" aria-hidden="true"></span>
        </button>
        <div class="burger-menu__panel" data-element="burger-menu-panel">
          ${this.#initialMarkup} 
        </div>
      </div>
      <div class="burger-menu__backdrop"></div>
    `

    this.postRender()
  }

  toggleMenuStatus() {
    this.#state.status = this.#state.status === 'closed' ? 'open' : 'closed'
  }

  postRender() {
    // After markup is in DOM, get references to elements to operate the menu
    this.trigger = this.querySelector('[data-element="burger-menu-trigger"]')
    this.panel = this.querySelector('[data-element="burger-menu-panel"]')
    this.root = this.querySelector('[data-element="burger-root"]')
    this.focusableElements = getFocusableElements(this)

    if (this.trigger && this.panel) {
      // Invoke process state change after we are sure we have DOM elements to
      // synchronize with state.
      this.synchronizeDOM()

      this.trigger.addEventListener(
        'click',
        (event) => {
          event.preventDefault()
          this.toggleMenuStatus()
        },
        {
          signal: this.#controller.signal,
        },
      )

      document.addEventListener(
        'focusin',
        () => {
          if (
            !this.contains(document.activeElement) &&
            this.#state.status === 'open'
          ) {
            this.#state.status = 'closed'
          }
        },
        { signal: this.#controller.signal },
      )

      // // Click outside logic
      document.addEventListener(
        'click',
        (event) => {
          if (
            !detectClickOutside(event, this.root) &&
            this.#state.status === 'open'
          ) {
            this.#state.status = 'closed'
          }
        },
        {
          signal: this.#controller.signal,
        },
      )

      return
    }

    this.innerHTML = this.#initialMarkup
  }

  synchronizeDOM() {
    // Proxy setter, postRender fire this function, which synchronizes element
    // attributes with state of element.
    this.root.setAttribute('status', this.#state.status)
    this.root.setAttribute('enabled', this.#state.enabled ? 'true' : 'false')

    this.manageFocus()

    switch (this.#state.status) {
      case 'closed':
        this.trigger.setAttribute('aria-expanded', 'false')
        this.trigger.setAttribute('aria-label', 'Open menu')
        document.body.classList.remove('block-scroll')
        break
      case 'open':
        this.trigger.setAttribute('aria-expanded', 'true')
        this.trigger.setAttribute('aria-label', 'Close menu')
        document.body.classList.add('block-scroll')
        break
    }
  }

  manageFocus() {
    const focusableElements = [...this.focusableElements]
    // If NOT ENABLED, remove tabindex
    if (!this.#state.enabled) {
      this.focusableElements.forEach((element) =>
        element.removeAttribute('tabindex'),
      )
      return
    }

    // Switch cases open/closed
    switch (this.#state.status) {
      case 'open':
        focusableElements.forEach((element) =>
          element.removeAttribute('tabindex'),
        )
        break
      case 'closed':
        focusableElements
          .filter(
            (element) =>
              element.getAttribute('data-element') !== 'burger-menu-trigger',
          )
          .forEach((element) => element.setAttribute('tabindex', '-1'))
        break
    }
  }
}

if ('customElements' in window) {
  customElements.define('burger-menu', BurgerMenu)
}

export default BurgerMenu
