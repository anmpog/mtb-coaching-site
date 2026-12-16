// Source: Andy Bell
// https://piccalil.li/blog/build-a-fully-responsive-progressively-enhanced-burger-menu/
// Adapted for my specific use case.

import detectClickOutside from './detect-click-outside.js'

interface MenuState {
  status: 'closed' | 'open'
  enabled: boolean
}

function getRequiredElement<T extends HTMLElement>(
  parent: ParentNode,
  selector: string,
): T {
  const element = parent.querySelector<T>(selector)

  if (!element) {
    throw new Error(`Required element not found: ${selector}`)
  }

  return element
}

class BurgerMenu extends HTMLElement {
  #controller!: AbortController
  #state: MenuState
  #mediaQueryListener!: MediaQueryList

  #initialMarkup: string | undefined
  #trigger!: HTMLButtonElement
  #root!: HTMLDivElement
  #panel!: HTMLDivElement

  constructor() {
    super()

    this.#state = new Proxy<MenuState>(
      {
        status: 'closed',
        enabled: false,
      },
      {
        // This function evaluates change to state[key] and invokes the
        // synchronizeDOM function if incoming state[key] is different than
        // existing value
        set: <K extends keyof MenuState>(
          state: MenuState,
          key: K,
          value: MenuState[K],
        ): boolean => {
          const oldValue = state[key]

          state[key] = value

          // Force menu state closed if menu becomes disabled
          if (key === 'enabled' && value === false) {
            state.status = 'closed'
          }

          // Try/Catch?
          if (oldValue !== value) {
            this.#synchronizeDOM()
          }

          return true
        },
      },
    )
  }

  get breakpoint(): number {
    const breakpointValue = this.getAttribute('data-breakpoint')

    if (breakpointValue === null) {
      return parseInt('9999', 10)
    } else {
      return parseInt(breakpointValue, 10)
    }
  }

  // **
  // Private Methods
  // **
  #updateEnabledState = () => {
    this.#state.enabled = this.#mediaQueryListener.matches
  }

  #render() {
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

    this.#postRender()
  }

  #postRender() {
    // After markup is in DOM, get references to elements to operate the menu
    this.#trigger = getRequiredElement<HTMLButtonElement>(
      this,
      '[data-element="burger-menu-trigger"]',
    )

    this.#panel = getRequiredElement<HTMLDivElement>(
      this,
      '[data-element="burger-menu-panel"]',
    )

    this.#root = getRequiredElement<HTMLDivElement>(
      this,
      '[data-element="burger-root"]',
    )

    // Invoke process state change after we are sure we have DOM elements to
    // synchronize with state.
    this.#synchronizeDOM()

    this.#trigger.addEventListener(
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

    document.addEventListener(
      'click',
      (event) => {
        if (
          detectClickOutside(event, this.#root) &&
          this.#state.status === 'open'
        ) {
          this.#state.status = 'closed'
        }
      },
      {
        signal: this.#controller.signal,
      },
    )

    document.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'Escape' && this.#state.status === 'open') {
          this.#state.status = 'closed'
          this.#trigger.focus()
        }
      },
      {
        signal: this.#controller.signal,
      },
    )
  }

  #synchronizeDOM() {
    // Proxy setter, postRender fire this function, which synchronizes element
    // attributes with state of element.
    this.#root.setAttribute('status', this.#state.status)
    this.#root.setAttribute('enabled', this.#state.enabled ? 'true' : 'false')

    // If panel is enabled, but closed, then make inert
    this.#panel.inert = this.#state.enabled && this.#state.status !== 'open'

    switch (this.#state.status) {
      case 'closed':
        this.#trigger.setAttribute('aria-expanded', 'false')
        this.#trigger.setAttribute('aria-label', 'Open menu')
        document.body.classList.remove('block-scroll')
        break
      case 'open':
        this.#trigger.setAttribute('aria-expanded', 'true')
        this.#trigger.setAttribute('aria-label', 'Close menu')
        document.body.classList.add('block-scroll')
        break
    }
  }

  // **
  // Public Methods
  // **
  connectedCallback() {
    this.#controller = new AbortController()

    try {
      this.classList.add('js-enabled')
      if (this.#initialMarkup === undefined) {
        this.#initialMarkup = this.innerHTML
      }

      this.#mediaQueryListener = window.matchMedia(
        `(max-width: ${this.breakpoint}px)`,
      )

      this.#render()
      this.#updateEnabledState()

      this.#mediaQueryListener.addEventListener(
        'change',
        this.#updateEnabledState,
        {
          signal: this.#controller.signal,
        },
      )
    } catch (error) {
      this.#controller.abort()
      this.classList.remove('js-enabled')
      this.innerHTML = this.#initialMarkup ? this.#initialMarkup : ''
      throw error
    }
  }

  disconnectedCallback() {
    this.#controller.abort()
    this.classList.remove('js-enabled')
    this.#state.status = 'closed'
  }

  toggleMenuStatus() {
    if (!this.#state.enabled) return
    this.#state.status = this.#state.status === 'closed' ? 'open' : 'closed'
  }
}

if ('customElements' in window) {
  customElements.define('burger-menu', BurgerMenu)
}

export default BurgerMenu
