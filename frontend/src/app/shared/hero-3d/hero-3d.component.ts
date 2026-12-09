import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, signal } from '@angular/core';
import { HeroArtComponent } from '../hero-art/hero-art.component';

/**
 * Real-time WebGL showpiece for the login hero: a slowly rotating graduation
 * cap with a gold tassel, lit with brand-blue rim light.
 *
 * three.js is imported dynamically so it lands in its own lazily-loaded chunk
 * instead of the initial bundle. When WebGL is unavailable it falls back to the
 * static SVG hero, and honours `prefers-reduced-motion` by rendering a single
 * static frame.
 */
@Component({
  selector: 'app-hero-3d',
  imports: [HeroArtComponent],
  template: `
    <canvas #canvas class="hero-3d-canvas" [class.is-hidden]="!supported()"></canvas>
    @if (!supported()) {
      <app-hero-art />
    }
  `,
  styles: [
    `
      :host {
        display: block;
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        width: min(62%, 680px);
        pointer-events: none;
      }
      .hero-3d-canvas {
        display: block;
        width: 100%;
        height: 100%;
      }
      .hero-3d-canvas.is-hidden {
        display: none;
      }
    `,
  ],
})
export class Hero3DComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: true }) private readonly canvasRef!: ElementRef<HTMLCanvasElement>;

  /** False once WebGL proves unavailable — the SVG hero takes over as fallback. */
  readonly supported = signal(true);

  private frame = 0;
  private cleanup: (() => void) | null = null;
  private destroyed = false;

  ngAfterViewInit(): void {
    void this.init();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.cleanup?.();
  }

  private async init(): Promise<void> {
    if (!this.hasWebGL()) {
      this.supported.set(false);
      return;
    }

    let THREE: typeof import('three');
    try {
      THREE = await import('three');
    } catch {
      this.supported.set(false);
      return;
    }
    if (this.destroyed) {
      return;
    }

    const canvas = this.canvasRef.nativeElement;
    let renderer: import('three').WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      this.supported.set(false);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 2, 8.2);
    camera.lookAt(-1.1, 0.05, 0);

    // ---- Lighting ----
    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(4, 7, 5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x8fd3ff, 1.6);
    rim.position.set(-5, 1.5, -5);
    scene.add(rim);

    // ---- Cap ----
    const cap = new THREE.Group();
    scene.add(cap);

    const boardMat = new THREE.MeshStandardMaterial({
      color: 0x2f6bff,
      metalness: 0.35,
      roughness: 0.32,
    });
    const board = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.24, 3.4), boardMat);
    board.rotation.y = Math.PI / 4;
    board.position.y = 0.42;
    cap.add(board);

    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x1746c9,
      metalness: 0.3,
      roughness: 0.5,
    });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.12, 0.8, 44), baseMat);
    cap.add(base);

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf5b301,
      metalness: 0.7,
      roughness: 0.25,
    });
    const button = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 24), goldMat);
    button.position.y = 0.56;
    cap.add(button);

    // Tassel: cord from the button to a board corner, then a hanging strand + bead.
    const corner = new THREE.Vector3(2.34, 0.42, 0);
    cap.add(this.segment(THREE, new THREE.Vector3(0, 0.56, 0), corner, 0.035, goldMat));
    cap.add(
      this.segment(THREE, corner, new THREE.Vector3(2.34, -0.75, 0), 0.045, goldMat),
    );
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 20), goldMat);
    bead.position.set(2.34, -0.82, 0);
    cap.add(bead);

    // ---- Floating accents ----
    const sparkMat = new THREE.MeshStandardMaterial({
      color: 0x22b8cf,
      metalness: 0.5,
      roughness: 0.3,
    });
    const sparkMat2 = new THREE.MeshStandardMaterial({
      color: 0x9fc0ff,
      metalness: 0.4,
      roughness: 0.4,
    });
    const sparkles: import('three').Mesh[] = [];
    const spawn = (x: number, y: number, z: number, r: number, mat: import('three').Material) => {
      const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), mat);
      mesh.position.set(x, y, z);
      mesh.userData['base'] = y;
      scene.add(mesh);
      sparkles.push(mesh);
    };
    spawn(-2.7, 0.6, -0.5, 0.18, sparkMat);
    spawn(2.9, 1.4, -1.1, 0.14, sparkMat2);
    spawn(-2.2, 2.1, -1.4, 0.12, sparkMat2);
    spawn(2.4, -0.9, 0.8, 0.11, sparkMat);

    // ---- Resize ----
    const resize = () => {
      const w = canvas.clientWidth || 1;
      const h = canvas.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    // ---- Pointer parallax ----
    let targetX = 0;
    let targetY = 0;
    const onPointerMove = (event: PointerEvent) => {
      targetY = (event.clientX / window.innerWidth - 0.5) * 0.5;
      targetX = (event.clientY / window.innerHeight - 0.5) * 0.35;
    };

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clock = new THREE.Clock();

    const render = () => {
      this.frame = requestAnimationFrame(render);
      const t = clock.getElapsedTime();
      cap.rotation.y = t * 0.5 + targetY;
      cap.rotation.x = targetX * 0.6;
      cap.position.y = Math.sin(t * 1.2) * 0.09;
      for (let i = 0; i < sparkles.length; i++) {
        const s = sparkles[i];
        s.position.y = (s.userData['base'] as number) + Math.sin(t * 0.9 + i) * 0.14;
        s.rotation.y = t * 0.6 + i;
        s.rotation.x = t * 0.4 + i;
      }
      renderer.render(scene, camera);
    };

    if (reduceMotion) {
      cap.rotation.y = 0.6;
      cap.position.y = 0;
      renderer.render(scene, camera);
    } else {
      window.addEventListener('pointermove', onPointerMove);
      render();
    }

    // ---- Teardown ----
    this.cleanup = () => {
      cancelAnimationFrame(this.frame);
      window.removeEventListener('pointermove', onPointerMove);
      observer.disconnect();
      scene.traverse((object) => {
        const mesh = object as import('three').Mesh;
        mesh.geometry?.dispose?.();
        const material = mesh.material as import('three').Material | import('three').Material[];
        if (Array.isArray(material)) {
          material.forEach((m) => m.dispose());
        } else {
          material?.dispose?.();
        }
      });
      renderer.dispose();
    };
  }

  /** Cheap feature-detection so we skip three.js entirely when WebGL is off. */
  private hasWebGL(): boolean {
    try {
      const probe = document.createElement('canvas');
      return !!(probe.getContext('webgl2') || probe.getContext('webgl'));
    } catch {
      return false;
    }
  }

  /** Builds a cylinder spanning two points — used for the tassel cord/strand. */
  private segment(
    THREE: typeof import('three'),
    from: import('three').Vector3,
    to: import('three').Vector3,
    radius: number,
    material: import('three').Material,
  ): import('three').Mesh {
    const direction = new THREE.Vector3().subVectors(to, from);
    const length = direction.length();
    const geometry = new THREE.CylinderGeometry(radius, radius, length, 10);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.copy(from).addScaledVector(direction, 0.5);
    mesh.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.clone().normalize(),
    );
    return mesh;
  }
}
