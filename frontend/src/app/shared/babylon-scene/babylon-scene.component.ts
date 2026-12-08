import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  ViewChild,
  inject,
  input,
} from '@angular/core';

export type SceneKind = 'cap' | 'shapes' | 'orbit';

type BabylonModule = typeof import('@babylonjs/core');

/**
 * Reusable Babylon.js viewport. Renders an animated 3D scene onto a transparent
 * canvas so it can sit on top of any CSS background.
 *
 * The heavy Babylon engine is loaded with a dynamic import, so it only ships in
 * a lazy chunk and never inflates the initial application bundle.
 */
@Component({
  selector: 'app-babylon-scene',
  template: `<canvas #canvas class="babylon-canvas" [class.interactive]="interactive()"></canvas>`,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
        height: 100%;
        position: absolute;
        inset: 0;
        overflow: hidden;
      }
      .babylon-canvas {
        display: block;
        width: 100%;
        height: 100%;
        outline: none;
        pointer-events: none;
        touch-action: none;
      }
      .babylon-canvas.interactive {
        pointer-events: auto;
      }
    `,
  ],
})
export class BabylonSceneComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: true }) private readonly canvasRef!: ElementRef<HTMLCanvasElement>;

  /** Which preset scene to build. */
  readonly scene = input<SceneKind>('shapes');
  /** Allow mouse/touch orbit control on the camera. */
  readonly interactive = input(false);
  /** Freeze the animation (still renders a single frame). */
  readonly still = input(false);

  private readonly zone = inject(NgZone);

  private engine: import('@babylonjs/core').Engine | null = null;
  private babylonScene: import('@babylonjs/core').Scene | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private disposed = false;

  ngAfterViewInit(): void {
    // Everything runs outside Angular to avoid triggering change detection
    // on every animation frame.
    this.zone.runOutsideAngular(() => void this.bootstrap());
  }

  ngOnDestroy(): void {
    this.disposed = true;
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.babylonScene?.dispose();
    this.engine?.dispose();
    this.babylonScene = null;
    this.engine = null;
  }

  private async bootstrap(): Promise<void> {
    const B = await import('@babylonjs/core');
    if (this.disposed) {
      return;
    }

    const canvas = this.canvasRef.nativeElement;
    const engine = new B.Engine(canvas, true, { alpha: true, antialias: true }, true);
    const scene = new B.Scene(engine);
    scene.clearColor = new B.Color4(0, 0, 0, 0);
    scene.useRightHandedSystem = false;

    this.engine = engine;
    this.babylonScene = scene;

    const camera = this.buildCamera(B, scene);
    this.buildLights(B, scene);

    switch (this.scene()) {
      case 'cap':
        this.buildCapScene(B, scene);
        break;
      case 'orbit':
        this.buildOrbitScene(B, scene);
        break;
      default:
        this.buildShapesScene(B, scene);
        break;
    }

    const reduceMotion = this.prefersReducedMotion();
    const still = this.still() || reduceMotion;

    // Gentle camera drift keeps the scene alive without user input.
    const startAlpha = camera.alpha;
    scene.onBeforeRenderObservable.add(() => {
      if (still) {
        return;
      }
      const delta = engine.getDeltaTime() / 1000;
      camera.alpha = startAlpha + performance.now() / 6500;
      this.animate(delta, performance.now());
    });

    this.resizeObserver = new ResizeObserver(() => engine.resize());
    this.resizeObserver.observe(canvas.parentElement ?? canvas);
    engine.resize();

    if (still) {
      scene.render();
    } else {
      engine.runRenderLoop(() => scene.render());
    }
  }

  // ---------------------------------------------------------------------------
  // Camera & lights
  // ---------------------------------------------------------------------------
  private buildCamera(B: BabylonModule, scene: import('@babylonjs/core').Scene) {
    const camera = new B.ArcRotateCamera(
      'camera',
      -Math.PI / 2.4,
      1.15,
      this.scene() === 'cap' ? 9 : 11,
      B.Vector3.Zero(),
      scene,
    );
    camera.wheelPrecision = 60;
    camera.lowerRadiusLimit = 6;
    camera.upperRadiusLimit = 18;
    if (this.interactive()) {
      const canvas = scene.getEngine().getRenderingCanvas();
      if (canvas) {
        camera.attachControl(canvas, true);
      }
    }
    return camera;
  }

  private buildLights(B: BabylonModule, scene: import('@babylonjs/core').Scene): void {
    const hemi = new B.HemisphericLight('hemi', new B.Vector3(0.4, 1, 0.2), scene);
    hemi.intensity = 0.85;
    hemi.diffuse = new B.Color3(0.92, 0.95, 1);
    hemi.groundColor = new B.Color3(0.16, 0.2, 0.35);

    const key = new B.PointLight('key', new B.Vector3(6, 8, -6), scene);
    key.intensity = 0.9;
    key.diffuse = new B.Color3(1, 0.94, 0.82);

    const rim = new B.PointLight('rim', new B.Vector3(-7, -3, 7), scene);
    rim.intensity = 0.6;
    rim.diffuse = new B.Color3(0.45, 0.6, 1);
  }

  // ---------------------------------------------------------------------------
  // Scenes
  // ---------------------------------------------------------------------------
  private buildCapScene(B: BabylonModule, scene: import('@babylonjs/core').Scene): void {
    const board = this.material(B, scene, 'board', new B.Color3(0.11, 0.18, 0.45), {
      specular: new B.Color3(0.35, 0.4, 0.6),
    });
    const gold = this.material(B, scene, 'gold', new B.Color3(0.96, 0.73, 0.2), {
      emissive: new B.Color3(0.22, 0.15, 0.02),
      specular: new B.Color3(1, 1, 0.85),
    });

    const cap = new B.TransformNode('cap', scene);

    const boardMesh = B.MeshBuilder.CreateBox('board', { width: 3, height: 0.16, depth: 3 }, scene);
    boardMesh.material = board;
    boardMesh.rotation.y = Math.PI / 4;
    boardMesh.parent = cap;

    const base = B.MeshBuilder.CreateCylinder(
      'base',
      { diameterTop: 1.35, diameterBottom: 1.7, height: 0.75, tessellation: 40 },
      scene,
    );
    base.position.y = -0.46;
    base.material = board;
    base.parent = cap;

    const button = B.MeshBuilder.CreateCylinder(
      'button',
      { diameter: 0.3, height: 0.16, tessellation: 24 },
      scene,
    );
    button.position.y = 0.16;
    button.material = gold;
    button.parent = cap;

    const tasselPivot = new B.TransformNode('tasselPivot', scene);
    tasselPivot.position = new B.Vector3(0, 0.1, 0);
    tasselPivot.parent = cap;

    const cord = B.MeshBuilder.CreateCylinder(
      'cord',
      { diameter: 0.05, height: 1.7, tessellation: 10 },
      scene,
    );
    cord.position = new B.Vector3(1.35, -0.85, 0);
    cord.material = gold;
    cord.parent = tasselPivot;

    const tassel = B.MeshBuilder.CreateSphere('tassel', { diameter: 0.34, segments: 16 }, scene);
    tassel.position = new B.Vector3(1.35, -1.72, 0);
    tassel.material = gold;
    tassel.parent = tasselPivot;

    this.scatterDecor(B, scene);

    this.onAnimate = (delta) => {
      cap.rotation.y += delta * 0.35;
      cap.position.y = Math.sin(performance.now() / 900) * 0.18;
      tasselPivot.rotation.z = Math.sin(performance.now() / 620) * 0.28;
    };
  }

  private buildShapesScene(B: BabylonModule, scene: import('@babylonjs/core').Scene): void {
    const core = this.material(B, scene, 'core', new B.Color3(0.16, 0.32, 0.85), {
      emissive: new B.Color3(0.05, 0.09, 0.24),
      specular: new B.Color3(0.6, 0.7, 1),
    });
    const accent = this.material(B, scene, 'accent', new B.Color3(0.95, 0.72, 0.22), {
      emissive: new B.Color3(0.2, 0.14, 0.02),
    });

    const center = B.MeshBuilder.CreateTorusKnot(
      'knot',
      { radius: 1.5, tube: 0.42, radialSegments: 128, tubularSegments: 48 },
      scene,
    );
    center.material = core;

    const cubeA = B.MeshBuilder.CreateBox('cubeA', { size: 0.85 }, scene);
    cubeA.material = accent;
    cubeA.position = new B.Vector3(-3.4, 1.4, 0.4);

    const octa = B.MeshBuilder.CreatePolyhedron('octa', { type: 1, size: 0.85 }, scene);
    octa.material = core;
    octa.position = new B.Vector3(3.3, -1.2, 0.5);

    const ico = B.MeshBuilder.CreatePolyhedron('ico', { type: 3, size: 0.7 }, scene);
    ico.material = accent;
    ico.position = new B.Vector3(2.9, 1.6, -0.6);

    this.scatterDecor(B, scene);

    this.onAnimate = (delta, time) => {
      center.rotation.y += delta * 0.4;
      center.rotation.x += delta * 0.18;
      cubeA.rotation.x += delta * 0.6;
      cubeA.rotation.y += delta * 0.5;
      octa.rotation.y -= delta * 0.5;
      octa.rotation.z += delta * 0.35;
      ico.rotation.x += delta * 0.45;
      cubeA.position.y = 1.4 + Math.sin(time / 900) * 0.35;
      ico.position.y = 1.6 + Math.cos(time / 1100) * 0.3;
    };
  }

  private buildOrbitScene(B: BabylonModule, scene: import('@babylonjs/core').Scene): void {
    const core = this.material(B, scene, 'core', new B.Color3(0.13, 0.42, 0.75), {
      emissive: new B.Color3(0.04, 0.12, 0.24),
      specular: new B.Color3(0.6, 0.8, 1),
    });
    const accent = this.material(B, scene, 'accent', new B.Color3(0.95, 0.74, 0.24), {
      emissive: new B.Color3(0.2, 0.15, 0.03),
    });

    const nucleus = B.MeshBuilder.CreateSphere('nucleus', { diameter: 1.8, segments: 32 }, scene);
    nucleus.material = core;

    const orbiters: import('@babylonjs/core').Mesh[] = [];
    const radii = [3, 3.6, 4.2];
    for (let i = 0; i < 9; i++) {
      const mesh =
        i % 3 === 0
          ? B.MeshBuilder.CreateBox('orb' + i, { size: 0.5 }, scene)
          : B.MeshBuilder.CreatePolyhedron('orb' + i, { type: i % 2 === 0 ? 1 : 3, size: 0.4 }, scene);
      mesh.material = i % 2 === 0 ? accent : core;
      orbiters.push(mesh);
    }

    this.scatterDecor(B, scene);

    this.onAnimate = (delta, time) => {
      nucleus.rotation.y += delta * 0.25;
      orbiters.forEach((mesh, i) => {
        const radius = radii[i % radii.length];
        const speed = 0.4 + (i % 3) * 0.15;
        const angle = time / 1000 * speed + (i / orbiters.length) * Math.PI * 2;
        mesh.position.x = Math.cos(angle) * radius;
        mesh.position.z = Math.sin(angle) * radius;
        mesh.position.y = Math.sin(angle * 2 + i) * 0.8;
        mesh.rotation.x += delta * 0.8;
        mesh.rotation.y += delta * 0.6;
      });
    };
  }

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------
  private onAnimate: (delta: number, time: number) => void = () => {};

  private animate(delta: number, time: number): void {
    this.onAnimate(delta, time);
  }

  private material(
    B: BabylonModule,
    scene: import('@babylonjs/core').Scene,
    name: string,
    diffuse: import('@babylonjs/core').Color3,
    options: {
      emissive?: import('@babylonjs/core').Color3;
      specular?: import('@babylonjs/core').Color3;
    } = {},
  ): import('@babylonjs/core').StandardMaterial {
    const material = new B.StandardMaterial(name, scene);
    material.diffuseColor = diffuse;
    material.specularColor = options.specular ?? new B.Color3(0.4, 0.4, 0.5);
    material.specularPower = 48;
    if (options.emissive) {
      material.emissiveColor = options.emissive;
    }
    return material;
  }

  /** Small dim floating shards that add depth behind the main shapes. */
  private scatterDecor(B: BabylonModule, scene: import('@babylonjs/core').Scene): void {
    const shard = new B.StandardMaterial('shard', scene);
    shard.diffuseColor = new B.Color3(0.55, 0.65, 0.9);
    shard.emissiveColor = new B.Color3(0.06, 0.09, 0.18);
    shard.specularColor = new B.Color3(0.2, 0.2, 0.3);
    shard.alpha = 0.55;

    const count = 14;
    for (let i = 0; i < count; i++) {
      const box = B.MeshBuilder.CreateBox('shard' + i, { size: 0.18 + Math.random() * 0.22 }, scene);
      box.material = shard;
      box.position = new B.Vector3(
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 9,
        (Math.random() - 0.5) * 10 - 2,
      );
      box.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    }
  }

  private prefersReducedMotion(): boolean {
    return (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }
}
