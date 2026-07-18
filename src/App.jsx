import React, { useState, useRef, useEffect, Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, ContactShadows, OrbitControls, useProgress } from '@react-three/drei'
import { RobotModel } from './RobotModel'
import './App.css'

function LoaderOverlay() {
  const { active, progress } = useProgress()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (active) {
      setVisible(true)
    } else {
      const timer = setTimeout(() => setVisible(false), 500)
      return () => clearTimeout(timer)
    }
  }, [active])

  if (!visible) return null

  return (
    <div className="loader-container" style={{ transition: 'opacity 0.5s ease', opacity: active ? 1 : 0 }}>
      <div className="loader-box">
        <div className="loader-spinner" />
        <p className="loader-text">Decrypting Synaptic Data... {Math.round(progress)}%</p>
        <div className="loader-bar-bg">
          <div className="loader-bar" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [activeRobot, setActiveRobot] = useState('sentinel')
  const [style, setStyle] = useState('static') // static, flairy, hiphop (for sentinel)
  const [animSpeed, setAnimSpeed] = useState(1.0)
  const [isPaused, setIsPaused] = useState(false)
  const [lightPreset, setLightPreset] = useState('neon-blue')
  const [isAutoRotating, setIsAutoRotating] = useState(true)
  const [isMuted, setIsMuted] = useState(true)

  // Telemetry state
  const [fps, setFps] = useState(60.0)
  const [coreTemp, setCoreTemp] = useState(41.2)
  const [powerCell, setPowerCell] = useState(99)
  const [aiSync, setAiSync] = useState(98.4)

  // Responsive mobile drawer states
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(false)
  const [rightSidebarOpen, setRightSidebarOpen] = useState(false)

  const [logs, setLogs] = useState([
    'SYSTEM INITIALIZED // NEURAL LINK STABLE',
    'DECRYPTING HARDWARE SIGNATURES...',
    'CYBER Sentinel protocol: READY.',
    'Awaiting protocol execution command...'
  ])

  // Web Audio Context & Synth Loop References
  const audioCtxRef = useRef(null)
  const synthIntervalRef = useRef(null)

  // Visualizer Heights Animation State
  const [visualizerHeights, setVisualizerHeights] = useState(new Array(12).fill(10))

  // Simulate Telemetry Values
  useEffect(() => {
    const fpsInterval = setInterval(() => {
      setFps(Number((58.5 + Math.random() * 2.0).toFixed(1)))
    }, 1000)

    const tempInterval = setInterval(() => {
      setCoreTemp(Number((40.5 + Math.sin(Date.now() * 0.001) * 1.5 + Math.random() * 0.4).toFixed(1)))
    }, 2000)

    const cellInterval = setInterval(() => {
      setPowerCell((prev) => (prev > 15 ? prev - 1 : 99))
    }, 60000)

    const syncInterval = setInterval(() => {
      setAiSync(Number((97.8 + Math.sin(Date.now() * 0.0005) * 1.2 + Math.random() * 0.2).toFixed(1)))
    }, 3000)

    return () => {
      clearInterval(fpsInterval)
      clearInterval(tempInterval)
      clearInterval(cellInterval)
      clearInterval(syncInterval)
    }
  }, [])

  // Dynamic Terminal Logs
  useEffect(() => {
    const diagnosticMsgs = [
      'Recalibrating kinetic servo actuators...',
      'Buffer sync complete. Frames aligned.',
      'Stage light frequency aligned with active module.',
      'Analysing motion style vectors...',
      'GPU cache purged: Sync speed nominal.',
      'Synapse link strength index: High.',
      'Thermal status check: Stabilised.',
      'Holographic emitter grid: Refreshing...',
      'Scanning mesh vertex shaders...',
      'System heartbeat: OK.'
    ]

    const interval = setInterval(() => {
      const randomMsg = diagnosticMsgs[Math.floor(Math.random() * diagnosticMsgs.length)]
      const timestamp = new Date().toLocaleTimeString()
      setLogs((prev) => [`[${timestamp}] ${randomMsg}`, ...prev.slice(0, 7)])
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  // Audio Visualizer loop
  useEffect(() => {
    let animFrame
    const updateVisuals = () => {
      setVisualizerHeights((prev) =>
        prev.map(() => {
          if (isMuted) {
            // Quiet mode pulse
            return 8 + Math.sin(Date.now() * 0.005 + Math.random() * 0.1) * 4
          } else {
            // Loud mode bounce
            return 15 + Math.random() * 85
          }
        })
      )
      animFrame = requestAnimationFrame(updateVisuals)
    }
    animFrame = requestAnimationFrame(updateVisuals)
    return () => cancelAnimationFrame(animFrame)
  }, [isMuted])

  // Handle unmute / mute and synth play
  const handleToggleSound = () => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      audioCtxRef.current = new AudioCtx()
    }

    if (isMuted) {
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume()
      }
      setIsMuted(false)
      startSynthBeat()
      setLogs((prev) => [`[${new Date().toLocaleTimeString()}] AUDIO MODULE: ENABLED`, ...prev.slice(0, 7)])
    } else {
      setIsMuted(true)
      stopSynthBeat()
      setLogs((prev) => [`[${new Date().toLocaleTimeString()}] AUDIO MODULE: OFF`, ...prev.slice(0, 7)])
    }
  }

  const startSynthBeat = () => {
    const ctx = audioCtxRef.current
    if (!ctx) return

    let beat = 0
    synthIntervalRef.current = setInterval(() => {
      if (ctx.state === 'suspended') return
      const now = ctx.currentTime

      // 1. Kick drum oscillator
      const kickOsc = ctx.createOscillator()
      const kickGain = ctx.createGain()
      kickOsc.connect(kickGain)
      kickGain.connect(ctx.destination)
      kickOsc.frequency.setValueAtTime(100, now)
      kickOsc.frequency.exponentialRampToValueAtTime(0.01, now + 0.28)
      kickGain.gain.setValueAtTime(0.28, now)
      kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28)
      kickOsc.start(now)
      kickOsc.stop(now + 0.28)

      // 2. Cyber Hats on off-beats
      if (beat % 2 === 1) {
        const bufferSize = ctx.sampleRate * 0.04
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
        const data = buffer.getChannelData(0)
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1
        }
        const source = ctx.createBufferSource()
        source.buffer = buffer

        const filter = ctx.createBiquadFilter()
        filter.type = 'highpass'
        filter.frequency.value = 8000

        const hatGain = ctx.createGain()
        hatGain.gain.setValueAtTime(0.03, now)
        hatGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04)

        source.connect(filter)
        filter.connect(hatGain)
        hatGain.connect(ctx.destination)
        source.start(now)
        source.stop(now + 0.04)
      }

      // 3. Synth Arpeggiator Chord notes
      if (beat === 0 || beat === 4) {
        const synthOsc = ctx.createOscillator()
        const synthGain = ctx.createGain()
        synthOsc.type = 'sawtooth'

        // Alternate chord notes
        const freq = beat === 0 ? 110 : 130 // A2 and C3 root
        synthOsc.frequency.setValueAtTime(freq, now)

        const filter = ctx.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.value = 900

        synthOsc.connect(filter)
        filter.connect(synthGain)
        synthGain.connect(ctx.destination)

        synthGain.gain.setValueAtTime(0.05, now)
        synthGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38)
        synthOsc.start(now)
        synthOsc.stop(now + 0.38)
      }

      beat = (beat + 1) % 8
    }, 280)
  }

  const stopSynthBeat = () => {
    if (synthIntervalRef.current) {
      clearInterval(synthIntervalRef.current)
      synthIntervalRef.current = null
    }
  }

  // Cleanup audio
  useEffect(() => {
    return () => {
      stopSynthBeat()
      if (audioCtxRef.current) {
        audioCtxRef.current.close()
      }
    }
  }, [])

  // Lighting parameters based on preset
  const presetColors = {
    'neon-blue': {
      spot: '#00f0ff',
      fill: '#1e3a8a',
      light2: '#60a5fa',
      accent: '#00f0ff'
    },
    'cyber-purple': {
      spot: '#bd00ff',
      fill: '#581c87',
      light2: '#ec4899',
      accent: '#bd00ff'
    },
    'matrix-green': {
      spot: '#39ff14',
      fill: '#064e3b',
      light2: '#10b981',
      accent: '#39ff14'
    },
    'neon-pink': {
      spot: '#ff007f',
      fill: '#500724',
      light2: '#f43f5e',
      accent: '#ff007f'
    },
    'neo-red': {
      spot: '#ff003c',
      fill: '#7f1d1d',
      light2: '#f97316',
      accent: '#ff003c'
    }
  }

  const currentColors = presetColors[lightPreset] || presetColors['neon-blue']

  // Handle active robot swapping logs
  const selectRobot = (robotName) => {
    setActiveRobot(robotName)
    if (robotName === 'sentinel') {
      setStyle('static')
    }
    const label = robotName === 'sentinel' ? 'CYBER SENTINEL' : robotName === 'stormtrooper' ? 'STORMTROOPER AGENT' : 'SAMBA PROTOCOL'
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] SWAPPING CORE STREAM: ${label}`, ...prev.slice(0, 7)])
  }

  return (
    <div className="app-container">
      <div className="scan-line" />
      <div className="grid-overlay" />

      {/* Main HUD Overlays */}
      <div className="dashboard-hud">
        {/* Top Header */}
        <header className="hud-header">
          <div className="header-left">
            <button 
              className={`hud-mobile-toggle left ${leftSidebarOpen ? 'active' : ''}`}
              onClick={() => {
                setLeftSidebarOpen(!leftSidebarOpen);
                setRightSidebarOpen(false); // Close right if left is opened
              }}
            >
              {leftSidebarOpen ? '✕ CLOSE' : '☰ DATA'}
            </button>
            <h2 className="showroom-title">ROBOTIC CHASSIS SHOWROOM</h2>
          </div>
          <div className="header-center hud-logo">
            CYBERNETIC STAGE <span>V1.0</span>
          </div>
          <div className="header-right hud-sys-status">
            <div className="status-indicator desktop-only">
              <div className="status-dot" />
              NEURAL SENSOR: ONLINE
            </div>
            <div className="status-indicator desktop-only">
              SYNC RATE: {aiSync}%
            </div>
            <button 
              className={`hud-mobile-toggle right ${rightSidebarOpen ? 'active' : ''}`}
              onClick={() => {
                setRightSidebarOpen(!rightSidebarOpen);
                setLeftSidebarOpen(false); // Close left if right is opened
              }}
            >
              {rightSidebarOpen ? '✕ CLOSE' : 'CTRL ⚙'}
            </button>
          </div>
        </header>

        {/* Left Control Sidebar */}
        <aside className={`hud-sidebar-left hud-panel ${leftSidebarOpen ? 'open' : ''}`}>
          <div className="panel-section">
            <h3 className="section-title">System Overview</h3>
            <div className="system-overview-text">
              A futuristic command center console designed to monitor, control, and showcase 3D robotic constructs as if they are physical machines loading on a holographic projection platform.
            </div>
          </div>

          <div className="panel-section">
            <h3 className="section-title">Telemetry Diagnostics</h3>
            <div className="telemetry-grid">
              <div className="telemetry-card">
                <span className="telemetry-label">Frame Rate</span>
                <span className="telemetry-value">{fps} FPS</span>
              </div>
              <div className="telemetry-card">
                <span className="telemetry-label">Core Temp</span>
                <span className="telemetry-value alert">{coreTemp}°C</span>
              </div>
              <div className="telemetry-card">
                <span className="telemetry-label">Battery Cells</span>
                <span className="telemetry-value">{powerCell}%</span>
                <div className="hud-progress-container">
                  <div className="hud-progress-fill" style={{ width: `${powerCell}%` }} />
                </div>
              </div>
              <div className="telemetry-card">
                <span className="telemetry-label">Signal Blending</span>
                <span className="telemetry-value">{aiSync}%</span>
                <div className="hud-progress-container">
                  <div className="hud-progress-fill green" style={{ width: `${aiSync}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="panel-section">
            <h3 className="section-title">Cybernetic Feed</h3>
            <div className="terminal-box">
              {logs.map((log, index) => {
                let logClass = ''
                if (log.includes('SWAPPING') || log.includes('STABLE') || log.includes('ENABLED')) logClass = 'success'
                if (log.includes('OFF') || log.includes('REGULATORS')) logClass = 'warn'
                return (
                  <div key={index} className={`terminal-line ${logClass}`}>
                    {log}
                  </div>
                )
              })}
            </div>
          </div>

          <div className="panel-section">
            <h3 className="section-title">Environmental Presets</h3>
            <div className="light-preset-grid">
              <button
                className={`light-btn neon-blue ${lightPreset === 'neon-blue' ? 'active' : ''}`}
                onClick={() => setLightPreset('neon-blue')}
                title="Aqua Hologram"
              />
              <button
                className={`light-btn cyber-purple ${lightPreset === 'cyber-purple' ? 'active' : ''}`}
                onClick={() => setLightPreset('cyber-purple')}
                title="Glitch Purple"
              />
              <button
                className={`light-btn matrix-green ${lightPreset === 'matrix-green' ? 'active' : ''}`}
                onClick={() => setLightPreset('matrix-green')}
                title="Matrix Grid"
              />
              <button
                className={`light-btn neo-red ${lightPreset === 'neo-red' ? 'active' : ''}`}
                onClick={() => setLightPreset('neo-red')}
                title="Hyper Red"
              />
            </div>
          </div>
        </aside>

        {/* Right Configuration Sidebar */}
        <aside className={`hud-sidebar-right hud-panel ${rightSidebarOpen ? 'open' : ''}`}>
          <div className="panel-section">
            <h3 className="section-title">Decrypt Construct</h3>
            <div className="robot-selection-list">
              <button
                className={`robot-select-btn ${activeRobot === 'sentinel' ? 'active' : ''}`}
                onClick={() => selectRobot('sentinel')}
              >
                <span className="robot-btn-avatar">🛡️</span>
                <div className="robot-btn-details">
                  <span className="robot-btn-title">Cyber Sentinel</span>
                  <span className="robot-btn-sub">GLB Base / Multi-Motion</span>
                </div>
              </button>
              <button
                className={`robot-select-btn ${activeRobot === 'stormtrooper' ? 'active' : ''}`}
                onClick={() => selectRobot('stormtrooper')}
              >
                <span className="robot-btn-avatar">⚔️</span>
                <div className="robot-btn-details">
                  <span className="robot-btn-title">Stormtrooper Agent</span>
                  <span className="robot-btn-sub">Collada Loader / Dancing DAE</span>
                </div>
              </button>
              <button
                className={`robot-select-btn ${activeRobot === 'samba' ? 'active' : ''}`}
                onClick={() => selectRobot('samba')}
              >
                <span className="robot-btn-avatar">💃</span>
                <div className="robot-btn-details">
                  <span className="robot-btn-title">Samba Protocol</span>
                  <span className="robot-btn-sub">FBX Loader / Samba FBX</span>
                </div>
              </button>
            </div>
          </div>

          {activeRobot === 'sentinel' && (
            <div className="panel-section">
              <h3 className="section-title">Sentinel Kinetic Style</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <button
                  className={`robot-select-btn ${style === 'static' ? 'active' : ''}`}
                  onClick={() => setStyle('static')}
                  style={{ padding: '8px 12px' }}
                >
                  Static Protocol
                </button>
                <button
                  className={`robot-select-btn ${style === 'flairy' ? 'active' : ''}`}
                  onClick={() => setStyle('flairy')}
                  style={{ padding: '8px 12px' }}
                >
                  Flairy Dance
                </button>
                <button
                  className={`robot-select-btn ${style === 'hiphop' ? 'active' : ''}`}
                  onClick={() => setStyle('hiphop')}
                  style={{ padding: '8px 12px' }}
                >
                  Hip Hop Style
                </button>
              </div>
            </div>
          )}

          <div className="panel-section">
            <h3 className="section-title">Kinetic Controls</h3>
            <div className="control-row">
              <button className="hud-btn" style={{ flexGrow: 1 }} onClick={() => setIsPaused(!isPaused)}>
                {isPaused ? '▶ Resume Motion' : '⏸ Pause Motion'}
              </button>
            </div>

            <div className="hud-slider-group">
              <div className="hud-slider-info">
                <span>Speed Scalar</span>
                <span>{animSpeed.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                className="hud-range"
                min="0.2"
                max="2.0"
                step="0.1"
                value={animSpeed}
                onChange={(e) => setAnimSpeed(parseFloat(e.target.value))}
              />
            </div>
          </div>
        </aside>

        {/* Bottom Menu bar */}
        <footer className="hud-bottom-bar hud-panel">
          <div className="audio-visual-hud">
            <button className="hud-btn" onClick={handleToggleSound}>
              {isMuted ? '🔊 Boot Synth Beat' : '🔇 Mute Synth Beat'}
            </button>
            <div className="visualizer-container">
              {visualizerHeights.map((h, i) => (
                <div
                  key={i}
                  className="visualizer-bar"
                  style={{
                    height: `${h}%`,
                    backgroundColor: currentColors.accent,
                    boxShadow: `0 0 8px ${currentColors.accent}`
                  }}
                />
              ))}
            </div>
          </div>

          <div className="view-helper-hud">
            <button className="hud-btn" onClick={() => setIsAutoRotating(!isAutoRotating)}>
              {isAutoRotating ? 'Disable Auto-Rotate' : 'Enable Auto-Rotate'}
            </button>
          </div>
        </footer>
      </div>

      {/* 3D Showcase Viewport */}
      <Canvas
        shadows
        camera={{ position: [0, 2.2, 10.5], fov: 38 }}
        style={{ position: 'absolute', inset: 0, zIndex: 0 }}
      >
        <color attach="background" args={["#020617"]} />
        <ambientLight intensity={0.9} />

        {/* Futuristic stage lights */}
        <directionalLight
          position={[3, 6, 5]}
          intensity={1.8}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-bias={-0.0002}
        />
        <directionalLight position={[-3, 4, -3]} intensity={0.9} color={currentColors.light2} />

        {/* Glowing Spotlight shining straight down on Stage */}
        <spotLight
          position={[0, 6, 0]}
          color={currentColors.spot}
          intensity={4.5}
          angle={0.48}
          penumbra={0.6}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />

        <pointLight position={[1.8, 2.6, 4.2]} intensity={1.2} color="#f8fafc" distance={12} />
        <pointLight position={[-1.8, 2.5, 5.4]} intensity={0.8} color={currentColors.light2} distance={10} />

        <Environment preset="city" />

        {/* 3D Models Renderer wrapped in Suspense */}
        <Suspense fallback={null}>
          <RobotModel
            activeRobot={activeRobot}
            currentStyle={style}
            animSpeed={animSpeed}
            isPaused={isPaused}
            rotation={[0, 0, 0]}
          />
        </Suspense>

        {/* Holographic Projection Platform */}
        <group position={[0, -1.08, 0]}>
          {/* Circular Stage Metal Base - Commented out to remove
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[2.5, 2.7, 0.15, 64]} />
            <meshStandardMaterial color="#0b1329" roughness={0.45} metalness={0.85} />
          </mesh>
          */}
          {/* Inner Neon Glowing Ring - Commented out to remove
          <mesh position={[0, 0.08, 0]}>
            <ringGeometry args={[2.2, 2.3, 64]} />
            <meshBasicMaterial color={currentColors.accent} toneMapped={false} />
          </mesh>
          */}
          {/* Projection Stage Grid - Commented out to remove
          <gridHelper
            args={[8, 16, currentColors.accent, '#1e293b']}
            position={[0, 0.09, 0]}
            opacity={0.35}
            transparent={true}
          />
          */}
        </group>

        {/* Dynamic Shadow Projection */}
        <ContactShadows position={[0, -1.07, 0]} opacity={0.85} scale={12} blur={2.2} />

        {/* Camera controls */}
        <OrbitControls
          autoRotate={isAutoRotating}
          autoRotateSpeed={1.0}
          enableZoom={true}
          enablePan={false}
          minDistance={5}
          maxDistance={22}
          target={[0, 0.5, 0]}
        />
      </Canvas>

      {/* Futuristic Progress Loading Overlay */}
      <LoaderOverlay />
    </div>
  )
}