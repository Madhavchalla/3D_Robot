import React, { useRef, useEffect, useState } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import { useGLTF, useFBX } from '@react-three/drei'
import { ColladaLoader } from 'three/examples/jsm/loaders/ColladaLoader.js'
import * as THREE from 'three'

// 1. Sentinel Static Subcomponent
function SentinelStaticModel({ visible, base, ...props }) {
  const group = useRef()
  const activeScene = base.scene
  const [transform, setTransform] = useState({ scale: [5, 5, 5], primitivePosition: [0, -0.4, 0] })

  // Initialize: Traverse scene (hiding rig guides and configuring shadows/materials) and calculate scale offsets once on load
  useEffect(() => {
    if (activeScene) {
      activeScene.traverse((child) => {
        const name = (child.name || '').toLowerCase()
        const keywords = ['plane', 'circle', 'grid', 'curve', 'path', 'helper', 'target', 'rig', 'ctrl', 'control', 'empty', 'geometry_0.001']
        const isHelper = keywords.some(k => name.includes(k)) || child.type === 'LineLoop' || child.type === 'Line' || child.name === 'Grid'
        if (isHelper) {
          child.visible = false
        } else if (child.isMesh) {
          child.castShadow = true
          child.receiveShadow = true
          if (child.material) {
            child.material.roughness = 0.6
            child.material.metalness = 0.5
          }
        }
      })

      activeScene.updateMatrixWorld(true)
      const box = new THREE.Box3().setFromObject(activeScene)
      const center = new THREE.Vector3()
      box.getCenter(center)
      const size = new THREE.Vector3()
      box.getSize(size)

      const targetHeight = 2.05
      const currentHeight = size.y || 1
      let s = targetHeight / currentHeight

      // Bulletproof Fallbacks to prevent NaN / 0 scale issues
      if (isNaN(s) || !isFinite(s) || s <= 0) {
        s = 2.0 // Sentinel static scale fallback (s * 2.5 = 5.0)
      }

      let px = -center.x
      let py = -box.min.y
      let pz = -center.z
      if (isNaN(px) || !isFinite(px)) px = 0
      if (isNaN(py) || !isFinite(py)) py = -0.4
      if (isNaN(pz) || !isFinite(pz)) pz = 0

      setTransform({
        scale: [s * 2.5, s * 2.5, s * 2.5],
        primitivePosition: [px, py, pz]
      })
    }
  }, [activeScene])

  // Float oscillation animation in frame loop
  useFrame((state) => {
    if (group.current && visible) {
      const t = state.clock.elapsedTime
      group.current.position.y = Math.sin(t * 0.72) * 0.04
    }
  })

  if (!activeScene) return null

  return (
    <group ref={group} visible={visible} {...props} dispose={null}>
      <group name="Scene">
        <group name="Armature" position={[0, -1.8, 0]} scale={transform.scale}>
          <group position={transform.primitivePosition}>
            <primitive object={activeScene} />
          </group>
        </group>
      </group>
    </group>
  )
}

// 2. Sentinel Flairy Subcomponent
function SentinelFlairyModel({ visible, animSpeed, isPaused, ...props }) {
  const group = useRef()
  const mixerRef = useRef(null)
  const helpersRef = useRef([])
  const [transform, setTransform] = useState({ scale: [5, 5, 5], primitivePosition: [0, -0.4, 0] })

  const flairy = useGLTF('/models/flairy.glb')
  const activeScene = flairy.scene

  // Initialize: Traverse scene (identifying helpers and configuring shadows/materials) and calculate scale offsets once on load
  useEffect(() => {
    const helpers = []
    if (activeScene) {
      activeScene.traverse((child) => {
        const name = (child.name || '').toLowerCase()
        const keywords = ['plane', 'circle', 'grid', 'curve', 'path', 'helper', 'target', 'rig', 'ctrl', 'control', 'empty', 'geometry_0.001']
        const isHelper = keywords.some(k => name.includes(k)) || child.type === 'LineLoop' || child.type === 'Line' || child.name === 'Grid'
        if (isHelper) {
          child.visible = false
          helpers.push(child)
        } else if (child.isMesh) {
          child.castShadow = true
          child.receiveShadow = true
          if (child.material) {
            child.material.roughness = 0.6
            child.material.metalness = 0.5
          }
        }
      })

      activeScene.updateMatrixWorld(true)
      const box = new THREE.Box3().setFromObject(activeScene)
      const center = new THREE.Vector3()
      box.getCenter(center)
      const size = new THREE.Vector3()
      box.getSize(size)

      const targetHeight = 2.05
      const currentHeight = size.y || 1
      let s = targetHeight / currentHeight

      // Bulletproof Fallbacks to prevent NaN / 0 scale issues
      if (isNaN(s) || !isFinite(s) || s <= 0) {
        s = 1.66 // Sentinel flairy scale fallback (s * 3.0 = 5.0)
      }

      let px = -center.x
      let py = -box.min.y
      let pz = -center.z
      if (isNaN(px) || !isFinite(px)) px = 0
      if (isNaN(py) || !isFinite(py)) py = -0.4
      if (isNaN(pz) || !isFinite(pz)) pz = 0

      setTransform({
        scale: [s * 3, s * 3, s * 3],
        primitivePosition: [px, py, pz]
      })
    }
    helpersRef.current = helpers
  }, [activeScene])

  // Manage animation state and playbacks
  useEffect(() => {
    if (!activeScene) return
    const mixer = new THREE.AnimationMixer(activeScene)
    mixerRef.current = mixer

    let clip = null
    if (flairy.animations.length > 0) {
      clip = flairy.animations[0]
    }

    let action = null
    if (clip) {
      action = mixer.clipAction(clip)
      action.reset().fadeIn(0.3)
      if (isPaused || !visible) {
        action.paused = true
      } else {
        action.paused = false
        action.play()
      }
    }

    mixer.timeScale = (isPaused || !visible) ? 0 : animSpeed

    return () => {
      mixer.stopAllAction()
      mixerRef.current = null
    }
  }, [activeScene, visible])

  // Manage speed / pause updates dynamically
  useEffect(() => {
    const mixer = mixerRef.current
    if (mixer) {
      mixer.timeScale = (isPaused || !visible) ? 0 : animSpeed
    }
  }, [animSpeed, isPaused, visible])

  // Animation mixer ticks and helper visibility enforcement loop
  useFrame((state, delta) => {
    if (mixerRef.current && visible) {
      mixerRef.current.update(delta)
    }
    if (visible) {
      helpersRef.current.forEach((child) => { child.visible = false })
    }
    if (group.current && visible) {
      const t = state.clock.elapsedTime
      group.current.position.y = Math.sin(t * 0.72) * 0.04
    }
  })

  if (!activeScene) return null

  return (
    <group ref={group} visible={visible} {...props} dispose={null}>
      <group name="Scene">
        <group name="Armature" position={[0, -3.8, 0]} scale={transform.scale}>
          <group position={transform.primitivePosition}>
            <primitive object={activeScene} />
          </group>
        </group>
      </group>
    </group>
  )
}

// 3. Sentinel Hiphop Subcomponent
function SentinelHiphopModel({ visible, animSpeed, isPaused, ...props }) {
  const group = useRef()
  const mixerRef = useRef(null)
  const helpersRef = useRef([])
  const [transform, setTransform] = useState({ scale: [5, 5, 5], primitivePosition: [0, -0.4, 0] })

  const hiphop = useGLTF('/models/hiphop.glb')
  const activeScene = hiphop.scene

  // Initialize: Traverse scene (identifying helpers and configuring shadows/materials) and calculate scale offsets once on load
  useEffect(() => {
    const helpers = []
    if (activeScene) {
      activeScene.traverse((child) => {
        const name = (child.name || '').toLowerCase()
        const keywords = ['plane', 'circle', 'grid', 'curve', 'path', 'helper', 'target', 'rig', 'ctrl', 'control', 'empty', 'geometry_0.001']
        const isHelper = keywords.some(k => name.includes(k)) || child.type === 'LineLoop' || child.type === 'Line' || child.name === 'Grid'
        if (isHelper) {
          child.visible = false
          helpers.push(child)
        } else if (child.isMesh) {
          child.castShadow = true
          child.receiveShadow = true
          if (child.material) {
            child.material.roughness = 0.6
            child.material.metalness = 0.5
          }
        }
      })

      activeScene.updateMatrixWorld(true)
      const box = new THREE.Box3().setFromObject(activeScene)
      const center = new THREE.Vector3()
      box.getCenter(center)
      const size = new THREE.Vector3()
      box.getSize(size)

      const targetHeight = 2.05
      const currentHeight = size.y || 1
      let s = targetHeight / currentHeight

      // Bulletproof Fallbacks to prevent NaN / 0 scale issues
      if (isNaN(s) || !isFinite(s) || s <= 0) {
        s = 2.5 // Sentinel hiphop scale fallback (s * 2.0 = 5.0)
      }

      let px = -center.x
      let py = -box.min.y
      let pz = -center.z
      if (isNaN(px) || !isFinite(px)) px = 0
      if (isNaN(py) || !isFinite(py)) py = -0.4
      if (isNaN(pz) || !isFinite(pz)) pz = 0

      setTransform({
        scale: [s * 2.0, s * 2.0, s * 2.0],
        primitivePosition: [px, py, pz]
      })
    }
    helpersRef.current = helpers
  }, [activeScene])

  useEffect(() => {
    if (!activeScene) return
    const mixer = new THREE.AnimationMixer(activeScene)
    mixerRef.current = mixer

    let clip = null
    if (hiphop.animations.length > 0) {
      clip = hiphop.animations[0]
    }

    let action = null
    if (clip) {
      action = mixer.clipAction(clip)
      action.reset().fadeIn(0.3)
      if (isPaused || !visible) {
        action.paused = true
      } else {
        action.paused = false
        action.play()
      }
    }

    mixer.timeScale = (isPaused || !visible) ? 0 : animSpeed

    return () => {
      mixer.stopAllAction()
      mixerRef.current = null
    }
  }, [activeScene, visible])

  useEffect(() => {
    const mixer = mixerRef.current
    if (mixer) {
      mixer.timeScale = (isPaused || !visible) ? 0 : animSpeed
    }
  }, [animSpeed, isPaused, visible])

  useFrame((state, delta) => {
    if (mixerRef.current && visible) {
      mixerRef.current.update(delta)
    }
    if (visible) {
      helpersRef.current.forEach((child) => { child.visible = false })
    }
    if (group.current && visible) {
      const t = state.clock.elapsedTime
      group.current.position.y = Math.sin(t * 0.72) * 0.04
    }
  })

  if (!activeScene) return null

  return (
    <group ref={group} visible={visible} {...props} dispose={null}>
      <group name="Scene">
        <group name="Armature" position={[0, -3.45, 0]} scale={transform.scale}>
          <group position={transform.primitivePosition}>
            <primitive object={activeScene} />
          </group>
        </group>
      </group>
    </group>
  )
}

// Master Sentinel component routing to static / flairy / hiphop loaders on-demand
function SentinelModel({ visible, currentStyle = 'static', animSpeed, isPaused, ...props }) {
  const base = useGLTF('/models/robot.glb')

  return (
    <group visible={visible}>
      <SentinelStaticModel visible={currentStyle === 'static'} base={base} {...props} />
      <SentinelFlairyModel visible={currentStyle === 'flairy'} animSpeed={animSpeed} isPaused={isPaused} {...props} />
      <SentinelHiphopModel visible={currentStyle === 'hiphop'} animSpeed={animSpeed} isPaused={isPaused} {...props} />
    </group>
  )
}

// 4. Stormtrooper Agent Subcomponent
function StormtrooperModel({ visible, animSpeed, isPaused, ...props }) {
  const group = useRef()
  const mixerRef = useRef(null)
  const helpersRef = useRef([])
  const [transform, setTransform] = useState({ scale: [0.6, 0.6, 0.6], primitivePosition: [0, -1.0, 0] })

  const collada = useLoader(ColladaLoader, '/models/collada/stormtrooper/stormtrooper.dae')
  const activeScene = collada.scene

  // Initialize: Traverse scene (identifying helpers and configuring shadows/materials) and calculate scale offsets once on load
  useEffect(() => {
    const helpers = []
    if (activeScene) {
      activeScene.traverse((child) => {
        const name = (child.name || '').toLowerCase()
        const keywords = ['plane', 'circle', 'grid', 'curve', 'path', 'helper', 'target', 'rig', 'ctrl', 'control', 'empty', 'geometry_0.001']
        const isHelper = keywords.some(keyword => name.includes(keyword)) ||
                         child.type === 'LineLoop' ||
                         child.type === 'Line' ||
                         child.name === 'Grid'
        if (isHelper) {
          child.visible = false
          helpers.push(child)
        } else if (child.isMesh) {
          child.castShadow = true
          child.receiveShadow = true
          if (child.material) {
            child.material.roughness = 0.6
            child.material.metalness = 0.5
          }
        }
      })

      activeScene.updateMatrixWorld(true)
      const box = new THREE.Box3().setFromObject(activeScene)
      const center = new THREE.Vector3()
      box.getCenter(center)
      const size = new THREE.Vector3()
      box.getSize(size)

      const targetHeight = 1.95
      const currentHeight = size.y || 1
      let s = targetHeight / currentHeight

      // Bulletproof Fallbacks to prevent NaN / 0 scale issues
      if (isNaN(s) || !isFinite(s) || s <= 0) {
        s = 0.2 // Stormtrooper scale fallback (s * 3.0 = 0.6)
      }

      let px = -center.x
      let py = -box.min.y
      let pz = -center.z
      if (isNaN(px) || !isFinite(px)) px = 0
      if (isNaN(py) || !isFinite(py)) py = -1.0
      if (isNaN(pz) || !isFinite(pz)) pz = 0

      setTransform({
        scale: [s * 3, s * 3, s * 3],
        primitivePosition: [px, py, pz]
      })
    }
    helpersRef.current = helpers
  }, [activeScene])

  useEffect(() => {
    if (!activeScene) return
    const mixer = new THREE.AnimationMixer(activeScene)
    mixerRef.current = mixer

    let clip = null
    if (collada.animations.length > 0) {
      clip = collada.animations[0]
    }

    let action = null
    if (clip) {
      action = mixer.clipAction(clip)
      action.reset().fadeIn(0.3)
      if (isPaused || !visible) {
        action.paused = true
      } else {
        action.paused = false
        action.play()
      }
    }

    mixer.timeScale = (isPaused || !visible) ? 0 : animSpeed

    return () => {
      mixer.stopAllAction()
      mixerRef.current = null
    }
  }, [activeScene, visible])

  useEffect(() => {
    const mixer = mixerRef.current
    if (mixer) {
      mixer.timeScale = (isPaused || !visible) ? 0 : animSpeed
    }
  }, [animSpeed, isPaused, visible])

  useFrame((state, delta) => {
    if (mixerRef.current && visible) {
      mixerRef.current.update(delta)
    }
    if (visible) {
      helpersRef.current.forEach((child) => { child.visible = false })
    }
    if (group.current && visible) {
      const t = state.clock.elapsedTime
      group.current.position.y = Math.sin(t * 0.72) * 0.04
    }
  })

  if (!activeScene) return null

  return (
    <group ref={group} visible={visible} {...props} dispose={null}>
      <group name="Scene">
        <group name="Armature" position={[0, -2.0, 0]} scale={transform.scale} rotation={[0, Math.PI, 0]}>
          <group position={transform.primitivePosition}>
            <primitive object={activeScene} />
          </group>
        </group>
      </group>
    </group>
  )
}

// 5. Samba Protocol Subcomponent
function SambaModel({ visible, animSpeed, isPaused, ...props }) {
  const group = useRef()
  const mixerRef = useRef(null)
  const helpersRef = useRef([])
  const [transform, setTransform] = useState({ scale: [0.009, 0.009, 0.009], primitivePosition: [0, -1.0, 0] })

  const fbx = useFBX('/models/fbx/Samba Dancing.fbx')
  const activeScene = fbx

  // Initialize: Traverse scene (identifying helpers and configuring shadows/materials) and calculate scale offsets once on load
  useEffect(() => {
    const helpers = []
    if (activeScene) {
      activeScene.traverse((child) => {
        const name = (child.name || '').toLowerCase()
        const keywords = ['plane', 'circle', 'grid', 'curve', 'path', 'helper', 'target', 'rig', 'ctrl', 'control', 'empty', 'geometry_0.001']
        const isHelper = keywords.some(keyword => name.includes(keyword)) ||
                         child.type === 'LineLoop' ||
                         child.type === 'Line' ||
                         child.name === 'Grid'
        if (isHelper) {
          child.visible = false
          helpers.push(child)
        } else if (child.isMesh) {
          child.castShadow = true
          child.receiveShadow = true
          if (child.material) {
            child.material.roughness = 0.6
            child.material.metalness = 0.5
          }
        }
      })

      activeScene.updateMatrixWorld(true)
      const box = new THREE.Box3().setFromObject(activeScene)
      const center = new THREE.Vector3()
      box.getCenter(center)
      const size = new THREE.Vector3()
      box.getSize(size)

      const targetHeight = 1.65
      const currentHeight = size.y || 1
      let s = targetHeight / currentHeight

      // Bulletproof Fallbacks to prevent NaN / 0 scale issues
      if (isNaN(s) || !isFinite(s) || s <= 0) {
        s = 0.003 // Samba scale fallback (s * 3.0 = 0.009)
      }

      let px = -center.x
      let py = -box.min.y
      let pz = -center.z
      if (isNaN(px) || !isFinite(px)) px = 0
      if (isNaN(py) || !isFinite(py)) py = -1.0
      if (isNaN(pz) || !isFinite(pz)) pz = 0

      setTransform({
        scale: [s * 3, s * 3, s * 3],
        primitivePosition: [px, py, pz]
      })
    }
    helpersRef.current = helpers
  }, [activeScene])

  useEffect(() => {
    if (!activeScene) return
    const mixer = new THREE.AnimationMixer(activeScene)
    mixerRef.current = mixer

    let clip = null
    if (fbx.animations.length > 0) {
      clip = fbx.animations[0]
    }

    let action = null
    if (clip) {
      action = mixer.clipAction(clip)
      action.reset().fadeIn(0.3)
      if (isPaused || !visible) {
        action.paused = true
      } else {
        action.paused = false
        action.play()
      }
    }

    mixer.timeScale = (isPaused || !visible) ? 0 : animSpeed

    return () => {
      mixer.stopAllAction()
      mixerRef.current = null
    }
  }, [activeScene, visible])

  useEffect(() => {
    const mixer = mixerRef.current
    if (mixer) {
      mixer.timeScale = (isPaused || !visible) ? 0 : animSpeed
    }
  }, [animSpeed, isPaused, visible])

  useFrame((state, delta) => {
    if (mixerRef.current && visible) {
      mixerRef.current.update(delta)
    }
    if (visible) {
      helpersRef.current.forEach((child) => { child.visible = false })
    }
    if (group.current && visible) {
      const t = state.clock.elapsedTime
      group.current.position.y = Math.sin(t * 0.72) * 0.04
    }
  })

  if (!activeScene) return null

  return (
    <group ref={group} visible={visible} {...props} dispose={null}>
      <group name="Scene">
        <group name="Armature" position={[0, -1.8, 0]} scale={transform.scale}>
          <group position={transform.primitivePosition}>
            <primitive object={activeScene} />
          </group>
        </group>
      </group>
    </group>
  )
}

// Master component directing lazy-loaded elements based on selection state, swapping instantly via visibility
export function RobotModel({ activeRobot = 'sentinel', currentStyle = 'static', animSpeed = 1, isPaused = false, ...props }) {
  return (
    <group {...props}>
      <SentinelModel
        visible={activeRobot === 'sentinel'}
        currentStyle={currentStyle}
        animSpeed={animSpeed}
        isPaused={isPaused}
      />
      <StormtrooperModel
        visible={activeRobot === 'stormtrooper'}
        animSpeed={animSpeed}
        isPaused={isPaused}
      />
      <SambaModel
        visible={activeRobot === 'samba'}
        animSpeed={animSpeed}
        isPaused={isPaused}
      />
    </group>
  )
}

// Preload all assets on startup to avoid any loading screen interrupts during click interactions
useGLTF.preload('/models/robot.glb')
useGLTF.preload('/models/flairy.glb')
useGLTF.preload('/models/hiphop.glb')
useLoader.preload(ColladaLoader, '/models/collada/stormtrooper/stormtrooper.dae')
useFBX.preload('/models/fbx/Samba Dancing.fbx')
