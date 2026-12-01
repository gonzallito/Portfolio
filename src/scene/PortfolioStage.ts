import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ASSET_CONFIG, LIFE_MEMORIES, type LifeMemory } from '../data/portfolio';
import {
  applyMinifigPose,
  createLegoMinifigureRig,
  type MinifigRig,
} from './legoMinifigure';
import {
  clamp01,
  computeRoadCheckpointState,
  computeSpiralPhotoTransform,
  type MinifigPose,
  type SectionWeights,
} from './math';
import {
  createMemoryPhotoTexture,
  createRoadTrackTexture,
} from './proceduralTextures';

export interface StageCallbacks {
  onSelectMemory: (memory: LifeMemory) => void;
  onHeroMaskChange: (unmasked: boolean) => void;
  onContextLost?: (lost: boolean) => void;
}

const _vec2 = new THREE.Vector2();
const _targetPos = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class PortfolioStage {
  private container: HTMLElement;
  private callbacks: StageCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private rig: MinifigRig;
  private isSoftwareGl: boolean;
  private reducedMotion = false;

  // Section 4 Spiral Gallery 3D group
  private spiralGroup: THREE.Group;
  private spiralCards: THREE.Mesh[] = [];
  private spiralHitTargets: THREE.Mesh[] = [];
  private spiralDragSpin = 0;
  private spiralDragVelocity = 0;
  private hoveredMemoryIndex = -1;

  // Section 5 3D Perspective "Page Road" Slide group
  private roadGroup: THREE.Group;
  private roadTrackTex: THREE.CanvasTexture;
  private roadPillars: THREE.Mesh[] = [];

  // Raycasting
  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2(0, 0);
  private pointerScreen = { x: 0, y: 0 };
  private lastRaycastMs = 0;
  private headHovered = false;
  private heroManualUnmask = false;

  // State
  private weights: SectionWeights = {
    activeSection: 0,
    pose: 'hero',
    heroProgress: 0,
    projectsProgress: 0,
    toolkitProgress: 0,
    lifeProgress: 0,
    roadProgress: 0,
    contactProgress: 0,
  };

  // Loop & lifecycle
  private disposables: { dispose: () => void }[] = [];
  private envRT: THREE.WebGLRenderTarget | null = null;
  private frameId = 0;
  private timeoutId = 0;
  private disposed = false;
  private lastTimeMs = performance.now();
  private elapsedTime = 0;
  private dirty = true;

  // Smoothed rig transform state
  private curScale = 1.15;
  private curRotY = -0.22;

  constructor(
    container: HTMLElement,
    callbacks: StageCallbacks,
    reducedMotion: boolean,
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.reducedMotion = reducedMotion;
    this.isSoftwareGl = detectSoftwareGl();

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';

    container.appendChild(this.renderer.domElement);

    // WebGL context loss safety
    this.renderer.domElement.addEventListener('webglcontextlost', this.onContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.onContextRestored);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0xfafafb, 15, 30);

    this.camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    this.camera.position.set(0, 0.45, 9.6);
    this.camera.lookAt(0, 0, 0);

    // Studio Environment Reflection (RoomEnvironment)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // Balanced 3-point warm/cool studio lighting rig (1 shadow caster)
    const hemiLight = new THREE.HemisphereLight(0xfafafb, 0xcbd5e1, 0.95);
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.85);
    keyLight.position.set(4.5, 7.5, 6.5);
    if (!this.isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.camera.left = -6;
      keyLight.shadow.camera.right = 6;
      keyLight.shadow.camera.top = 6;
      keyLight.shadow.camera.bottom = -6;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdbeafe, 0.8);
    rimLight.position.set(-5.0, 4.0, -4.5);
    this.scene.add(rimLight);

    // Load portrait texture for Liquid Reveal Shader
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const texLoader = new THREE.TextureLoader();
    const portraitTex = texLoader.load(ASSET_CONFIG.portraitImage, () => {
      this.dirty = true;
    });
    portraitTex.colorSpace = THREE.SRGBColorSpace;
    portraitTex.anisotropy = Math.min(maxAniso, 8);
    this.disposables.push(portraitTex);

    // Build Composite LEGO Minifigure Rig
    this.rig = createLegoMinifigureRig(portraitTex, maxAniso, !this.isSoftwareGl);
    this.rig.root.position.set(2.3, -1.65, 0.2);
    this.rig.root.scale.setScalar(1.15);
    this.rig.root.rotation.y = -0.22;
    this.scene.add(this.rig.root);

    // Build Section 4: 3D Helical Photo Spiral
    this.spiralGroup = new THREE.Group();
    this.spiralGroup.visible = false;
    this.scene.add(this.spiralGroup);
    this.buildSpiralGallery(maxAniso, texLoader);

    // Build Section 5: 3D Perspective "Page Road" Slide Track
    this.roadTrackTex = createRoadTrackTexture(maxAniso);
    this.disposables.push(this.roadTrackTex);
    this.roadGroup = new THREE.Group();
    this.roadGroup.visible = false;
    this.scene.add(this.roadGroup);
    this.buildPerspectiveRoad();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.startLoop();
  }

  private onContextLost = (e: Event) => {
    e.preventDefault();
    this.callbacks.onContextLost?.(true);
  };

  private onContextRestored = () => {
    this.callbacks.onContextLost?.(false);
    this.dirty = true;
  };

  private buildSpiralGallery(maxAniso: number, texLoader: THREE.TextureLoader) {
    const cardGeo = new THREE.BoxGeometry(1.36, 1.72, 0.045);
    this.disposables.push(cardGeo);

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.45,
      metalness: 0.05,
    });
    this.disposables.push(frameMat);

    LIFE_MEMORIES.forEach((memory, index) => {
      const tex = memory.imageUrl
        ? texLoader.load(memory.imageUrl, () => {
            this.dirty = true;
          })
        : createMemoryPhotoTexture(memory, maxAniso);
      tex.colorSpace = THREE.SRGBColorSpace;
      this.disposables.push(tex);

      const faceMat = new THREE.MeshStandardMaterial({
        map: tex,
        color: 0xffffff,
        roughness: 0.35,
        metalness: 0.02,
      });
      this.disposables.push(faceMat);

      const cardMesh = new THREE.Mesh(cardGeo, [
        frameMat,
        frameMat,
        frameMat,
        frameMat,
        faceMat,
        frameMat,
      ]);
      cardMesh.userData.memoryIndex = index;
      cardMesh.layers.enable(2);
      this.spiralGroup.add(cardMesh);
      this.spiralCards.push(cardMesh);
      this.spiralHitTargets.push(cardMesh);
    });
  }

  private buildPerspectiveRoad() {
    // Curved architectural ramp descending from back-top into foreground
    const roadWidth = 3.1;
    const roadLength = 12.5;
    const roadGeo = new THREE.PlaneGeometry(roadWidth, roadLength, 16, 42);
    roadGeo.rotateX(-Math.PI / 2);

    // Sculpt smooth S-curve ramp elevation along Z matching computeRoadCheckpointState
    const pos = roadGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const z = pos.getZ(i); // -6.25 .. +6.25
      const t = (z + roadLength / 2) / roadLength; // 0..1
      const rampY = 0.82 - t * 2.35 + Math.pow(Math.max(0, t - 0.72) / 0.28, 2) * 0.25;
      pos.setY(i, rampY);
    }
    roadGeo.computeVertexNormals();
    this.disposables.push(roadGeo);

    const roadMat = new THREE.MeshStandardMaterial({
      map: this.roadTrackTex,
      color: 0xffffff,
      roughness: 0.55,
      metalness: 0.08,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    this.disposables.push(roadMat);

    const roadMesh = new THREE.Mesh(roadGeo, roadMat);
    roadMesh.receiveShadow = !this.isSoftwareGl;
    this.roadGroup.add(roadMesh);

    // Warm Crest Gold (#D4A843) raised edge rails along both sides
    const railMat = new THREE.MeshStandardMaterial({
      color: 0xd4a843,
      roughness: 0.24,
      metalness: 0.82,
    });
    this.disposables.push(railMat);

    [-roadWidth / 2 + 0.08, roadWidth / 2 - 0.08].forEach((railX) => {
      const pts: THREE.Vector3[] = [];
      for (let step = 0; step <= 24; step++) {
        const t = step / 24;
        const z = -roadLength / 2 + t * roadLength;
        const y = 0.82 - t * 2.35 + Math.pow(Math.max(0, t - 0.72) / 0.28, 2) * 0.25 + 0.08;
        pts.push(new THREE.Vector3(railX, y, z));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const railGeo = new THREE.TubeGeometry(curve, 32, 0.045, 8, false);
      this.disposables.push(railGeo);
      const railMesh = new THREE.Mesh(railGeo, railMat);
      this.roadGroup.add(railMesh);
    });

    // 5 subtle Berry Crimson / Gold milestone markers flanking the road
    const markerGeo = new THREE.CylinderGeometry(0.08, 0.1, 0.55, 12);
    this.disposables.push(markerGeo);

    for (let i = 0; i < 5; i++) {
      const t = (i + 0.5) / 5;
      const z = -4.2 + t * 7.8;
      const roadT = (z + roadLength / 2) / roadLength;
      const y = 0.82 - roadT * 2.35 + Math.pow(Math.max(0, roadT - 0.72) / 0.28, 2) * 0.25 + 0.28;
      const side = i % 2 === 0 ? -1 : 1;

      const pillarMat = new THREE.MeshStandardMaterial({
        color: 0xb03a5b,
        emissive: 0xb03a5b,
        emissiveIntensity: 0.1,
        roughness: 0.3,
      });
      this.disposables.push(pillarMat);

      const pillar = new THREE.Mesh(markerGeo, pillarMat);
      pillar.position.set(side * (roadWidth / 2 + 0.22), y, z);
      this.roadGroup.add(pillar);
      this.roadPillars.push(pillar);
    }
  }

  public setSectionState(weights: SectionWeights) {
    this.weights = weights;
    this.dirty = true;
  }

  public setReducedMotion(reduced: boolean) {
    this.reducedMotion = reduced;
    this.dirty = true;
  }

  public setHeroRevealOverride(unmasked: boolean) {
    this.heroManualUnmask = unmasked;
    this.rig.liquidReveal.setRevealTarget(unmasked || this.headHovered ? 1 : 0);
    this.dirty = true;
  }

  public addSpiralDrag(deltaRad: number) {
    this.spiralDragVelocity = deltaRad * 8;
    this.spiralDragSpin += deltaRad;
    this.dirty = true;
  }

  public handlePointerMove(clientX: number, clientY: number) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    this.pointerScreen.x = clientX;
    this.pointerScreen.y = clientY;
    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.dirty = true;

    const now = performance.now();
    if (now - this.lastRaycastMs < 36) return;
    this.lastRaycastMs = now;

    if (this.weights.pose === 'hero') {
      this.raycaster.layers.set(1);
      this.raycaster.setFromCamera(this.pointerNdc, this.camera);
      const hits = this.raycaster.intersectObject(this.rig.headHitMesh, false);
      const isHit = hits.length > 0;
      if (isHit !== this.headHovered) {
        this.headHovered = isHit;
        this.rig.liquidReveal.setRevealTarget(isHit || this.heroManualUnmask ? 1 : 0);
        this.callbacks.onHeroMaskChange(isHit || this.heroManualUnmask);
      }
      if (isHit && hits[0].uv) {
        this.rig.liquidReveal.setMouseUv(hits[0].uv.x, hits[0].uv.y);
      } else if (isHit) {
        this.rig.liquidReveal.setMouseUv(0.5 + this.pointerNdc.x * 0.15, 0.52);
      }
    } else if (this.headHovered) {
      this.headHovered = false;
      this.rig.liquidReveal.setRevealTarget(this.heroManualUnmask ? 1 : 0);
    }

    if (this.weights.pose === 'center-spiral') {
      this.raycaster.layers.set(2);
      this.raycaster.setFromCamera(this.pointerNdc, this.camera);
      const hits = this.raycaster.intersectObjects(this.spiralHitTargets, false);
      this.hoveredMemoryIndex = hits.length > 0 ? (hits[0].object.userData.memoryIndex ?? -1) : -1;
    } else {
      this.hoveredMemoryIndex = -1;
    }
  }

  public handlePointerClick(clientX: number, clientY: number): 'hero-head' | 'memory' | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    _vec2.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _vec2.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    if (this.weights.pose === 'hero') {
      this.raycaster.layers.set(1);
      this.raycaster.setFromCamera(_vec2, this.camera);
      const hits = this.raycaster.intersectObject(this.rig.headHitMesh, false);
      if (hits.length > 0) {
        this.heroManualUnmask = !this.heroManualUnmask;
        this.rig.liquidReveal.setRevealTarget(this.heroManualUnmask ? 1 : 0);
        this.callbacks.onHeroMaskChange(this.heroManualUnmask);
        this.dirty = true;
        return 'hero-head';
      }
    }

    if (this.weights.pose === 'center-spiral') {
      this.raycaster.layers.set(2);
      this.raycaster.setFromCamera(_vec2, this.camera);
      const hits = this.raycaster.intersectObjects(this.spiralHitTargets, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.memoryIndex as number;
        const mem = LIFE_MEMORIES[idx];
        if (mem) {
          this.callbacks.onSelectMemory(mem);
          return 'memory';
        }
      }
    }

    return null;
  }

  public getCursorHint(): 'pointer' | 'grab' | 'default' {
    if (this.weights.pose === 'hero' && this.headHovered) return 'pointer';
    if (this.weights.pose === 'center-spiral') {
      return this.hoveredMemoryIndex >= 0 ? 'pointer' : 'grab';
    }
    return 'default';
  }

  public resize() {
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.dirty = true;
  }

  private getPoseTargetLayout(pose: MinifigPose, isMobile: boolean) {
    switch (pose) {
      case 'hero':
        return isMobile
          ? { x: 0, y: -2.18, z: -0.3, scale: 0.66, rotY: 0.0, camY: 0.45, camZ: 10.6, lookY: -0.35 }
          : { x: 2.35, y: -1.65, z: 0.2, scale: 1.16, rotY: -0.22, camY: 0.45, camZ: 9.6, lookY: 0 };
      case 'companion':
        return isMobile
          ? { x: 1.15, y: 1.5, z: -0.6, scale: 0.26, rotY: -0.35, camY: 0.45, camZ: 9.6, lookY: 0 }
          : { x: 4.15, y: 1.38, z: -0.6, scale: 0.34, rotY: -0.35, camY: 0.45, camZ: 9.6, lookY: 0 };
      case 'seated':
        return isMobile
          ? { x: 0, y: -1.65, z: -0.3, scale: 0.65, rotY: 0.28, camY: 0.55, camZ: 9.8, lookY: -0.2 }
          : { x: -2.45, y: -1.32, z: 0.1, scale: 0.92, rotY: 0.4, camY: 0.55, camZ: 9.6, lookY: 0 };
      case 'center-spiral':
        return isMobile
          ? { x: 0, y: -1.35, z: 0, scale: 0.76, rotY: 0, camY: 0.5, camZ: 10.4, lookY: 0 }
          : { x: 0, y: -1.38, z: 0, scale: 0.92, rotY: 0, camY: 0.5, camZ: 9.8, lookY: 0 };
      case 'sliding': {
        const road = computeRoadCheckpointState(this.weights.roadProgress, 5);
        return {
          x: road.figurePos.x,
          y: road.figurePos.y,
          z: road.figurePos.z,
          scale: isMobile ? 0.66 : 0.82,
          rotY: 0.06,
          camY: 1.25,
          camZ: 9.6,
          lookY: -0.45,
        };
      }
      case 'signpost':
        return isMobile
          ? { x: -0.45, y: -2.3, z: 0.3, scale: 0.52, rotY: 0.14, camY: 0.9, camZ: 10.2, lookY: -0.68 }
          : { x: -0.55, y: -2.42, z: 0.3, scale: 0.6, rotY: 0.14, camY: 0.95, camZ: 9.8, lookY: -0.72 };
    }
  }

  private stepScene(dt: number) {
    const isMobile = this.container.clientWidth < 768;
    const pose = this.weights.pose;
    const layout = this.getPoseTargetLayout(pose, isMobile);

    const dampFactor = this.reducedMotion ? 1 : 1 - Math.exp(-7.5 * dt);

    _targetPos.set(layout.x, layout.y, layout.z);
    this.rig.root.position.lerp(_targetPos, dampFactor);
    this.curScale = THREE.MathUtils.lerp(this.curScale, layout.scale, dampFactor);
    this.curRotY = THREE.MathUtils.lerp(this.curRotY, layout.rotY, dampFactor);

    this.rig.root.scale.setScalar(this.curScale);
    this.rig.root.rotation.y = this.curRotY;

    this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, layout.camY, dampFactor);
    this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, layout.camZ, dampFactor);
    this.camera.lookAt(0, layout.lookY, 0);

    // Apply pose-specific joint articulation
    applyMinifigPose(
      this.rig,
      pose,
      this.elapsedTime,
      dt,
      this.pointerNdc.x,
      this.pointerNdc.y,
      this.reducedMotion,
    );

    // Update Hero liquid reveal shader
    const shaderActive = this.rig.liquidReveal.update(this.elapsedTime, dt);
    if (shaderActive) this.dirty = true;

    // Update Section 4 Spiral Gallery visibility & transforms
    const showSpiral = pose === 'center-spiral';
    this.spiralGroup.visible = showSpiral;
    if (showSpiral) {
      if (!this.reducedMotion) {
        this.spiralDragSpin += this.spiralDragVelocity * dt;
        this.spiralDragVelocity *= Math.exp(-5.0 * dt);
      }
      const scrollSpin = this.weights.lifeProgress * Math.PI * 2.2;
      const radius = isMobile ? 2.25 : 3.05;
      const span = isMobile ? 2.6 : 2.8;

      this.spiralCards.forEach((card, idx) => {
        const tf = computeSpiralPhotoTransform(
          idx,
          this.spiralCards.length,
          scrollSpin,
          this.spiralDragSpin,
          radius,
          span,
        );
        card.position.set(tf.x, tf.y - 0.15, tf.z);
        card.rotation.y = tf.rotateYRad;
        const hoverBoost = this.hoveredMemoryIndex === idx ? 1.09 : 1.0;
        card.scale.setScalar(tf.scale * hoverBoost);
      });
    }

    // Update Section 5 3D Perspective Road visibility & checkpoint illumination
    const showRoad = pose === 'sliding';
    this.roadGroup.visible = showRoad;
    if (showRoad) {
      const roadState = computeRoadCheckpointState(this.weights.roadProgress, 5);
      this.roadPillars.forEach((pillar, idx) => {
        const mat = pillar.material as THREE.MeshStandardMaterial;
        const glow = clamp01(roadState.illuminations[idx] ?? 0);
        mat.emissiveIntensity = 0.1 + glow * 1.1;
        pillar.scale.y = 1 + glow * 0.25;
      });
    }
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl.fenceSync) {
      this.timeoutId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        this.timeoutId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.timeoutId = window.setTimeout(cb, 80);
      }
    };
    this.timeoutId = window.setTimeout(poll, 5);
  }

  private startLoop() {
    const tick = () => {
      if (this.disposed) return;
      const now = performance.now();
      const dt = Math.min((now - this.lastTimeMs) / 1000, 0.05);
      this.lastTimeMs = now;
      if (!this.reducedMotion) {
        this.elapsedTime += dt;
      }

      this.stepScene(dt);
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      this.afterDraw(tick);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.timeoutId);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.onContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.onContextRestored);
    this.rig.dispose();
    this.envRT?.dispose();
    this.disposables.forEach((d) => d.dispose());
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
