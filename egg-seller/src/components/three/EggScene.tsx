import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { useTheme } from '../../context/ThemeContext.tsx';

/**
 * Interactive 3D egg-tray display. Converted from the original imperative
 * Three.js `script.js` (`initThreeJS` / `arrangeEggs` / `createEgg` / `renderEggs`)
 * into a self-contained React component. Uses `three` (npm) + `OrbitControls`.
 * `available` = number of eggs to render on two 6×5 trays.
 */
const COLS = 6;
const ROWS = 5;
const SPACING = 0.84;
const TRAY_POSITIONS = [{ x: -2.8, z: 0 }, { x: 2.8, z: 0 }];

function sceneBackground(theme: 'light' | 'dark'): number {
    return theme === 'dark' ? 0x241a10 : 0xfffaf5;
}

export default function EggScene({ available }: { available: number }) {
    const { theme } = useTheme();
    const containerRef = useRef<HTMLDivElement | null>(null);
    const sceneRef = useRef<THREE.Scene | null>(null);
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
    const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
    const controlsRef = useRef<OrbitControls | null>(null);
    const eggsRef = useRef<THREE.Object3D[]>([]);
    const rafRef = useRef<number | null>(null);

    // Build scene once.
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(sceneBackground(theme));
        sceneRef.current = scene;

        const camera = new THREE.PerspectiveCamera(45, container.clientWidth / Math.max(container.clientHeight, 1), 0.1, 1000);
        camera.position.set(0, 8, 11);
        cameraRef.current = camera;

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(container.clientWidth, container.clientHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        container.appendChild(renderer.domElement);
        rendererRef.current = renderer;

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.maxPolarAngle = Math.PI / 2.1;
        controls.minDistance = 5;
        controls.maxDistance = 20;
        controls.target.set(0, 0, 0);
        controlsRef.current = controls;

        scene.add(new THREE.AmbientLight(0xffffff, 0.65));

        const directionalLight = new THREE.DirectionalLight(0xfff5e6, 0.85);
        directionalLight.position.set(10, 15, 8);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 1024;
        directionalLight.shadow.mapSize.height = 1024;
        scene.add(directionalLight);

        const fillLight = new THREE.DirectionalLight(0xffeedd, 0.4);
        fillLight.position.set(-8, 5, -5);
        scene.add(fillLight);

        const onResize = () => {
            if (!containerRef.current || !cameraRef.current || !rendererRef.current) return;
            const c = containerRef.current;
            cameraRef.current.aspect = c.clientWidth / Math.max(c.clientHeight, 1);
            cameraRef.current.updateProjectionMatrix();
            rendererRef.current.setSize(c.clientWidth, c.clientHeight);
        };
        window.addEventListener('resize', onResize);

        const animate = () => {
            rafRef.current = requestAnimationFrame(animate);
            controls.update();
            renderer.render(scene, camera);
        };
        animate();

        return () => {
            window.removeEventListener('resize', onResize);
            if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
            controls.dispose();
            renderer.dispose();
            renderer.domElement.remove();
            scene.clear();
            sceneRef.current = null;
            cameraRef.current = null;
            rendererRef.current = null;
            controlsRef.current = null;
            eggsRef.current = [];
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Re-apply background on theme change.
    useEffect(() => {
        if (sceneRef.current) sceneRef.current.background = new THREE.Color(sceneBackground(theme));
    }, [theme]);

    // Rebuild eggs when availability changes.
    useEffect(() => {
        const scene = sceneRef.current;
        if (!scene) return;
        arrangeEggs(scene, eggsRef, Math.max(0, Math.floor(available)));
        if (controlsRef.current) controlsRef.current.target.set(0, 0, 0);
    }, [available, theme]);

    return <div ref={containerRef} className="egg-display" role="img" aria-label="Interactive 3D display of available eggs on trays" />;
}

/* ---------------- 3D construction (from original script.js) ---------------- */

let eggGeometry: THREE.BufferGeometry | null = null;
let brownMaterial: THREE.MeshStandardMaterial | null = null;
let whiteMaterial: THREE.MeshStandardMaterial | null = null;
let trayGeometry: THREE.BufferGeometry | null = null;
let trayMaterial: THREE.MeshStandardMaterial | null = null;
let speckleGeometry: THREE.BufferGeometry | null = null;
let speckleMaterial: THREE.MeshStandardMaterial | null = null;

function ensureSharedGeometry(): void {
    if (eggGeometry) return;

    const points: THREE.Vector2[] = [];
    for (let i = 0; i <= 30; i++) {
        const t = (i / 30) * Math.PI;
        const x = Math.sin(t) * (1 + 0.16 * Math.cos(t));
        const y = -Math.cos(t) * 1.38;
        points.push(new THREE.Vector2(x, y));
    }
    const geo = new THREE.LatheGeometry(points, 32);
    geo.scale(0.3, 0.3, 0.3);
    eggGeometry = geo;

    brownMaterial = new THREE.MeshStandardMaterial({ color: 0xd2b48c, roughness: 0.6, metalness: 0.1 });
    whiteMaterial = new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.5, metalness: 0.05 });
    trayGeometry = new THREE.CylinderGeometry(0.2, 0.15, 0.1, 16);
    trayMaterial = new THREE.MeshStandardMaterial({ color: 0x2d2d2d, roughness: 0.8 });
    speckleGeometry = new THREE.SphereGeometry(0.004, 4, 4);
    speckleMaterial = new THREE.MeshStandardMaterial({ color: 0xa18262, roughness: 0.8 });
}

function clearScene(scene: THREE.Scene, eggsRef: { current: THREE.Object3D[] }): void {
    for (const obj of eggsRef.current) scene.remove(obj);
    eggsRef.current = [];
}

function createEgg(x: number, y: number, z: number, index: number): THREE.Group {
    ensureSharedGeometry();
    const group = new THREE.Group();
    const material = index % 2 === 0 ? brownMaterial! : whiteMaterial!;
    const eggMesh = new THREE.Mesh(eggGeometry!, material);
    eggMesh.castShadow = true;
    eggMesh.receiveShadow = true;
    eggMesh.position.y = 0.2;
    eggMesh.rotation.z = (Math.random() - 0.5) * 0.12;
    eggMesh.rotation.x = (Math.random() - 0.5) * 0.12;
    eggMesh.rotation.y = Math.random() * Math.PI;

    if (index % 2 === 0) {
        for (let i = 0; i < 5; i++) {
            const speckle = new THREE.Mesh(speckleGeometry!, speckleMaterial!);
            const phi = Math.random() * Math.PI;
            const theta = Math.random() * Math.PI * 2;
            const r = 0.3;
            speckle.position.set(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi) * 1.38 * 0.3, r * Math.sin(phi) * Math.sin(theta));
            eggMesh.add(speckle);
        }
    }
    group.add(eggMesh);

    const cupMesh = new THREE.Mesh(trayGeometry!, trayMaterial!);
    cupMesh.position.y = -0.15;
    cupMesh.receiveShadow = true;
    group.add(cupMesh);

    group.position.set(x, y, z);
    return group;
}

function arrangeEggs(scene: THREE.Scene, eggsRef: { current: THREE.Object3D[] }, count: number): void {
    clearScene(scene, eggsRef);
    if (count === 0) return;
    ensureSharedGeometry();

    const localOffsetX = -((COLS - 1) * SPACING) / 2;
    const localOffsetZ = -((ROWS - 1) * SPACING) / 2;
    let eggIndex = 0;

    const trayMat = new THREE.MeshStandardMaterial({ color: 0xe6ccb2, roughness: 0.9, metalness: 0.02 });

    for (let t = 0; t < 2; t++) {
        if (eggIndex >= count && t > 0) break;

        const trayWidth = COLS * SPACING + 0.22;
        const trayDepth = ROWS * SPACING + 0.22;

        const trayBase = new THREE.Mesh(new THREE.BoxGeometry(trayWidth, 0.05, trayDepth), trayMat);
        trayBase.position.set(TRAY_POSITIONS[t].x, -0.32, TRAY_POSITIONS[t].z);
        trayBase.receiveShadow = true;
        scene.add(trayBase);
        eggsRef.current.push(trayBase);

        const pocketGeo = new THREE.CylinderGeometry(0.41, 0.22, 0.25, 4, 1, false);
        const pillarGeo = new THREE.CylinderGeometry(0.12, 0.22, 0.38, 4);

        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const x = TRAY_POSITIONS[t].x + localOffsetX + c * SPACING;
                const z = TRAY_POSITIONS[t].z + localOffsetZ + r * SPACING;

                const pocket = new THREE.Mesh(pocketGeo, trayMat);
                pocket.position.set(x, -0.21, z);
                pocket.rotation.y = Math.PI / 4;
                pocket.receiveShadow = true;
                scene.add(pocket);
                eggsRef.current.push(pocket);

                if (c < COLS - 1 && r < ROWS - 1) {
                    const pillar = new THREE.Mesh(pillarGeo, trayMat);
                    pillar.position.set(x + SPACING / 2, -0.14, z + SPACING / 2);
                    pillar.rotation.y = Math.PI / 4;
                    pillar.castShadow = true;
                    pillar.receiveShadow = true;
                    scene.add(pillar);
                    eggsRef.current.push(pillar);
                }

                if (eggIndex < count && ((t === 0 && eggIndex < 30) || (t === 1 && eggIndex >= 30))) {
                    const egg = createEgg(x, -0.05, z, eggIndex);
                    scene.add(egg);
                    eggsRef.current.push(egg);
                    eggIndex++;
                }
            }
        }
    }
}
