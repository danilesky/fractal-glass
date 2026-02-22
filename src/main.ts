import './style.css'
import { FractalGlassSVG } from './svg/FractalGlassSVG'
import { FractalGlassThreeJS } from './three/FractalGlassThreeJS'

type ImplementationType = 'svg' | 'threejs'

class FractalGlassApp {
  private currentImplementation: ImplementationType
  private svgInstance: FractalGlassSVG | null = null
  private threejsInstance: FractalGlassThreeJS | null = null
  private switcherElement: HTMLElement
  private appContainer: HTMLElement

  constructor() {
    this.currentImplementation = this.loadSavedImplementation()
    this.appContainer = document.getElementById('app')!
    this.switcherElement = this.createSwitcher()
    
    document.body.appendChild(this.switcherElement)
    
    this.initImplementation()
  }

  private loadSavedImplementation() {
    const saved = localStorage.getItem('fractalGlassImplementation')
    return (saved === 'svg' || saved === 'threejs') ? saved : 'threejs'
  }

  private saveImplementation(type: ImplementationType) {
    localStorage.setItem('fractalGlassImplementation', type)
  }

  private createSwitcher() {
    const switcher = document.createElement('div')
    switcher.className = 'implementation-switcher'
    
    const svgButton = this.createButton('SVG', 'svg')
    const threejsButton = this.createButton('ThreeJS', 'threejs')
    
    switcher.appendChild(svgButton)
    switcher.appendChild(threejsButton)
    
    this.updateButtonStates(switcher)
    
    return switcher
  }

  private createButton(label: string, type: ImplementationType) {
    const button = document.createElement('button')
    button.textContent = label
    button.className = 'switcher-button'
    button.dataset.type = type
    button.addEventListener('click', () => this.switchImplementation(type))
    return button
  }

  private updateButtonStates(container: HTMLElement) {
    const buttons = container.querySelectorAll('.switcher-button')
    buttons.forEach(button => {
      const btn = button as HTMLButtonElement
      if (btn.dataset.type === this.currentImplementation) {
        btn.classList.add('active')
      } else {
        btn.classList.remove('active')
      }
    })
  }

  private switchImplementation(type: ImplementationType) {
    if (type === this.currentImplementation) return
    
    this.destroyCurrentImplementation()
    this.currentImplementation = type
    this.saveImplementation(type)
    this.updateButtonStates(this.switcherElement)
    this.initImplementation()
  }

  private destroyCurrentImplementation() {
    if (this.svgInstance) {
      this.svgInstance.destroy()
      this.svgInstance = null
    }
    
    if (this.threejsInstance) {
      this.threejsInstance.destroy()
      this.threejsInstance = null
    }
    
    this.clearApp()
  }

  private clearApp() {
    this.appContainer.innerHTML = ''
  }

  private initImplementation() {
    this.clearApp()
    
    if (this.currentImplementation === 'svg') {
      this.initSVG()
    } else {
      this.initThreeJS()
    }
  }

  private initSVG() {
    const backgroundDiv = document.createElement('div')
    backgroundDiv.className = 'background-image'
    
    const glassContainer = document.createElement('div')
    glassContainer.className = 'glass-container'
    glassContainer.id = 'glassContainer'
    
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.id = 'filterSVG'
    svg.setAttribute('width', '0')
    svg.setAttribute('height', '0')
    
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs')
    const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter')
    filter.id = 'fractalGlass'
    filter.setAttribute('x', '-20%')
    filter.setAttribute('y', '-20%')
    filter.setAttribute('width', '140%')
    filter.setAttribute('height', '140%')
    filter.setAttribute('color-interpolation-filters', 'sRGB')
    
    const turbulence = document.createElementNS('http://www.w3.org/2000/svg', 'feTurbulence')
    turbulence.id = 'turbulence'
    turbulence.setAttribute('type', 'fractalNoise')
    turbulence.setAttribute('baseFrequency', '0.02')
    turbulence.setAttribute('numOctaves', '4')
    turbulence.setAttribute('seed', '1')
    turbulence.setAttribute('result', 'turbulence')
    turbulence.setAttribute('stitchTiles', 'stitch')
    
    const displacement = document.createElementNS('http://www.w3.org/2000/svg', 'feDisplacementMap')
    displacement.id = 'displacement'
    displacement.setAttribute('in', 'SourceGraphic')
    displacement.setAttribute('in2', 'turbulence')
    displacement.setAttribute('scale', '30')
    displacement.setAttribute('xChannelSelector', 'R')
    displacement.setAttribute('yChannelSelector', 'G')
    displacement.setAttribute('result', 'displaced')
    
    const blur = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur')
    blur.id = 'blur'
    blur.setAttribute('in', 'displaced')
    blur.setAttribute('stdDeviation', '0.5')
    blur.setAttribute('result', 'blurred')
    
    const colorMatrix = document.createElementNS('http://www.w3.org/2000/svg', 'feColorMatrix')
    colorMatrix.id = 'colorMatrix'
    colorMatrix.setAttribute('in', 'blurred')
    colorMatrix.setAttribute('type', 'matrix')
    colorMatrix.setAttribute('values', '1.05 0 0 0 0 0 1.05 0 0 0 0 0 1.1 0 0 0 0 0 1 0')
    
    filter.appendChild(turbulence)
    filter.appendChild(displacement)
    filter.appendChild(blur)
    filter.appendChild(colorMatrix)
    defs.appendChild(filter)
    svg.appendChild(defs)
    
    this.appContainer.appendChild(backgroundDiv)
    this.appContainer.appendChild(glassContainer)
    this.appContainer.appendChild(svg)
    
    this.svgInstance = new FractalGlassSVG()
  }

  private initThreeJS() {
    const container = document.createElement('div')
    container.className = 'threejs-container'
    this.appContainer.appendChild(container)
    
    this.threejsInstance = new FractalGlassThreeJS(container)
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new FractalGlassApp()
})
