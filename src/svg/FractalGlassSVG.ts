import { Pane } from 'tweakpane'

type ChannelSelector = 'R' | 'G' | 'B' | 'A'
type TurbulenceType = 'fractalNoise' | 'turbulence'

interface GlassParams {
  panelCount: number
  turbulenceType: TurbulenceType
  baseFrequencyX: number
  baseFrequencyY: number
  numOctaves: number
  seed: number
  displacementScale: number
  xChannelSelector: ChannelSelector
  yChannelSelector: ChannelSelector
  blurAmount: number
  redTint: number
  greenTint: number
  blueTint: number
  brightness: number
  backgroundImage: string
  animate: boolean
  animationSpeed: number
  enableHover: boolean
  hoverMoveY: number
  hoverScale: number
  hoverBrightness: number
}

const CONSTANTS = {
  PARALLAX: {
    EASING: 0.08,
    STRENGTH: 30,
    SCALE: 1.08,
    THROTTLE_MS: 16,
  },
  ANIMATION: {
    TIME_MULTIPLIER: 0.01,
    SEED_MULTIPLIER: 10,
    SEED_MODULO: 100,
    FREQUENCY_VARIATION: 0.01,
  },
  HOVER: {
    DEFAULT_BACKGROUND_ALPHA: 0.05,
    TRANSITION: 'transform 0.3s ease-out, background 0.2s ease',
  },
  RESIZE: {
    DEBOUNCE_MS: 150,
  },
  PERFORMANCE: {
    DEFAULT_PANEL_COUNT: 30,
    MAX_PANEL_COUNT: 60,
  },
  RANGES: {
    PANEL_COUNT: { min: 1, max: 60, step: 1 },
    FREQUENCY: { min: 0.001, max: 0.1, step: 0.001 },
    OCTAVES: { min: 1, max: 8, step: 1 },
    SEED: { min: 0, max: 100, step: 1 },
    DISPLACEMENT: { min: 0, max: 200, step: 1 },
    BLUR: { min: 0, max: 10, step: 0.1 },
    TINT: { min: 0.5, max: 2, step: 0.01 },
    ANIMATION_SPEED: { min: 0.1, max: 5, step: 0.1 },
    HOVER_MOVE_Y: { min: -50, max: 0, step: 1 },
    HOVER_SCALE: { min: 1.0, max: 1.2, step: 0.01 },
    HOVER_BRIGHTNESS: { min: 0.0, max: 0.2, step: 0.01 },
  },
}

const BACKGROUNDS: Record<string, string> = {
  gradient: '/background-g.jpg',
  gradientA: '/background-a.jpg',
  backgroundRed: '/background-red.png',
  abs: '/gradient-abs.jpg',
  nature: '/background-nature.jpeg',
  grad: '/grad.jpeg',
}

export class FractalGlassSVG {
  private params: GlassParams
  private pane: Pane
  private container: HTMLElement
  private backgroundElement: HTMLElement
  private turbulenceElement: SVGFETurbulenceElement
  private displacementElement: SVGFEDisplacementMapElement
  private blurElement: SVGFEGaussianBlurElement
  private colorMatrixElement: SVGFEColorMatrixElement
  private animationFrame: number | null = null
  private animationTime = 0
  private mouseX = 0
  private mouseY = 0
  private currentX = 0
  private currentY = 0
  private parallaxFrame: number | null = null

  constructor() {
    this.container = this.getElement('glassContainer') as HTMLElement
    this.backgroundElement = this.getElement('.background-image') as HTMLElement
    this.turbulenceElement = this.getElement('turbulence') as SVGFETurbulenceElement
    this.displacementElement = this.getElement('displacement') as SVGFEDisplacementMapElement
    this.blurElement = this.getElement('blur') as SVGFEGaussianBlurElement
    this.colorMatrixElement = this.getElement('colorMatrix') as SVGFEColorMatrixElement

    this.params = this.getDefaultParams()
    this.pane = new Pane({ title: '🔮 SVG Fractal Glass' })

    this.initialize()
  }

  private getElement(selector: string) {
    const element = selector.startsWith('#') || selector.startsWith('.')
      ? document.querySelector(selector)
      : document.getElementById(selector)
    
    if (!element) throw new Error(`Element not found: ${selector}`)
    return element
  }

  private getDefaultParams() {
    return {
      panelCount: CONSTANTS.PERFORMANCE.DEFAULT_PANEL_COUNT,
      turbulenceType: 'fractalNoise' as TurbulenceType,
      baseFrequencyX: 0.004,
      baseFrequencyY: 0,
      numOctaves: 3,
      seed: 59,
      displacementScale: 120,
      xChannelSelector: 'R' as ChannelSelector,
      yChannelSelector: 'G' as ChannelSelector,
      blurAmount: 1.5,
      redTint: 1.05,
      greenTint: 1.05,
      blueTint: 1.1,
      brightness: 1.0,
      backgroundImage: 'backgroundRed',
      animate: false,
      animationSpeed: 0.5,
      enableHover: false,
      hoverMoveY: -20,
      hoverScale: 1.03,
      hoverBrightness: 0.08,
    }
  }

  private initialize() {
    this.initGUI()
    this.createPanels()
    this.updateFilter()
    this.updateHoverEffect()
    this.initParallax()
    this.initResizeHandler()
  }

  private initGUI() {
    this.createPanelControls()
    this.createTurbulenceControls()
    this.createDisplacementControls()
    this.createBlurControls()
    this.createColorControls()
    this.createBackgroundControls()
    this.createAnimationControls()
    this.createHoverControls()
  }

  private createPanelControls() {
    
    const { min, max, step } = CONSTANTS.RANGES.PANEL_COUNT
    
    this.pane.addBinding(this.params, 'panelCount', { label: 'Panel Count', min, max, step })
      .on('change', () => this.createPanels())
  }

  private createTurbulenceControls() {
    
    const { FREQUENCY, OCTAVES, SEED } = CONSTANTS.RANGES

    this.pane.addBinding(this.params, 'turbulenceType', { 
      label: 'Type',
      options: { fractalNoise: 'fractalNoise', turbulence: 'turbulence' }
    }).on('change', () => this.updateFilter())

    this.pane.addBinding(this.params, 'baseFrequencyX', { 
      label: 'Frequency X', 
      min: FREQUENCY.min, 
      max: FREQUENCY.max, 
      step: FREQUENCY.step 
    }).on('change', () => this.updateFilter())

    this.pane.addBinding(this.params, 'baseFrequencyY', { 
      label: 'Frequency Y', 
      min: FREQUENCY.min, 
      max: FREQUENCY.max, 
      step: FREQUENCY.step 
    }).on('change', () => this.updateFilter())

    this.pane.addBinding(this.params, 'numOctaves', { 
      label: 'Octaves', 
      min: OCTAVES.min, 
      max: OCTAVES.max, 
      step: OCTAVES.step 
    }).on('change', () => this.updateFilter())

    this.pane.addBinding(this.params, 'seed', { 
      label: 'Seed', 
      min: SEED.min, 
      max: SEED.max, 
      step: SEED.step 
    }).on('change', () => this.updateFilter())
  }

  private createDisplacementControls() {
    
    const { min, max, step } = CONSTANTS.RANGES.DISPLACEMENT

    this.pane.addBinding(this.params, 'displacementScale', { label: 'Scale', min, max, step })
      .on('change', () => this.updateFilter())

    this.pane.addBinding(this.params, 'xChannelSelector', { 
      label: 'X Channel',
      options: { R: 'R', G: 'G', B: 'B', A: 'A' }
    }).on('change', () => this.updateFilter())

    this.pane.addBinding(this.params, 'yChannelSelector', { 
      label: 'Y Channel',
      options: { R: 'R', G: 'G', B: 'B', A: 'A' }
    }).on('change', () => this.updateFilter())
  }

  private createBlurControls() {
    
    const { min, max, step } = CONSTANTS.RANGES.BLUR

    this.pane.addBinding(this.params, 'blurAmount', { label: 'Amount', min, max, step })
      .on('change', () => this.updateFilter())
  }

  private createColorControls() {
    
    const { min, max, step } = CONSTANTS.RANGES.TINT

    this.pane.addBinding(this.params, 'redTint', { label: 'Red', min, max, step })
      .on('change', () => this.updateFilter())

    this.pane.addBinding(this.params, 'greenTint', { label: 'Green', min, max, step })
      .on('change', () => this.updateFilter())

    this.pane.addBinding(this.params, 'blueTint', { label: 'Blue', min, max, step })
      .on('change', () => this.updateFilter())

    this.pane.addBinding(this.params, 'brightness', { label: 'Brightness', min, max, step })
      .on('change', () => this.updateFilter())
  }

  private createBackgroundControls() {
    

    this.pane.addBinding(this.params, 'backgroundImage', { 
      label: 'Image',
      options: Object.keys(BACKGROUNDS).reduce((acc, key) => ({ ...acc, [key]: key }), {})
    }).on('change', () => this.updateBackground())
  }

  private createAnimationControls() {
    
    const { min, max, step } = CONSTANTS.RANGES.ANIMATION_SPEED

    this.pane.addBinding(this.params, 'animate', { label: 'Animate' })
      .on('change', () => this.toggleAnimation())

    this.pane.addBinding(this.params, 'animationSpeed', { label: 'Speed', min, max, step })
  }

  private createHoverControls() {
    
    const { HOVER_MOVE_Y, HOVER_SCALE, HOVER_BRIGHTNESS } = CONSTANTS.RANGES

    this.pane.addBinding(this.params, 'enableHover', { label: 'Enable Hover' })
      .on('change', () => this.updateHoverEffect())

    this.pane.addBinding(this.params, 'hoverMoveY', { 
      label: 'Move Y', 
      min: HOVER_MOVE_Y.min, 
      max: HOVER_MOVE_Y.max, 
      step: HOVER_MOVE_Y.step 
    }).on('change', () => this.updateHoverEffect())

    this.pane.addBinding(this.params, 'hoverScale', { 
      label: 'Scale', 
      min: HOVER_SCALE.min, 
      max: HOVER_SCALE.max, 
      step: HOVER_SCALE.step 
    }).on('change', () => this.updateHoverEffect())

    this.pane.addBinding(this.params, 'hoverBrightness', { 
      label: 'Brightness', 
      min: HOVER_BRIGHTNESS.min, 
      max: HOVER_BRIGHTNESS.max, 
      step: HOVER_BRIGHTNESS.step 
    }).on('change', () => this.updateHoverEffect())
  }

  private createPanels() {
    this.container.innerHTML = ''
    const panelWidth = this.container.clientWidth / this.params.panelCount

    for (let i = 0; i < this.params.panelCount; i++) {
      const panel = document.createElement('div')
      panel.className = 'glass-panel'
      panel.style.width = `${panelWidth}px`
      this.container.appendChild(panel)
    }

    this.updateHoverEffect()
  }

  private updateFilter() {
    this.updateTurbulence()
    this.updateDisplacement()
    this.updateBlur()
    this.updateColorMatrix()
  }

  private updateTurbulence() {
    this.turbulenceElement.setAttribute('type', this.params.turbulenceType)
    this.turbulenceElement.setAttribute(
      'baseFrequency',
      `${this.params.baseFrequencyX} ${this.params.baseFrequencyY}`
    )
    this.turbulenceElement.setAttribute('numOctaves', String(this.params.numOctaves))
    this.turbulenceElement.setAttribute('seed', String(this.params.seed))
  }

  private updateDisplacement() {
    this.displacementElement.setAttribute('scale', String(this.params.displacementScale))
    this.displacementElement.setAttribute('xChannelSelector', this.params.xChannelSelector)
    this.displacementElement.setAttribute('yChannelSelector', this.params.yChannelSelector)
  }

  private updateBlur() {
    this.blurElement.setAttribute('stdDeviation', String(this.params.blurAmount))
  }

  private updateColorMatrix() {
    const { redTint, greenTint, blueTint, brightness } = this.params
    const matrix = [
      redTint * brightness, 0, 0, 0, 0,
      0, greenTint * brightness, 0, 0, 0,
      0, 0, blueTint * brightness, 0, 0,
      0, 0, 0, 1, 0,
    ].join(' ')

    this.colorMatrixElement.setAttribute('values', matrix)
  }

  private updateHoverEffect() {
    const panels = document.querySelectorAll('.glass-panel')

    panels.forEach(panel => {
      const element = panel as HTMLElement
      this.params.enableHover 
        ? this.enablePanelHover(element) 
        : this.disablePanelHover(element)
    })
  }

  private enablePanelHover(element: HTMLElement) {
    element.style.pointerEvents = 'auto'
    element.style.cursor = 'pointer'
    element.style.transition = CONSTANTS.HOVER.TRANSITION

    element.onmouseenter = () => {
      const { hoverMoveY, hoverScale, hoverBrightness } = this.params
      element.style.willChange = 'transform'
      element.style.transform = `translate3d(0, ${hoverMoveY}px, 0) scale(${hoverScale})`
      element.style.background = `rgba(255, 255, 255, ${CONSTANTS.HOVER.DEFAULT_BACKGROUND_ALPHA + hoverBrightness})`
    }

    element.onmouseleave = () => {
      element.style.transform = 'translateZ(0)'
      element.style.background = `rgba(255, 255, 255, ${CONSTANTS.HOVER.DEFAULT_BACKGROUND_ALPHA})`
      element.style.willChange = 'auto'
    }
  }

  private disablePanelHover(element: HTMLElement) {
    element.style.pointerEvents = 'none'
    element.style.cursor = 'default'
    element.style.transition = ''
    element.style.transform = 'translateZ(0)'
    element.style.background = `rgba(255, 255, 255, ${CONSTANTS.HOVER.DEFAULT_BACKGROUND_ALPHA})`
    element.style.willChange = 'auto'
    element.onmouseenter = null
    element.onmouseleave = null
  }

  private updateBackground() {
    const url = BACKGROUNDS[this.params.backgroundImage]
    if (url) {
      this.backgroundElement.style.backgroundImage = `url('${url}')`
    }
  }

  private toggleAnimation() {
    this.params.animate ? this.startAnimation() : this.stopAnimation()
  }

  private startAnimation() {
    if (this.animationFrame) return
    let lastSeed = -1

    const animate = (): void => {
      if (!this.params.animate) return

      this.animationTime += this.params.animationSpeed * CONSTANTS.ANIMATION.TIME_MULTIPLIER

      const newSeed = Math.floor(this.animationTime * CONSTANTS.ANIMATION.SEED_MULTIPLIER) % CONSTANTS.ANIMATION.SEED_MODULO
      
      if (newSeed !== lastSeed) {
        this.turbulenceElement.setAttribute('seed', String(newSeed))
        lastSeed = newSeed
      }

      const breathe = Math.sin(this.animationTime) * CONSTANTS.ANIMATION.FREQUENCY_VARIATION + this.params.baseFrequencyX
      this.turbulenceElement.setAttribute('baseFrequency', `${breathe} ${this.params.baseFrequencyY}`)

      this.animationFrame = requestAnimationFrame(animate)
    }

    this.animationFrame = requestAnimationFrame(animate)
  }

  private stopAnimation() {
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame)
      this.animationFrame = null
    }
    this.updateFilter()
  }

  private initParallax() {
    window.addEventListener('mousemove', (e: MouseEvent) => {
      this.mouseX = (e.clientX / window.innerWidth) * 2 - 1
      this.mouseY = (e.clientY / window.innerHeight) * 2 - 1
    })

    this.animateParallax()
  }

  private animateParallax() {
    if (this.parallaxFrame) return

    const animate = (): void => {
      const deltaX = Math.abs(this.mouseX - this.currentX)
      const deltaY = Math.abs(this.mouseY - this.currentY)
      
      if (deltaX > 0.001 || deltaY > 0.001) {
        this.currentX += (this.mouseX - this.currentX) * CONSTANTS.PARALLAX.EASING
        this.currentY += (this.mouseY - this.currentY) * CONSTANTS.PARALLAX.EASING

        const translateX = -this.currentX * CONSTANTS.PARALLAX.STRENGTH
        const translateY = -this.currentY * CONSTANTS.PARALLAX.STRENGTH

        this.backgroundElement.style.transform = 
          `translate3d(${translateX}px, ${translateY}px, 0) scale(${CONSTANTS.PARALLAX.SCALE})`
      }

      this.parallaxFrame = requestAnimationFrame(animate)
    }

    this.parallaxFrame = requestAnimationFrame(animate)
  }

  private initResizeHandler() {
    let resizeTimeout: number | null = null

    window.addEventListener('resize', () => {
      if (resizeTimeout) clearTimeout(resizeTimeout)

      resizeTimeout = window.setTimeout(() => {
        this.createPanels()
      }, CONSTANTS.RESIZE.DEBOUNCE_MS)
    })
  }

  public destroy() {
    if (this.animationFrame) cancelAnimationFrame(this.animationFrame)
    if (this.parallaxFrame) cancelAnimationFrame(this.parallaxFrame)
    this.pane.dispose()
  }
}
