import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Float, Sparkles } from '@react-three/drei'
import { useRef } from 'react'
import * as THREE from 'three'

function Cabinet({ position, color }: { position: [number, number, number]; color: string }) {
  const group = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (!group.current) {
      return
    }
    group.current.rotation.y = Math.sin(state.clock.elapsedTime + position[0]) * 0.08
  })

  return (
    <group ref={group} position={position}>
      <mesh position={[0, 0, 0]} castShadow>
        <boxGeometry args={[1.1, 2.2, 1.05]} />
        <meshStandardMaterial color="#191d31" metalness={0.5} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.45, 0.54]}>
        <planeGeometry args={[0.82, 0.56]} />
        <meshStandardMaterial color={color} emissive={new THREE.Color(color)} emissiveIntensity={2.2} />
      </mesh>
      <mesh position={[0, 1.1, 0.54]}>
        <planeGeometry args={[0.9, 0.3]} />
        <meshStandardMaterial color={color} emissive={new THREE.Color(color)} emissiveIntensity={1.5} />
      </mesh>
      <mesh position={[0, -0.3, 0.55]}>
        <planeGeometry args={[0.62, 0.18]} />
        <meshStandardMaterial color="#fef08a" emissive="#fef08a" emissiveIntensity={0.85} />
      </mesh>
    </group>
  )
}

function HeroScene() {
  return (
    <>
      <color attach="background" args={['#06070d']} />
      <fog attach="fog" args={['#06070d', 8, 20]} />
      <ambientLight intensity={0.42} />
      <spotLight position={[0, 6, 4]} angle={0.45} intensity={22} color="#4cc9ff" castShadow />
      <pointLight position={[0, 2.2, -4]} intensity={17} color="#ff4fd8" />
      <pointLight position={[-6, 2.2, -2]} intensity={13} color="#2effa9" />

      <mesh position={[0, -1.35, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 28]} />
        <meshStandardMaterial color="#090d18" roughness={0.92} metalness={0.15} />
      </mesh>

      <Float speed={1.2} rotationIntensity={0.25} floatIntensity={0.4}>
        <Cabinet position={[-3.4, -0.15, -3]} color="#20f09a" />
      </Float>
      <Float speed={1.05} rotationIntensity={0.2} floatIntensity={0.3}>
        <Cabinet position={[-1.5, -0.1, -1.6]} color="#57cfff" />
      </Float>
      <Float speed={1.4} rotationIntensity={0.28} floatIntensity={0.45}>
        <Cabinet position={[0.8, -0.15, -1.2]} color="#ff63e5" />
      </Float>
      <Float speed={1.15} rotationIntensity={0.22} floatIntensity={0.35}>
        <Cabinet position={[3.1, -0.1, -2.8]} color="#ff8b53" />
      </Float>
      <Float speed={1.45} rotationIntensity={0.26} floatIntensity={0.5}>
        <Cabinet position={[1.9, -0.15, -4.5]} color="#ffd64f" />
      </Float>

      <Sparkles count={100} scale={[16, 6, 10]} position={[0, 1.4, -2]} size={2.8} speed={0.32} />
      <Environment preset="city" />
    </>
  )
}

export function HeroHallScene() {
  return (
    <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 1.7, 5.5], fov: 48 }}>
      <HeroScene />
    </Canvas>
  )
}
