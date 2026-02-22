import * as THREE from 'three'
import vertexShader from './shaders/fractal.vert?raw'
import fragmentShader from './shaders/fractal.frag?raw'

interface FractalUniforms {
  [uniform: string]: THREE.IUniform
  tDiffuse: THREE.IUniform<THREE.Texture | null>
  uTime: THREE.IUniform<number>
  uFrequency: THREE.IUniform<number>
  uAmplitude: THREE.IUniform<number>
  uOctaves: THREE.IUniform<number>
  uSeed: THREE.IUniform<number>
  uDisplacementScale: THREE.IUniform<number>
  uTint: THREE.IUniform<THREE.Vector3>
  uBrightness: THREE.IUniform<number>
  uBlur: THREE.IUniform<number>
  uResolution: THREE.IUniform<THREE.Vector2>
  uPanelIndex: THREE.IUniform<number>
  uTotalPanels: THREE.IUniform<number>
  uPanelOffsetX: THREE.IUniform<number>
  uPanelWidth: THREE.IUniform<number>
  uViewportWidth: THREE.IUniform<number>
  uBackgroundOffset: THREE.IUniform<THREE.Vector2>
}

export class FractalGlassMaterial extends THREE.ShaderMaterial {
  declare uniforms: FractalUniforms & { [uniform: string]: THREE.IUniform }

  constructor(
    index: number,
    totalPanels: number,
    width: number,
    height: number,
    positionX: number,
    viewportWidth: number
  ) {
    const uniforms: FractalUniforms = {
      tDiffuse: { value: null },
      uTime: { value: 0 },
      uFrequency: { value: 0.04 },
      uAmplitude: { value: 0.1 },
      uOctaves: { value: 4 },
      uSeed: { value: 50.0 },
      uDisplacementScale: { value: 3.0 },
      uTint: { value: new THREE.Vector3(1.05, 1.05, 1.1) },
      uBrightness: { value: 1.0 },
      uBlur: { value: 1.5 },
      uResolution: { value: new THREE.Vector2(width, height) },
      uPanelIndex: { value: index },
      uTotalPanels: { value: totalPanels },
      uPanelOffsetX: { value: positionX },
      uPanelWidth: { value: width },
      uViewportWidth: { value: viewportWidth },
      uBackgroundOffset: { value: new THREE.Vector2(0, 0) },
    }

    super({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
    })
  }

  setTexture(texture: THREE.Texture) {
    this.uniforms.tDiffuse.value = texture
  }

  setTime(time: number) {
    this.uniforms.uTime.value = time
  }

  setBackgroundOffset(x: number, y: number) {
    this.uniforms.uBackgroundOffset.value.set(x, y)
  }

  updateParams(params: {
    frequency?: number
    amplitude?: number
    octaves?: number
    seed?: number
    displacementScale?: number
    redTint?: number
    greenTint?: number
    blueTint?: number
    brightness?: number
    blur?: number
  }) {
    if (params.frequency !== undefined) this.uniforms.uFrequency.value = params.frequency
    if (params.amplitude !== undefined) this.uniforms.uAmplitude.value = params.amplitude
    if (params.octaves !== undefined) this.uniforms.uOctaves.value = params.octaves
    if (params.seed !== undefined) this.uniforms.uSeed.value = params.seed
    if (params.displacementScale !== undefined) this.uniforms.uDisplacementScale.value = params.displacementScale
    if (params.brightness !== undefined) this.uniforms.uBrightness.value = params.brightness
    if (params.blur !== undefined) this.uniforms.uBlur.value = params.blur
    
    if (params.redTint !== undefined || params.greenTint !== undefined || params.blueTint !== undefined) {
      this.uniforms.uTint.value.set(
        params.redTint ?? this.uniforms.uTint.value.x,
        params.greenTint ?? this.uniforms.uTint.value.y,
        params.blueTint ?? this.uniforms.uTint.value.z
      )
    }
  }
}
