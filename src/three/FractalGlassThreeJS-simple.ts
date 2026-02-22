import { Pane } from 'tweakpane'
import { FractalGlassScene } from './FractalGlassScene'

interface ThreeJSParams {
  panelCount: number
  frequency: number
  amplitude: number
  octaves: number
  seed: number
  displacementScale: number
  redTint: number
  greenTint: number
  blueTint: number
  brightness: number
  blur: number
  animate: boolean
  animationSpeed: number
  backgroundImage: string
  enableParallax: boolean
  parallaxStrength: number
  parallaxEasing: number
}

const CONSTANTS = {
  RANGES: {
    PANEL_COUNT: { min: 1, max: 100, step: 1 },
    FREQUENCY: { min: 0.001, max: 0.2, step: 0.001 },
    AMPLITUDE: { min: 0.0, max: 2.0, step: 0.01 },
    OCTAVES: { min: 1, max: 8, step: 1 },
    SEED: { min: 0, max: 100, step: 0.1 },
    DISPLACEMENT: { min: 0.0, max: 10.0, step: 0.1 },
    TINT: { min: 0.5, max: 2.0, step: 0.01 },
    BLUR: { min: 0.0, max: 5.0, step: 0.1 },
    ANIMATION_SPEED: { min: 0.0, max: 2.0, step: 0.01 },
    PARALLAX_STRENGTH: { min: 0.0, max: 5.0, step: 0.1 },
    PARALLAX_EASING: { min: 0.01, max: 0.5, step: 0.01 },
  },
  DEFAULTS: {
    PANEL_COUNT: 45,
    FREQUENCY: 0.04,
    AMPLITUDE: 0.1,
    OCTAVES: 4,
    SEED: 50,
    DISPLACEMENT: 3.0,
    RED_TINT: 1.05,
    GREEN_TINT: 1.05,
    BLUE_TINT: 1.1,
    BRIGHTNESS: 1.0,
    BLUR: 1.5,
    ANIMATION_SPEED: 0.3,
    PARALLAX_STRENGTH: 4,
    PARALLAX_EASING: 0.35,
  },
}

const BACKGROUNDS: Record<string, string> = {
  gradient: 'gradient',
  gradientA: 'gradientA',
  backgroundRed: 'backgroundRed',
  abs: 'abs',
  nature: 'nature',
  grad: 'grad',
}

export class FractalGlassThreeJS {
  private params: ThreeJSParams
  private pane: Pane
  private scene: FractalGlassScene
  private container: HTMLElement
  private animationId: number | null = null

  constructor(container: HTMLElement) {
    this.container = container
    this.params = this.getDefaultParams()
    this.pane = new Pane({ title: '🌌 ThreeJS Fractal Glass' })

    this.scene = new FractalGlassScene(container, this.params)
    
    this.initGUI()
    this.startRenderLoop()
  }

  private getDefaultParams() {
    return {
      panelCount: CONSTANTS.DEFAULTS.PANEL_COUNT,
      frequency: CONSTANTS.DEFAULTS.FREQUENCY,
      amplitude: CONSTANTS.DEFAULTS.AMPLITUDE,
      octaves: CONSTANTS.DEFAULTS.OCTAVES,
      seed: CONSTANTS.DEFAULTS.SEED,
      displacementScale: CONSTANTS.DEFAULTS.DISPLACEMENT,
      redTint: CONSTANTS.DEFAULTS.RED_TINT,
      greenTint: CONSTANTS.DEFAULTS.GREEN_TINT,
      blueTint: CONSTANTS.DEFAULTS.BLUE_TINT,
      brightness: CONSTANTS.DEFAULTS.BRIGHTNESS,
      blur: CONSTANTS.DEFAULTS.BLUR,
      animate: false,
      animationSpeed: CONSTANTS.DEFAULTS.ANIMATION_SPEED,
      backgroundImage: 'backgroundRed',
      enableParallax: true,
      parallaxStrength: CONSTANTS.DEFAULTS.PARALLAX_STRENGTH,
      parallaxEasing: CONSTANTS.DEFAULTS.PARALLAX_EASING,
    }
  }

  private initGUI() {
    const { PANEL_COUNT, FREQUENCY, AMPLITUDE, OCTAVES, SEED, DISPLACEMENT, TINT, BLUR, ANIMATION_SPEED, PARALLAX_STRENGTH, PARALLAX_EASING } = CONSTANTS.RANGES

    this.pane.addBlade({ view: 'separator' })
    this.pane.addBinding(this.params, 'panelCount', { label: 'Panel Count', min: PANEL_COUNT.min, max: PANEL_COUNT.max, step: PANEL_COUNT.step })
      .on('change', () => this.updateScene({ panelCount: this.params.panelCount }))

    this.pane.addBlade({ view: 'separator' })
    this.pane.addBinding(this.params, 'frequency', { label: 'Frequency', min: FREQUENCY.min, max: FREQUENCY.max, step: FREQUENCY.step })
      .on('change', () => this.updateScene({ frequency: this.params.frequency }))
    this.pane.addBinding(this.params, 'amplitude', { label: 'Amplitude', min: AMPLITUDE.min, max: AMPLITUDE.max, step: AMPLITUDE.step })
      .on('change', () => this.updateScene({ amplitude: this.params.amplitude }))
    this.pane.addBinding(this.params, 'octaves', { label: 'Octaves', min: OCTAVES.min, max: OCTAVES.max, step: OCTAVES.step })
      .on('change', () => this.updateScene({ octaves: this.params.octaves }))
    this.pane.addBinding(this.params, 'seed', { label: 'Seed', min: SEED.min, max: SEED.max, step: SEED.step })
      .on('change', () => this.updateScene({ seed: this.params.seed }))

    this.pane.addBlade({ view: 'separator' })
    this.pane.addBinding(this.params, 'displacementScale', { label: 'Displacement', min: DISPLACEMENT.min, max: DISPLACEMENT.max, step: DISPLACEMENT.step })
      .on('change', () => this.updateScene({ displacementScale: this.params.displacementScale }))

    this.pane.addBlade({ view: 'separator' })
    this.pane.addBinding(this.params, 'redTint', { label: 'Red Tint', min: TINT.min, max: TINT.max, step: TINT.step })
      .on('change', () => this.updateScene({ redTint: this.params.redTint }))
    this.pane.addBinding(this.params, 'greenTint', { label: 'Green Tint', min: TINT.min, max: TINT.max, step: TINT.step })
      .on('change', () => this.updateScene({ greenTint: this.params.greenTint }))
    this.pane.addBinding(this.params, 'blueTint', { label: 'Blue Tint', min: TINT.min, max: TINT.max, step: TINT.step })
      .on('change', () => this.updateScene({ blueTint: this.params.blueTint }))
    this.pane.addBinding(this.params, 'brightness', { label: 'Brightness', min: TINT.min, max: TINT.max, step: TINT.step })
      .on('change', () => this.updateScene({ brightness: this.params.brightness }))

    this.pane.addBlade({ view: 'separator' })
    this.pane.addBinding(this.params, 'blur', { label: 'Blur', min: BLUR.min, max: BLUR.max, step: BLUR.step })
      .on('change', () => this.updateScene({ blur: this.params.blur }))

    this.pane.addBlade({ view: 'separator' })
    this.pane.addBinding(this.params, 'backgroundImage', { 
      label: 'Background',
      options: Object.keys(BACKGROUNDS).reduce((acc, key) => ({ ...acc, [key]: key }), {})
    }).on('change', () => this.scene.updateBackground(this.params.backgroundImage))

    this.pane.addBlade({ view: 'separator' })
    this.pane.addBinding(this.params, 'animate', { label: 'Animate' })
      .on('change', () => this.updateScene({ animate: this.params.animate }))
    this.pane.addBinding(this.params, 'animationSpeed', { label: 'Anim Speed', min: ANIMATION_SPEED.min, max: ANIMATION_SPEED.max, step: ANIMATION_SPEED.step })
      .on('change', () => this.updateScene({ animationSpeed: this.params.animationSpeed }))

    this.pane.addBlade({ view: 'separator' })
    this.pane.addBinding(this.params, 'enableParallax', { label: 'Parallax' })
      .on('change', () => this.updateScene({ enableParallax: this.params.enableParallax }))
    this.pane.addBinding(this.params, 'parallaxStrength', { label: 'P. Strength', min: PARALLAX_STRENGTH.min, max: PARALLAX_STRENGTH.max, step: PARALLAX_STRENGTH.step })
      .on('change', () => this.updateScene({ parallaxStrength: this.params.parallaxStrength }))
    this.pane.addBinding(this.params, 'parallaxEasing', { label: 'P. Easing', min: PARALLAX_EASING.min, max: PARALLAX_EASING.max, step: PARALLAX_EASING.step })
      .on('change', () => this.updateScene({ parallaxEasing: this.params.parallaxEasing }))
  }

  private updateScene(params: Partial<ThreeJSParams>) {
    this.scene.updateParams(params)
  }

  private startRenderLoop() {
    const render = () => {
      this.scene.render()
      this.animationId = requestAnimationFrame(render)
    }
    render()
  }

  public destroy() {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId)
    }
    this.scene.dispose()
    this.pane.dispose()
    if (this.container.firstChild) {
      this.container.removeChild(this.container.firstChild)
    }
  }
}

