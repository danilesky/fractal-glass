# Fractal Glass Effect

A high-performance fractal glass effect with two implementations: SVG filters and Three.js.

## Installation

```bash
pnpm install
```

## Development

```bash
pnpm run dev
```

## Build

```bash
pnpm run build
```

## Preview Production Build

```bash
pnpm run preview
```

## Implementation Details

### SVG Version
- Uses SVG filter primitives (feTurbulence, feDisplacementMap)
- Lightweight and compatible with all modern browsers
- CSS backdrop-filter for glass effect
- DOM-based panel system

### Three.js Version
- Custom GLSL shaders with Fractional Brownian Motion (FBM)
- WebGL-accelerated rendering
- Orthographic camera for 2D-like projection
- Instance-based panel system
- Real-time shader uniforms updates

## Browser Support

- Modern browsers with WebGL support (Chrome, Firefox, Safari, Edge)
- SVG filters require backdrop-filter support for optimal visuals

## License

MIT

