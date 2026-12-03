import * as THREE from 'three';
import { motionState } from './motion.js';

const PALETTE = [0xfff4f8, 0xffe0ec, 0xffd0e0, 0xf7b8cf, 0xffffff];
const CLEAR_COLOR = 0xd98fab;

function createGlowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.4, 'rgba(230,210,255,0.6)');
  gradient.addColorStop(1, 'rgba(230,210,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export class AffirmationScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.disposed = false;
    this.paused = false;
    this._raf = null;

    this._onResize = this._onResize.bind(this);
    this._onVisibility = this._onVisibility.bind(this);

    this._setup();
  }

  _setup() {
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setClearColor(CLEAR_COLOR, 1);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(CLEAR_COLOR, 0.035);

    this.camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
    this.camera.position.set(0, 0, 7);
    this.basePosition = this.camera.position.clone();

    this._buildParticles();
    this._buildOrbs();

    window.addEventListener('resize', this._onResize);
    document.addEventListener('visibilitychange', this._onVisibility);
  }

  _buildParticles() {
    const count = window.innerWidth < 700 ? 500 : 1100;
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const color = new THREE.Color();

    for (let i = 0; i < count; i += 1) {
      const r = 6 + Math.random() * 6;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.6;
      positions[i * 3 + 2] = r * Math.cos(phi) - 4;
      speeds[i] = 0.2 + Math.random() * 0.6;
      color.set(PALETTE[Math.floor(Math.random() * PALETTE.length)]);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    this._basePositions = positions.slice();
    this._speeds = speeds;

    const texture = createGlowTexture();
    const material = new THREE.PointsMaterial({
      size: 0.16,
      map: texture,
      transparent: true,
      depthWrite: false,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      opacity: 0.85,
    });

    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);
  }

  _buildOrbs() {
    this.orbs = [];
    const orbCount = 7;
    const geometry = new THREE.SphereGeometry(1, 24, 24);

    for (let i = 0; i < orbCount; i += 1) {
      const material = new THREE.MeshBasicMaterial({
        color: PALETTE[i % PALETTE.length],
        transparent: true,
        opacity: 0.12,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const mesh = new THREE.Mesh(geometry, material);
      const scale = 0.6 + Math.random() * 1.4;
      mesh.scale.setScalar(scale);
      mesh.position.set(
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 5,
        (Math.random() - 0.5) * 6 - 3,
      );
      mesh.userData.basePosition = mesh.position.clone();
      mesh.userData.baseScale = scale;
      mesh.userData.phase = Math.random() * Math.PI * 2;
      mesh.userData.speed = 0.15 + Math.random() * 0.25;
      mesh.userData.floatRange = 0.4 + Math.random() * 0.6;

      this.scene.add(mesh);
      this.orbs.push(mesh);
    }

    this._orbGeometry = geometry;
  }

  _onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  _onVisibility() {
    if (document.hidden) this.pause();
    else this.resume();
  }

  start() {
    this.paused = false;
    this.clock.start();
    this._loop();
  }

  pause() {
    this.paused = true;
    if (this._raf) cancelAnimationFrame(this._raf);
  }

  resume() {
    if (this.paused && !this.disposed) {
      this.paused = false;
      this.clock.getDelta(); // drop the paused-duration delta
      this._loop();
    }
  }

  _loop() {
    if (this.disposed || this.paused) return;
    this._raf = requestAnimationFrame(() => this._loop());

    const dt = Math.min(this.clock.getDelta(), 0.1);
    this.elapsed += dt;
    const t = this.elapsed;
    const reduced = motionState.reduced;

    const driftAmp = reduced ? 0.05 : 0.6;
    const driftSpeed = reduced ? 0.02 : 0.06;
    this.camera.position.x = this.basePosition.x + Math.sin(t * driftSpeed) * driftAmp;
    this.camera.position.y = this.basePosition.y + Math.cos(t * driftSpeed * 0.8) * driftAmp * 0.6;
    this.camera.lookAt(0, 0, -2);

    const posAttr = this.particles.geometry.attributes.position;
    const amp = reduced ? 0.05 : 0.5;
    for (let i = 0; i < this._speeds.length; i += 1) {
      const bx = this._basePositions[i * 3];
      const by = this._basePositions[i * 3 + 1];
      const bz = this._basePositions[i * 3 + 2];
      const s = this._speeds[i];
      posAttr.array[i * 3] = bx + Math.sin(t * s + i) * amp;
      posAttr.array[i * 3 + 1] = by + Math.cos(t * s * 0.8 + i) * amp;
      posAttr.array[i * 3 + 2] = bz + Math.sin(t * s * 0.5 + i) * amp * 0.5;
    }
    posAttr.needsUpdate = true;
    this.particles.rotation.y = reduced ? 0 : t * 0.01;

    this.orbs.forEach((orb) => {
      const { phase, speed, floatRange, basePosition, baseScale } = orb.userData;
      const localAmp = reduced ? floatRange * 0.08 : floatRange;
      orb.position.y = basePosition.y + Math.sin(t * speed + phase) * localAmp;
      orb.position.x = basePosition.x + Math.cos(t * speed * 0.6 + phase) * localAmp * 0.4;
      const pulse = 1 + Math.sin(t * speed * 1.4 + phase) * (reduced ? 0.01 : 0.08);
      orb.scale.setScalar(baseScale * pulse);
      orb.material.opacity = 0.08 + Math.abs(Math.sin(t * speed * 0.7 + phase)) * 0.08;
    });

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    if (this._raf) cancelAnimationFrame(this._raf);

    window.removeEventListener('resize', this._onResize);
    document.removeEventListener('visibilitychange', this._onVisibility);

    this.scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
        materials.forEach((material) => {
          material.map?.dispose();
          material.dispose();
        });
      }
    });

    this.renderer.dispose();
    this.renderer.forceContextLoss?.();
  }
}
