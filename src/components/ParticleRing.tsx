import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useAppStore } from '../stores/appStore'

const PARTICLE_COUNT = 2000
const RING_RADIUS = 3
const RING_THICKNESS = 0.4

// Simplex-like noise function for organic movement
function noise(x: number, y: number, z: number): number {
  const p = x * 0.5 + y * 0.3 + z * 0.2
  return Math.sin(p * 2.1) * Math.cos(p * 1.7) * Math.sin(p * 3.3) * 0.5 + 0.5
}

interface ParticleSystemProps {
  audioLevel: number
}

function ParticleSystem({ audioLevel }: ParticleSystemProps) {
  const pointsRef = useRef<THREE.Points>(null)
  const timeRef = useRef(0)

  // Create particle positions and colors
  const { positions, colors, originalPositions } = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3)
    const colors = new Float32Array(PARTICLE_COUNT * 3)
    const originalPositions = new Float32Array(PARTICLE_COUNT * 3)

    // Color palette
    const palette = [
      new THREE.Color('#4a9eff'), // blue
      new THREE.Color('#a855f7'), // purple
      new THREE.Color('#22c55e'), // green
      new THREE.Color('#f97316'), // orange
      new THREE.Color('#ec4899'), // pink
    ]

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Distribute around ring with random spread
      const angle = Math.random() * Math.PI * 2 // Random angle for organic spread
      const radiusVariation = (Math.random() - 0.5) * RING_THICKNESS * 2
      const radius = RING_RADIUS + radiusVariation

      const x = Math.cos(angle) * radius
      const y = Math.sin(angle) * radius
      const z = 0 // Flat on XY plane

      positions[i * 3] = x
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = z

      // Store original angle and radius offset for animation
      originalPositions[i * 3] = angle // Store angle
      originalPositions[i * 3 + 1] = radiusVariation // Store radius offset
      originalPositions[i * 3 + 2] = 0

      // Random color from palette
      const color = palette[Math.floor(Math.random() * palette.length)]
      colors[i * 3] = color.r
      colors[i * 3 + 1] = color.g
      colors[i * 3 + 2] = color.b
    }

    return { positions, colors, originalPositions }
  }, [])

  useFrame((_, delta) => {
    if (!pointsRef.current) return

    timeRef.current += delta
    const time = timeRef.current
    const positionArray = pointsRef.current.geometry.attributes.position.array as Float32Array

    // Radial pulse based on audio level
    const pulseIntensity = 0.2 + audioLevel * 0.6 // How much the ring breathes in/out
    const pulseSpeed = 1.5 + audioLevel * 2

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const angle = originalPositions[i * 3] // Stored angle
      const radiusOffset = originalPositions[i * 3 + 1] // Stored radius variation

      // Radial pulse waves traveling around the ring
      const wave1 = Math.sin(angle * 3 + time * pulseSpeed) * 0.4
      const wave2 = Math.sin(angle * 5 - time * pulseSpeed * 0.8) * 0.25
      const radialPulse = (wave1 + wave2) * pulseIntensity

      // Final radius: base + particle's random offset + pulse
      const finalRadius = RING_RADIUS + radiusOffset + radialPulse

      // Position particle
      positionArray[i * 3] = Math.cos(angle) * finalRadius
      positionArray[i * 3 + 1] = Math.sin(angle) * finalRadius
      positionArray[i * 3 + 2] = 0
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true
    pointsRef.current.rotation.z += delta * 0.08
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={PARTICLE_COUNT}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={PARTICLE_COUNT}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.03}
        vertexColors
        transparent
        opacity={0.8}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

interface ParticleRingProps {
  className?: string
}

export function ParticleRing({ className = '' }: ParticleRingProps) {
  const audioLevel = useAppStore((state) => state.audioLevel)

  return (
    <div className={`w-full h-full ${className}`}>
      <Canvas
        camera={{ position: [0, 0, 8], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.5} />
        <ParticleSystem audioLevel={audioLevel} />
      </Canvas>
    </div>
  )
}
