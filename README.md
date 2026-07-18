# 🤖 CYBERNETIC STAGE // ROBOTIC CHASSIS SHOWROOM
> **A Next-Generation 3D WebGL Command Center & Interactive Robotic Exhibition Dashboard**

<p align="left">
  <a href="https://your-live-demo-link.vercel.app" target="_blank">
    <img src="https://img.shields.io/badge/🌐_LIVE_DEMO-Cybernetic_Stage_Showroom-00f0ff?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
  </a>
  <a href="https://your-live-demo-link.vercel.app" target="_blank">
    <img src="https://img.shields.io/badge/⚡_PERFORMANCE-60_FPS_WebGL-39ff14?style=for-the-badge" alt="Performance" />
  </a>
  <a href="https://your-live-demo-link.vercel.app" target="_blank">
    <img src="https://img.shields.io/badge/⚛️_FRAMEWORK-React_18-bd00ff?style=for-the-badge" alt="React 18" />
  </a>
</p>

🔗 **Live Showroom Preview**: [https://cybernetic-stage-showroom.vercel.app](https://your-live-demo-link.vercel.app) *(Dummy URL — replace with your deployed link)*

---

## 🌌 Overview

**Cybernetic Stage** is an interactive 3D WebGL showcase and tactical command center console designed to monitor, control, and exhibit autonomous robotic constructs on a holographic projection platform. 

The application merges real-time 3D graphics, procedural Web Audio sound synthesis, dynamic telemetry simulations, and a glassmorphic user interface. Built with **React 18**, **Three.js**, and **React Three Fiber**, it runs smoothly across all device resolutions—from 320px mobile screens to 1920px+ ultra-wide desktop monitors.

---

## 🌐 What is WebGL?

> **WebGL (Web Graphics Library)** is a browser API that allows web applications to render hardware-accelerated 3D graphics directly inside an HTML `<canvas>` without installing any plugins.

### Why WebGL is Essential:
1. **CPU vs. GPU Rendering**: Normal web pages (HTML, CSS, text) are rendered by your computer's Central Processing Unit (**CPU**). However, calculating millions of 3D polygon triangles, light reflections, and dynamic shadows 60 times per second is too demanding for a CPU.
2. **Direct Hardware Bridge**: WebGL acts as a direct bridge between your browser JavaScript code and your computer or smartphone's **GPU (Graphics Processing Unit)**. The GPU processes thousands of visual calculations in parallel, enabling 60 FPS 3D graphics.
3. **WebGL & Three.js Relationship**: Writing raw WebGL code requires complex OpenGL Shading Language (**GLSL**) code. **Three.js** simplifies WebGL by providing easy-to-use JavaScript building blocks (scenes, cameras, lights, and meshes).

```
┌────────────────────────────────────────────────────────┐
│               React 18 & User Interface                │
├────────────────────────────────────────────────────────┤
│           Three.js & React Three Fiber (R3F)           │
├────────────────────────────────────────────────────────┤
│         WebGL API (Browser Hardware Bridge)            │
├────────────────────────────────────────────────────────┤
│      GPU Hardware (Graphics Card Rasterization)        │
└────────────────────────────────────────────────────────┘
```

---

## ❓ Did We Use Three.js in This Project?

> [!IMPORTANT]
> **YES! Three.js is the core 3D engine driving this entire application.**

Even though the code uses React syntax (`<Canvas>`, `<ambientLight>`, `<primitive>`), **Three.js** is doing all the heavy lifting behind the scenes. Here is how Three.js powers the application:

1. **Engine Core**: `@react-three/fiber` is a React wrapper built directly on top of **Three.js**. Every 3D tag in the code creates actual Three.js objects (`THREE.Scene`, `THREE.PerspectiveCamera`, `THREE.WebGLRenderer`, `THREE.Mesh`, `THREE.Group`).
2. **Direct Three.js API Calls**: In `RobotModel.jsx`, we import `* as THREE from 'three'` and call low-level Three.js features directly:
   - **`THREE.AnimationMixer`**: Controls model dance animations frame-by-frame.
   - **`THREE.Box3`**: Measures physical 3D dimensions to scale the robot accurately.
   - **`THREE.Vector3`**: Calculates origin center offsets and target heights.
   - **`THREE.Color`**: Handles lighting and shader palette shifts.
3. **Three.js Custom Loaders**: Import `ColladaLoader` directly from `three/examples/jsm/loaders/ColladaLoader.js` to parse and render the Stormtrooper DAE character.

---

## ⚡ Complete List of Technologies, Libraries & Tools Used

### 1. 🎨 3D Engine & Rendering Libraries
* **[Three.js](https://threejs.org/)** — The primary WebGL 3D library used for math, scene graphs, matrix transforms, materials, lighting, and animation mixers.
* **[@react-three/fiber (R3F)](https://docs.pmnd.rs/react-three-fiber)** — React renderer for Three.js that translates JSX tags into Three.js WebGL scenes.
* **[@react-three/drei](https://github.com/pmndrs/drei)** — Helper library offering optimized hooks (`useGLTF`, `useFBX`) and environment lighting presets.
* **`three/examples/jsm/loaders/ColladaLoader.js`** — Three.js addon module used to load and parse Collada (`.dae`) 3D format files.

### 2. 💻 Frontend Framework & Web Tools
* **[React 18](https://react.dev/)** — UI framework managing dashboard state, telemetry feeds, and component lifecycles.
* **[Vite 8](https://vitejs.dev/)** — Next-generation build tool and development server providing lightning-fast HMR.
* **[Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)** — Native browser sound engine generating live procedural techno beats without external audio files.
* **[Vanilla CSS3](https://developer.mozilla.org/en-US/docs/Web/CSS)** — Custom design system with glassmorphism (`backdrop-filter: blur`), dark cyber palettes, neon accents, and fluid `clamp()` responsive rules.
* **[Google Fonts](https://fonts.google.com/)** — Cyberpunk typography importing **Orbitron** (telemetry) and **Rajdhani** (control feeds).

### 3. 🛠️ 3D Asset Creation & QA Toolchain
* **[CGTrader.com](https://www.cgtrader.com)** — Online 3D asset marketplace used for sourcing raw static 3D robot models.
* **[Mixamo.com](https://www.mixamo.com)** — Adobe's 3D platform used for automatic skeletal rigging and attaching motion capture dance clips.
* **[Blender](https://www.blender.org)** — Open-source 3D software used for setting model origin points between the feet, removing Blender armature guides, and exporting `.glb`, `.dae`, and `.fbx` formats.
* **[glTF Viewer (Don McCurdy)](https://gltf-viewer.donmccurdy.com/)** — WebGL testing tool used to validate `.glb`/`.gltf` model geometries, textures, materials, and animation tracks before adding them to the project.

---

## 🖥️ How 3D Objects Are Rendered On A Webpage

To understand how a 3D robot file appears on a flat computer or phone screen, here is a step-by-step breakdown of how WebGL rendering works in this application:

```mermaid
flowchart TD
    A[1. 3D Model File .glb / .dae / .fbx] -->|HTTP Fetch| B[2. Three.js File Loaders]
    B -->|Parses Geometry & Textures| C[3. Three.js Scene Graph]
    C -->|Position, Scale & Box3 Math| D[4. Camera & Stage Lighting]
    D -->|WebGL Canvas Shader Pipeline| E[5. GPU Rasterization on Screen]
```

### Step 1: Storing the 3D Asset Files
3D models are exported from 3D software (Blender) and saved inside the project's `/public/models` directory. These files contain:
- **Vertices & Triangles**: The 3D shape (mesh) of the robot.
- **Textures & Colors**: The skin/materials of the robot.
- **Bones & Armature**: The skeleton used to move the limbs.
- **Keyframe Animations**: The motion data (like dance movements).

### Step 2: Parsing Files into Three.js Data
When the webpage opens, loaders (`useGLTF`, `useFBX`, `ColladaLoader`) download the binary/text files. Three.js parses the raw data into JavaScript 3D objects:
- `THREE.Mesh` (the physical body)
- `THREE.MeshStandardMaterial` (how light reflects off the robot)
- `THREE.Skeleton` & `THREE.Bone` (the joints)

### Step 3: Setting Up the 3D Canvas & Scene Graph
In `App.jsx`, the `<Canvas>` component creates an HTML5 `<canvas>` element and initializes a **WebGL Rendering Context**. It creates a 3D Virtual World (a `THREE.Scene`) where objects exist along X (width), Y (height), and Z (depth) axes.

### Step 4: Adding Lights and Camera
Without lights, a 3D scene is pitch black. We add:
- **`ambientLight`**: Soft background light illuminating all surfaces equally.
- **`directionalLight` & `spotLight`**: High-intensity lights pointing down at the robot to cast realistic dynamic shadows.
- **`PerspectiveCamera`**: The virtual camera viewing the stage.

### Step 5: Calculating Bounding Box & Scale Math
Before rendering, `RobotModel.jsx` uses `THREE.Box3().setFromObject(activeScene)` to measure the robot's physical dimensions. It automatically scales the robot and shifts its feet to `y = -1.8` so it sits perfectly on the stage platform.

### Step 6: GPU Shader Rasterization (60 FPS)
Finally, Three.js passes the scene data to the computer's Graphics Processing Unit (**GPU**) via **WebGL**. The GPU calculates light reflections, shadows, and camera perspective 60 times every second, drawing the final 2D image pixels onto the browser canvas screen!

---

## 🛠️ Detailed Breakdown of the 3D Production Pipeline

```mermaid
flowchart LR
    A[CGTrader.com] -->|Static Mesh| B[Mixamo.com]
    B -->|Skeleton & Animations| C[Blender]
    C -->|Format Export & Fixes| D[glTF Viewer]
    D -->|Validated WebGL Asset| E[React Three Fiber Canvas]
```

1. **Mesh Sourcing (CGTrader)**:
   Raw, high-detail static 3D robot models are downloaded from CGTrader.
2. **Skeletal Rigging & Animation (Mixamo)**:
   Static 3D models are uploaded to Mixamo, where a humanoid skeleton is automatically generated. Motion-captured dance animations (*Flairy Dance*, *Hip Hop*, *Samba*) are baked into the skeleton and exported.
3. **Post-Processing & Format Conversion (Blender)**:
   In Blender, the origin point is aligned between the robot's feet to prevent floating, animator guide shapes (`geometry_0.001`, control rings) are cleaned up, and models are exported as `.glb` (GLTF Binary), `.dae` (Collada), and `.fbx` (Filmbox).
4. **Validation & Quality Assurance (glTF Viewer)**:
   Models are loaded into Don McCurdy's glTF Viewer to verify shader materials, skeleton integrity, and playback performance before being added to the React application.

---

## 🌟 Key Features & Design System

* **🛡️ Multi-Construct Showcase**: Switch instantly between the Cyber Sentinel (GLB), Stormtrooper Agent (Collada), and Samba Protocol (FBX).
* **💃 Kinetic Motion Selector**: Toggle between Static Protocol, Flairy Dance, Hip Hop Style, and Samba Dance.
* **🎨 4 Environmental Light Presets**: Aqua Hologram (Neon Blue), Glitch Purple (Cyber Purple), Matrix Grid (Matrix Green), and Hyper Red (Neo-Red).
* **📊 Live Telemetry Diagnostics**: Real-time ticker displaying FPS performance, core thermal temperatures, power cell drain, and neural signal blending.
* **📱 Responsive Cockpit Drawers**: 3-column desktop layout that transforms into a responsive, touch-friendly sliding drawer system on mobile/tablet viewports (320px–1920px+).
* **🔊 Sound-Synced Equalizer**: Interactive Web Audio synth generator with real-time spectrum bars.

---

> [!NOTE]
> **Initial Asset Loading & Lazy Streaming**:  
> On initial page launch or under slower network connections, downloading high-poly 3D models (`.glb`, `.dae`, `.fbx`) and material textures may take a few seconds. A futuristic loader overlay displays real-time progress (`0%` to `100%`) while React Suspense streams the assets into WebGL memory. Once loaded into browser cache, all model swaps and animation style transitions execute instantaneously with 0ms latency.

---

<p align="center">
  <b>Cybernetic Stage V1.0</b> • Built with React 18, Three.js, and WebGL
</p>
