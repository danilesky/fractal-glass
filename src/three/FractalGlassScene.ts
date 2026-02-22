import * as THREE from 'three'
import { FractalGlassPanel } from './FractalGlassPanel'

interface SceneParams {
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

export class FractalGlassScene {
  public scene: THREE.Scene
  public camera: THREE.OrthographicCamera
  public renderer: THREE.WebGLRenderer
  private panels: FractalGlassPanel[] = []
  private backgroundTexture: THREE.Texture | null = null
  private backgroundMesh: THREE.Mesh | null = null
  private clock: THREE.Clock
  private targetMouseX: number = 0
  private targetMouseY: number = 0
  private currentMouseX: number = 0
  private currentMouseY: number = 0
  private params: SceneParams

  constructor(container: HTMLElement, params: SceneParams) {
    this.params = params
    this.clock = new THREE.Clock()

    this.scene = new THREE.Scene()
    
    const aspect = container.clientWidth / container.clientHeight
    const frustumSize = 10
    this.camera = new THREE.OrthographicCamera(
      -frustumSize * aspect / 2,
      frustumSize * aspect / 2,
      frustumSize / 2,
      -frustumSize / 2,
      0.1,
      1000
    )
    this.camera.position.z = 5

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    })
    this.renderer.setSize(container.clientWidth, container.clientHeight)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.setClearColor(0x000000, 1)
    container.appendChild(this.renderer.domElement)

    this.setupBackground()
    this.createPanels()
    this.setupEventListeners()
  }

  private setupBackground() {
    const loader = new THREE.TextureLoader()
    const bgPath = this.getBackgroundPath(this.params.backgroundImage)
    
    loader.load(bgPath, (texture) => {
      this.backgroundTexture = texture
      texture.minFilter = THREE.LinearFilter
      texture.magFilter = THREE.LinearFilter
      texture.generateMipmaps = false
      
      this.updatePanelTextures()
      
      const aspect = texture.image.width / texture.image.height
      const bgGeometry = new THREE.PlaneGeometry(20 * aspect, 20)
      const bgMaterial = new THREE.MeshBasicMaterial({ 
        map: texture,
        depthWrite: false,
      })
      this.backgroundMesh = new THREE.Mesh(bgGeometry, bgMaterial)
      this.backgroundMesh.position.z = -1
      this.scene.add(this.backgroundMesh)
    })
  }

  private getBackgroundPath(name: string) {
    const backgrounds: Record<string, string> = {
      gradient: '/background-g.jpg',
      gradientA: '/background-a.jpg',
      backgroundRed: '/background-red.png',
      abs: '/gradient-abs.jpg',
      nature: '/background-nature.jpeg',
      grad: '/grad.jpeg',
    }
    return backgrounds[name] || backgrounds.backgroundRed
  }

  public updateBackground(name: string) {
    if (this.backgroundMesh) {
      this.scene.remove(this.backgroundMesh)
      this.backgroundMesh.geometry.dispose()
      if (this.backgroundMesh.material instanceof THREE.Material) {
        this.backgroundMesh.material.dispose()
      }
      this.backgroundMesh = null
    }
    
    if (this.backgroundTexture) {
      this.backgroundTexture.dispose()
      this.backgroundTexture = null
    }
    
    this.params.backgroundImage = name
    this.setupBackground()
  }

  private createPanels() {
    this.clearPanels()
    
    const frustumHeight = this.camera.top - this.camera.bottom
    const frustumWidth = this.camera.right - this.camera.left
    const panelWidth = frustumWidth / this.params.panelCount
    const panelHeight = frustumHeight
    
    for (let i = 0; i < this.params.panelCount; i++) {
      const x = (i - this.params.panelCount / 2 + 0.5) * panelWidth
      
      const panel = new FractalGlassPanel(
        i,
        this.params.panelCount,
        panelWidth,
        panelHeight,
        x,
        frustumWidth
      )
      
      panel.mesh.position.set(x, 0, 0)
      
      if (this.backgroundTexture) {
        panel.material.setTexture(this.backgroundTexture)
      }
      
      this.updatePanelParams(panel)
      
      this.panels.push(panel)
      this.scene.add(panel.mesh)
    }
  }

  private clearPanels() {
    this.panels.forEach(panel => {
      this.scene.remove(panel.mesh)
      panel.dispose()
    })
    this.panels = []
  }

  private updatePanelTextures() {
    this.panels.forEach(panel => {
      if (this.backgroundTexture) {
        panel.material.setTexture(this.backgroundTexture)
      }
    })
  }

  private updatePanelParams(panel: FractalGlassPanel) {
    panel.material.updateParams({
      frequency: this.params.frequency,
      amplitude: this.params.amplitude,
      octaves: this.params.octaves,
      seed: this.params.seed,
      displacementScale: this.params.displacementScale,
      redTint: this.params.redTint,
      greenTint: this.params.greenTint,
      blueTint: this.params.blueTint,
      brightness: this.params.brightness,
      blur: this.params.blur,
    })
  }

  public updateParams(params: Partial<SceneParams>) {
    Object.assign(this.params, params)
    
    if (params.panelCount !== undefined) {
      this.createPanels()
    } else {
      this.panels.forEach(panel => this.updatePanelParams(panel))
    }
  }

  private setupEventListeners() {
    window.addEventListener('mousemove', this.onMouseMove.bind(this))
    window.addEventListener('resize', this.onResize.bind(this))
  }

  private onMouseMove(event: MouseEvent) {
    this.targetMouseX = (event.clientX / window.innerWidth) * 2 - 1
    this.targetMouseY = (event.clientY / window.innerHeight) * 2 - 1
  }

  private onResize() {
    const aspect = window.innerWidth / window.innerHeight
    const frustumSize = 10
    
    this.camera.left = -frustumSize * aspect / 2
    this.camera.right = frustumSize * aspect / 2
    this.camera.top = frustumSize / 2
    this.camera.bottom = -frustumSize / 2
    this.camera.updateProjectionMatrix()
    
    this.renderer.setSize(window.innerWidth, window.innerHeight)
    
    this.createPanels()
  }

  public render() {
    this.clock.getDelta()
    const elapsedTime = this.clock.getElapsedTime()
    
    if (this.params.enableParallax) {
      this.currentMouseX += (this.targetMouseX - this.currentMouseX) * this.params.parallaxEasing
      this.currentMouseY += (this.targetMouseY - this.currentMouseY) * this.params.parallaxEasing
    } else {
      this.currentMouseX += (0 - this.currentMouseX) * 0.1
      this.currentMouseY += (0 - this.currentMouseY) * 0.1
    }
    
    if (this.backgroundMesh) {
      this.backgroundMesh.position.x = this.currentMouseX * this.params.parallaxStrength
      this.backgroundMesh.position.y = this.currentMouseY * this.params.parallaxStrength
    }
    
    this.panels.forEach(panel => {
      if (this.params.animate) {
        panel.material.setTime(elapsedTime * this.params.animationSpeed)
      }
      
      panel.material.updateParams({ brightness: this.params.brightness })
      panel.material.setBackgroundOffset(this.currentMouseX, this.currentMouseY)
    })
    
    this.renderer.render(this.scene, this.camera)
  }

  public dispose() {
    this.clearPanels()
    this.renderer.dispose()
    
    if (this.backgroundMesh) {
      this.scene.remove(this.backgroundMesh)
      this.backgroundMesh.geometry.dispose()
      if (this.backgroundMesh.material instanceof THREE.Material) {
        this.backgroundMesh.material.dispose()
      }
      this.backgroundMesh = null
    }
    
    if (this.backgroundTexture) {
      this.backgroundTexture.dispose()
      this.backgroundTexture = null
    }
    
    window.removeEventListener('mousemove', this.onMouseMove.bind(this))
    window.removeEventListener('resize', this.onResize.bind(this))
  }
}

