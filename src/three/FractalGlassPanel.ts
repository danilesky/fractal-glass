import * as THREE from 'three'
import { FractalGlassMaterial } from './FractalGlassMaterial'

export class FractalGlassPanel {
  public mesh: THREE.Mesh
  public material: FractalGlassMaterial

  constructor(index: number, totalPanels: number, width: number, height: number, positionX: number, viewportWidth: number) {
    this.material = new FractalGlassMaterial(
      index,
      totalPanels,
      width,
      height,
      positionX,
      viewportWidth
    )

    const geometry = new THREE.PlaneGeometry(width, height, 1, 1)
    this.mesh = new THREE.Mesh(geometry, this.material)
    this.mesh.userData.panelIndex = index
  }

  public dispose() {
    this.mesh.geometry.dispose()
    this.material.dispose()
  }
}

