'use client'

import { tutorialAPI } from '@/lib/api'

class TutorialService {
  constructor() {
    this.currentStepId = null
    this.actionHandlers = new Map()
    this.setupActionHandlers()
  }

  setupActionHandlers() {
    this.actionHandlers.set('info', this.handleInfoAction.bind(this))
    this.actionHandlers.set('click', this.handleClickAction.bind(this))
    this.actionHandlers.set('input', this.handleInputAction.bind(this))
    this.actionHandlers.set('navigation', this.handleNavigationAction.bind(this))
  }

  async getTutorialOverview() {
    const response = await tutorialAPI.getOverview()
    return response
  }

  async getAllSteps() {
    const response = await tutorialAPI.getAllSteps()
    return response
  }

  async startStep(stepId) {
    this.currentStepId = stepId
    const response = await tutorialAPI.startStep(stepId)
    return response
  }

  async completeStep(stepId, actionData = {}) {
    const response = await tutorialAPI.completeStep(stepId, actionData)
    return response
  }

  async getGameData() {
    const response = await tutorialAPI.getGameData()
    return response
  }

  async skipTutorial() {
    const response = await tutorialAPI.skipTutorial()
    return response
  }

  async resetTutorial() {
    const response = await tutorialAPI.resetTutorial()
    return response
  }

  handleInfoAction(step, onComplete) {
    if (step.action_data?.auto_advance) {
      const delay = step.action_data.delay || 3000
      setTimeout(() => {
        onComplete(step.id, {
          action_type: 'info',
          auto_advanced: true
        })
      }, delay)
    }
  }

  handleClickAction(step, onComplete) {
    const element = document.querySelector(step.target_element)
    if (!element) {
      console.warn(`Tutorial target element not found: ${step.target_element}`)
      return false
    }

    const clickHandler = (event) => {
      event.preventDefault()
      event.stopPropagation()
      
      onComplete(step.id, {
        action_type: 'click',
        element_clicked: step.target_element,
        element_text: element.textContent?.trim() || '',
        click_coordinates: {
          x: event.clientX,
          y: event.clientY
        }
      })

      element.removeEventListener('click', clickHandler)
    }

    element.addEventListener('click', clickHandler, { once: true })
    return true
  }

  handleInputAction(step, onComplete) {
    const element = document.querySelector(step.target_element)
    if (!element) {
      console.warn(`Tutorial target element not found: ${step.target_element}`)
      return false
    }

    const inputHandler = (event) => {
      const value = event.target.value
      const expectedValue = step.action_data?.value

      if (expectedValue && value === expectedValue) {
        onComplete(step.id, {
          action_type: 'input',
          input_value: value,
          element_selector: step.target_element
        })

        element.removeEventListener('input', inputHandler)
      } else if (!expectedValue && value.trim().length > 0) {
        onComplete(step.id, {
          action_type: 'input',
          input_value: value,
          element_selector: step.target_element
        })

        element.removeEventListener('input', inputHandler)
      }
    }

    element.addEventListener('input', inputHandler)
    return true
  }

  handleNavigationAction(step, onComplete) {
    const targetRoute = step.action_data?.route
    if (!targetRoute) {
      console.warn('Navigation action requires a target route')
      return false
    }

    const routeWatcher = () => {
      if (window.location.pathname === targetRoute || 
          window.location.pathname.includes(targetRoute)) {
        onComplete(step.id, {
          action_type: 'navigation',
          route_navigated: window.location.pathname,
          target_route: targetRoute
        })

        window.removeEventListener('popstate', routeWatcher)
      }
    }

    window.addEventListener('popstate', routeWatcher)

    setTimeout(() => routeWatcher(), 100)

    return true
  }

  initializeStepAction(step, onComplete) {
    const handler = this.actionHandlers.get(step.action_type)
    if (handler) {
      return handler(step, onComplete)
    } else {
      console.warn(`Unknown action type: ${step.action_type}`)
      return false
    }
  }

  validateTargetElement(step) {
    if (step.action_type === 'info') {
      return true
    }

    const element = document.querySelector(step.target_element)
    if (!element) {
      console.warn(`Tutorial target element not found: ${step.target_element}`)
      return false
    }
    return true
  }

  cleanup() {
    this.currentStepId = null
  }

  calculateTooltipPosition(targetElement, preferredPosition = 'top') {
    if (!targetElement) {
      return {
        position: 'center',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)'
      }
    }

    const rect = targetElement.getBoundingClientRect()
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop
    const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft

    const elementTop = rect.top + scrollTop
    const elementLeft = rect.left + scrollLeft
    const elementWidth = rect.width
    const elementHeight = rect.height

    const tooltipWidth = 400 // Approximate tooltip width
    const tooltipHeight = 200 // Approximate tooltip height
    const offset = 20 // Offset from element

    let position = {}

    switch (preferredPosition) {
      case 'top':
        position = {
          top: elementTop - tooltipHeight - offset,
          left: elementLeft + (elementWidth / 2) - (tooltipWidth / 2),
          transform: 'none'
        }
        break
      case 'bottom':
        position = {
          top: elementTop + elementHeight + offset,
          left: elementLeft + (elementWidth / 2) - (tooltipWidth / 2),
          transform: 'none'
        }
        break
      case 'left':
        position = {
          top: elementTop + (elementHeight / 2) - (tooltipHeight / 2),
          left: elementLeft - tooltipWidth - offset,
          transform: 'none'
        }
        break
      case 'right':
        position = {
          top: elementTop + (elementHeight / 2) - (tooltipHeight / 2),
          left: elementLeft + elementWidth + offset,
          transform: 'none'
        }
        break
      case 'center':
      default:
        position = {
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)'
        }
        break
    }

    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight

    if (position.left < 0) {
      position.left = 10
    } else if (position.left + tooltipWidth > viewportWidth) {
      position.left = viewportWidth - tooltipWidth - 10
    }

    if (position.top < 0) {
      position.top = 10
    } else if (position.top + tooltipHeight > viewportHeight) {
      position.top = viewportHeight - tooltipHeight - 10
    }

    return position
  }
}

const tutorialService = new TutorialService()

export default tutorialService