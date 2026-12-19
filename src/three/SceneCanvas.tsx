import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GRADUATION_CONFIG } from '../data/graduationConfig';
import {
  createBokehTexture,
  createFlareTexture,
  createInvitationCardTexture,
  createPaperTexture,
  createPolaroidTexture,
  createWaxSealTextures,
} from './textures';

export interface ScrollPhases {
  /** 0..1 across the hero + envelope opening track */
  envelopeProgress: number;
  /** 0..1 across the 4-milestone Polaroid fly-through track */
  storyProgress: number;
  /** 0..1 from start of Save the Date to Quote */
  saveDateProgress: number;
  /** 0..1 across the rest of the page (Quote -> Footer) */
  restProgress: number;
  /** Overall page progress 0..1 */
  totalProgress: number;
}

interface SceneCanvasProps {
  phasesRef: React.MutableRefObject<ScrollPhases>;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export const SceneCanvas: React.FC<SceneCanvasProps> = ({ phasesRef }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 120);
    camera.position.set(0, 0, 8.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    // =========================================================================
    // LIGHTING
    // =========================================================================
    const hemiLight = new THREE.HemisphereLight('#fff4df', '#1e2230', 1.1);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff1d6', 2.2);
    keyLight.position.set(4.5, 5.5, 7.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#e8bd72', 1.65);
    rimLight.position.set(-5.0, 2.5, -3.5);
    scene.add(rimLight);

    const warmPoint = new THREE.PointLight('#ffdca2', 1.9, 18);
    warmPoint.position.set(0, 1.5, 4.2);
    scene.add(warmPoint);

    // =========================================================================
    // 1. PERSISTENT AMBIENT LAYER: BOKEH + STARDUST + 3D FALLING PETALS
    // =========================================================================
    const bokehTexture = createBokehTexture();
    const bokehColors = ['#C5944E', '#A87C44', '#D7B06C', '#62799A', '#9A6D44'];
    const bokehSprites: Array<{
      sprite: THREE.Sprite;
      baseX: number;
      baseY: number;
      speed: number;
      phase: number;
      amp: number;
    }> = [];

    for (let i = 0; i < 32; i++) {
      const mat = new THREE.SpriteMaterial({
        map: bokehTexture,
        color: bokehColors[i % bokehColors.length],
        transparent: true,
        opacity: 0.14 + Math.random() * 0.24,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      const scale = 1.1 + Math.random() * 3.1;
      sprite.scale.set(scale, scale, 1);
      const bx = (Math.random() - 0.5) * 18;
      const by = (Math.random() - 0.5) * 11;
      const bz = -4 - Math.random() * 14;
      sprite.position.set(bx, by, bz);
      scene.add(sprite);
      bokehSprites.push({
        sprite,
        baseX: bx,
        baseY: by,
        speed: 0.18 + Math.random() * 0.32,
        phase: Math.random() * Math.PI * 2,
        amp: 0.28 + Math.random() * 0.45,
      });
    }

    // Starfield dust particles
    const starCount = 460;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 26;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 16;
      starPositions[i * 3 + 2] = -16 + Math.random() * 20;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: '#F5E9D3',
      size: 0.042,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // 3D Curved Drifting Petals (white, blush, pale champagne)
    const petalShape = new THREE.Shape();
    petalShape.moveTo(0, 0);
    petalShape.bezierCurveTo(0.09, 0.06, 0.11, 0.21, 0, 0.3);
    petalShape.bezierCurveTo(-0.11, 0.21, -0.09, 0.06, 0, 0);
    const petalGeo = new THREE.ShapeGeometry(petalShape, 8);
    // Slightly curve petal vertices for 3D organic silhouette
    const pPos = petalGeo.attributes.position;
    for (let i = 0; i < pPos.count; i++) {
      const px = pPos.getX(i);
      const py = pPos.getY(i);
      pPos.setZ(i, Math.sin(py * 9) * 0.025 + px * px * 1.4);
    }
    petalGeo.computeVertexNormals();

    const petalPalette = ['#F8EFE7', '#F2D6D3', '#EEDAC0', '#FBF7F0'];
    const petals: Array<{
      mesh: THREE.Mesh;
      vy: number;
      vx: number;
      rotSpeed: THREE.Vector3;
      swayPhase: number;
    }> = [];

    for (let i = 0; i < 42; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: petalPalette[i % petalPalette.length],
        roughness: 0.55,
        metalness: 0.05,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      });
      const mesh = new THREE.Mesh(petalGeo, mat);
      const s = 0.5 + Math.random() * 0.75;
      mesh.scale.set(s, s, s);
      mesh.position.set(
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 10,
        -5 + Math.random() * 9.5
      );
      mesh.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      scene.add(mesh);
      petals.push({
        mesh,
        vy: 0.28 + Math.random() * 0.35,
        vx: (Math.random() - 0.5) * 0.2,
        rotSpeed: new THREE.Vector3(
          (Math.random() - 0.5) * 1.1,
          (Math.random() - 0.5) * 1.3,
          (Math.random() - 0.5) * 0.9
        ),
        swayPhase: Math.random() * Math.PI * 2,
      });
    }

    // =========================================================================
    // 2. ACT 1: 3D SAGE ENVELOPE + WAX SEAL + EMERGING INVITATION CARD
    // =========================================================================
    const envelopeRoot = new THREE.Group();
    scene.add(envelopeRoot);

    const envW = 2.6;
    const envH = 3.55;
    const halfW = envW / 2;
    const halfH = envH / 2;

    const sageOuterTex = createPaperTexture('#98A286', 12);
    const sagePocketTex = createPaperTexture('#8D977B', 11);
    const sageInnerTex = createPaperTexture('#F1ECE0', 8);

    const envelopeBody = new THREE.Group();
    envelopeRoot.add(envelopeBody);

    // Back panel of envelope
    const backMat = new THREE.MeshStandardMaterial({
      map: sageInnerTex,
      roughness: 0.85,
      metalness: 0.02,
      transparent: true,
    });
    const backMesh = new THREE.Mesh(new THREE.PlaneGeometry(envW, envH), backMat);
    backMesh.position.z = -0.04;
    envelopeBody.add(backMesh);

    // Subtle dark sage exterior backing
    const backOuterMat = new THREE.MeshStandardMaterial({
      map: sageOuterTex,
      roughness: 0.85,
      side: THREE.BackSide,
      transparent: true,
    });
    const backOuter = new THREE.Mesh(new THREE.PlaneGeometry(envW, envH), backOuterMat);
    backOuter.position.z = -0.042;
    envelopeBody.add(backOuter);

    // Helper for folded envelope triangles
    const makeTriangleMesh = (
      pts: [number, number][],
      colorHex: string,
      zPos: number,
      doubleSided = false
    ) => {
      const shape = new THREE.Shape();
      shape.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        shape.lineTo(pts[i][0], pts[i][1]);
      }
      shape.closePath();
      const geo = new THREE.ShapeGeometry(shape);
      const mat = new THREE.MeshStandardMaterial({
        map: sagePocketTex,
        color: colorHex,
        roughness: 0.82,
        metalness: 0.03,
        side: doubleSided ? THREE.DoubleSide : THREE.FrontSide,
        transparent: true,
      });
      const m = new THREE.Mesh(geo, mat);
      m.position.z = zPos;
      return m;
    };

    // Left pocket triangle
    const leftFlap = makeTriangleMesh(
      [
        [-halfW, halfH],
        [0, 0.02],
        [-halfW, -halfH],
      ],
      '#C9D1B9',
      0.045
    );
    envelopeBody.add(leftFlap);

    // Right pocket triangle
    const rightFlap = makeTriangleMesh(
      [
        [halfW, halfH],
        [halfW, -halfH],
        [0, 0.02],
      ],
      '#BEC7AE',
      0.046
    );
    envelopeBody.add(rightFlap);

    // Bottom pocket triangle
    const bottomFlap = makeTriangleMesh(
      [
        [-halfW, -halfH],
        [halfW, -halfH],
        [0, 0.16],
      ],
      '#D6DEC7',
      0.055
    );
    envelopeBody.add(bottomFlap);

    // Thin fold crease lines for crisp tactile definition
    const creaseMat = new THREE.LineBasicMaterial({
      color: '#5C654E',
      transparent: true,
      opacity: 0.38,
    });
    const creasePoints = [
      new THREE.Vector3(-halfW, -halfH, 0.06),
      new THREE.Vector3(0, 0.16, 0.06),
      new THREE.Vector3(halfW, -halfH, 0.06),
    ];
    const bottomCrease = new THREE.Line(new THREE.BufferGeometry().setFromPoints(creasePoints), creaseMat);
    envelopeBody.add(bottomCrease);

    // Top Hinged Flap (pivots around y = +halfH)
    const topFlapPivot = new THREE.Group();
    topFlapPivot.position.set(0, halfH, 0.065);
    envelopeBody.add(topFlapPivot);

    const topFlapShape = new THREE.Shape();
    topFlapShape.moveTo(-halfW, 0);
    topFlapShape.lineTo(halfW, 0);
    topFlapShape.lineTo(0, -halfH - 0.12);
    topFlapShape.closePath();

    const topFlapOuterMat = new THREE.MeshStandardMaterial({
      map: sageOuterTex,
      color: '#DCE4CE',
      roughness: 0.78,
      metalness: 0.03,
      transparent: true,
    });
    const topFlapInnerMat = new THREE.MeshStandardMaterial({
      map: sageInnerTex,
      color: '#F5EFE2',
      roughness: 0.85,
      side: THREE.BackSide,
      transparent: true,
    });

    const topFlapOuter = new THREE.Mesh(new THREE.ShapeGeometry(topFlapShape), topFlapOuterMat);
    const topFlapInner = new THREE.Mesh(new THREE.ShapeGeometry(topFlapShape), topFlapInnerMat);
    topFlapInner.position.z = -0.004;
    topFlapPivot.add(topFlapOuter);
    topFlapPivot.add(topFlapInner);

    // 3D Crimson Wax Seal attached to the tip of the top flap
    const { map: waxMap, bumpMap: waxBump } = createWaxSealTextures();
    const waxGeo = new THREE.CylinderGeometry(0.32, 0.34, 0.055, 36);
    waxGeo.rotateX(Math.PI / 2);
    const waxMat = new THREE.MeshStandardMaterial({
      map: waxMap,
      bumpMap: waxBump,
      bumpScale: 0.04,
      roughness: 0.32,
      metalness: 0.08,
      emissive: new THREE.Color('#FF6B35'),
      emissiveIntensity: 0,
      transparent: true,
    });
    const waxSeal = new THREE.Mesh(waxGeo, waxMat);
    waxSeal.position.set(0, -halfH + 0.05, 0.035);
    topFlapPivot.add(waxSeal);

    // Wax seal glow sprite (illuminates right before breaking the seal)
    const flareTexture = createFlareTexture();
    const sealGlowMat = new THREE.SpriteMaterial({
      map: flareTexture,
      color: '#FFAE66',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sealGlow = new THREE.Sprite(sealGlowMat);
    sealGlow.scale.set(1.8, 1.8, 1);
    sealGlow.position.set(0, -halfH + 0.05, 0.09);
    topFlapPivot.add(sealGlow);

    // 3D Invitation Card tucked inside the envelope
    const cardTexture = createInvitationCardTexture();
    const cardMat = new THREE.MeshStandardMaterial({
      map: cardTexture,
      roughness: 0.65,
      metalness: 0.06,
      transparent: true,
    });
    const cardMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.38, 3.22), cardMat);
    cardMesh.position.set(0, -0.02, 0.01);
    envelopeRoot.add(cardMesh);

    const envelopeFadeMaterials: THREE.Material[] = [
      backMat,
      backOuterMat,
      leftFlap.material as THREE.Material,
      rightFlap.material as THREE.Material,
      bottomFlap.material as THREE.Material,
      topFlapOuterMat,
      topFlapInnerMat,
      waxMat,
      creaseMat,
    ];

    // =========================================================================
    // 3. ACT 2: 3D Z-DEPTH POLAROID MEMORY TUNNEL
    // =========================================================================
    const polaroidGroup = new THREE.Group();
    scene.add(polaroidGroup);

    const polaroidMeshes: Array<{
      mesh: THREE.Mesh;
      mat: THREE.MeshStandardMaterial;
      baseX: number;
      baseY: number;
      baseZ: number;
      baseRotZ: number;
      baseRotY: number;
    }> = [];

    GRADUATION_CONFIG.milestones.forEach((m, index) => {
      const tex = createPolaroidTexture(m);
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.45,
        metalness: 0.05,
        transparent: true,
        opacity: 0,
      });
      // Slight 3D slab so edges feel physical
      const geo = new THREE.BoxGeometry(2.05, 2.48, 0.035);
      const sideMat = new THREE.MeshStandardMaterial({
        color: '#E7DFD0',
        roughness: 0.6,
        transparent: true,
        opacity: 0,
      });
      const mesh = new THREE.Mesh(geo, [sideMat, sideMat, sideMat, sideMat, mat, sideMat]);

      // Alternate left / right opposite the HTML story card
      const isCardRight = m.side === 'right';
      const bx = isCardRight ? -1.45 : 1.45;
      const by = (index % 2 === 0 ? 0.14 : -0.1) + 0.05;
      const bz = -index * 7.8;
      const rotZ = isCardRight ? -0.065 : 0.065;
      const rotY = isCardRight ? 0.14 : -0.14;

      mesh.position.set(bx, by, bz);
      mesh.rotation.set(0.02, rotY, rotZ);
      polaroidGroup.add(mesh);

      polaroidMeshes.push({
        mesh,
        mat,
        baseX: bx,
        baseY: by,
        baseZ: bz,
        baseRotZ: rotZ,
        baseRotY: rotY,
      });
    });

    // =========================================================================
    // 4. ACT 3+: 3D GRADUATION CENTERPIECE (LUXURY MORTARBOARD + GOLD RINGS)
    // =========================================================================
    const emblemGroup = new THREE.Group();
    scene.add(emblemGroup);

    const goldMat = new THREE.MeshStandardMaterial({
      color: '#E5BE73',
      metalness: 0.92,
      roughness: 0.18,
      emissive: '#3D2A0C',
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0,
    });

    const roseGoldMat = new THREE.MeshStandardMaterial({
      color: '#D8A88C',
      metalness: 0.88,
      roughness: 0.22,
      emissive: '#2D1A12',
      emissiveIntensity: 0.2,
      transparent: true,
      opacity: 0,
    });

    const obsidianCapMat = new THREE.MeshStandardMaterial({
      color: '#191B22',
      metalness: 0.35,
      roughness: 0.38,
      emissive: '#0B0C10',
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0,
    });

    // Interlocking Gold Halo Ring (reminiscent of the luxury rings in the video!)
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.052, 28, 96), goldMat);
    outerRing.rotation.set(Math.PI * 0.18, Math.PI * 0.15, 0);
    emblemGroup.add(outerRing);

    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.042, 28, 96), roseGoldMat);
    innerRing.rotation.set(Math.PI * 0.48, -Math.PI * 0.22, 0.3);
    emblemGroup.add(innerRing);

    // Sculpted 3D Graduation Mortarboard floating elegantly at the center of the rings
    const capGroup = new THREE.Group();
    emblemGroup.add(capGroup);

    // Square mortarboard top plate (rotated 45 deg like a diamond)
    const boardGeo = new THREE.BoxGeometry(0.95, 0.048, 0.95);
    const boardMesh = new THREE.Mesh(boardGeo, obsidianCapMat);
    boardMesh.position.y = 0.22;
    boardMesh.rotation.y = Math.PI / 4;
    capGroup.add(boardMesh);

    // Thin gold bevel frame along mortarboard edge
    const boardRimGeo = new THREE.BoxGeometry(0.985, 0.02, 0.985);
    const boardRim = new THREE.Mesh(boardRimGeo, goldMat);
    boardRim.position.y = 0.22;
    boardRim.rotation.y = Math.PI / 4;
    capGroup.add(boardRim);

    // Fitted skullcap crown beneath board
    const crownGeo = new THREE.CylinderGeometry(0.32, 0.38, 0.28, 32);
    const crownMesh = new THREE.Mesh(crownGeo, obsidianCapMat);
    crownMesh.position.y = 0.06;
    capGroup.add(crownMesh);

    // Gold band at bottom of crown
    const crownBand = new THREE.Mesh(new THREE.TorusGeometry(0.375, 0.016, 16, 48), goldMat);
    crownBand.rotation.x = Math.PI / 2;
    crownBand.position.y = -0.065;
    capGroup.add(crownBand);

    // Gold center button on top of mortarboard
    const buttonMesh = new THREE.Mesh(new THREE.SphereGeometry(0.052, 20, 20), goldMat);
    buttonMesh.scale.set(1, 0.55, 1);
    buttonMesh.position.y = 0.255;
    capGroup.add(buttonMesh);

    // Gold tassel cord & drop
    const tasselPivot = new THREE.Group();
    tasselPivot.position.set(0, 0.255, 0);
    capGroup.add(tasselPivot);

    const cordCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.35, -0.01, 0.22),
      new THREE.Vector3(0.54, -0.05, 0.14),
      new THREE.Vector3(0.56, -0.34, 0.12),
    ]);
    const cordMesh = new THREE.Mesh(new THREE.TubeGeometry(cordCurve, 24, 0.014, 10, false), goldMat);
    tasselPivot.add(cordMesh);

    const tasselBell = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.16, 16), goldMat);
    tasselBell.position.set(0.56, -0.41, 0.12);
    tasselPivot.add(tasselBell);

    // Specular star glint on top of the gold ring
    const emblemFlareMat = new THREE.SpriteMaterial({
      map: flareTexture,
      color: '#FFF2CC',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const emblemFlare = new THREE.Sprite(emblemFlareMat);
    emblemFlare.scale.set(1.35, 1.35, 1);
    emblemFlare.position.set(0.42, 0.72, 0.45);
    emblemGroup.add(emblemFlare);

    // =========================================================================
    // RESIZE & MOUSE PARALLAX
    // =========================================================================
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const onPointerMove = (e: PointerEvent) => {
      pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.targetY = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // =========================================================================
    // ANIMATION LOOP
    // =========================================================================
    const clock = new THREE.Clock();
    let rafId = 0;

    // Smoothed phase values to ensure silky motion even with discrete mouse wheel ticks
    const smooth: ScrollPhases = {
      envelopeProgress: 0,
      storyProgress: 0,
      saveDateProgress: 0,
      restProgress: 0,
      totalProgress: 0,
    };

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      const target = phasesRef.current;
      const damp = 1 - Math.exp(-8.5 * dt);
      smooth.envelopeProgress = lerp(smooth.envelopeProgress, target.envelopeProgress, damp);
      smooth.storyProgress = lerp(smooth.storyProgress, target.storyProgress, damp);
      smooth.saveDateProgress = lerp(smooth.saveDateProgress, target.saveDateProgress, damp);
      smooth.restProgress = lerp(smooth.restProgress, target.restProgress, damp);
      smooth.totalProgress = lerp(smooth.totalProgress, target.totalProgress, damp);

      pointer.x = lerp(pointer.x, pointer.targetX, 1 - Math.exp(-4 * dt));
      pointer.y = lerp(pointer.y, pointer.targetY, 1 - Math.exp(-4 * dt));

      const isMobile = window.innerWidth < 840;

      // Subtle camera breathing & pointer parallax
      camera.position.x = pointer.x * 0.22;
      camera.position.y = pointer.y * 0.14;
      camera.lookAt(0, 0, 0);

      // 1. Animate ambient bokeh, stars & drifting petals
      for (const b of bokehSprites) {
        b.sprite.position.x = b.baseX + Math.sin(elapsed * b.speed + b.phase) * b.amp;
        b.sprite.position.y =
          b.baseY + Math.cos(elapsed * b.speed * 0.8 + b.phase) * b.amp + smooth.totalProgress * 2.2;
        if (b.sprite.position.y > 7.5) b.sprite.position.y -= 15;
      }

      stars.rotation.y = elapsed * 0.015;
      stars.position.y = smooth.totalProgress * 1.4;

      for (const p of petals) {
        p.mesh.position.y -= p.vy * dt;
        p.mesh.position.x += (p.vx + Math.sin(elapsed * 0.9 + p.swayPhase) * 0.25) * dt;
        p.mesh.rotation.x += p.rotSpeed.x * dt;
        p.mesh.rotation.y += p.rotSpeed.y * dt;
        p.mesh.rotation.z += p.rotSpeed.z * dt;

        if (p.mesh.position.y < -5.8) {
          p.mesh.position.y = 5.8;
          p.mesh.position.x = (Math.random() - 0.5) * 14;
        }
      }

      // 2. ACT 1 — ENVELOPE & CARD CHOREOGRAPHY
      const ep = smooth.envelopeProgress;
      const envVisible = ep < 0.99;
      envelopeRoot.visible = envVisible;

      if (envVisible) {
        const centerT = smoothstep(0.0, 0.18, ep);
        const sealGlowT = smoothstep(0.1, 0.22, ep) * (1 - smoothstep(0.24, 0.34, ep));
        const flapOpenT = smoothstep(0.2, 0.44, ep);
        const cardRiseT = smoothstep(0.36, 0.66, ep);
        const envDropT = smoothstep(0.56, 0.78, ep);
        const cardHandOffT = smoothstep(0.72, 0.88, ep); // Crossfades to razor-sharp HTML invitation card
        const cardExitT = smoothstep(0.88, 1.0, ep);

        const restX = isMobile ? 0 : 1.35;
        envelopeRoot.position.x = lerp(restX, 0, centerT);
        envelopeRoot.position.y = Math.sin(elapsed * 1.1) * 0.06 * (1 - cardRiseT);
        envelopeRoot.rotation.z = lerp(-0.045, 0, centerT);
        envelopeRoot.rotation.y = lerp(-0.14, 0, centerT) + pointer.x * 0.06 * (1 - cardHandOffT);
        envelopeRoot.rotation.x = pointer.y * 0.04 * (1 - cardHandOffT);

        // Seal illuminates and pops off cleanly as flap starts opening
        waxMat.emissiveIntensity = sealGlowT * 1.9;
        sealGlowMat.opacity = sealGlowT * 0.95;
        const sealScale = 1 + sealGlowT * 0.18 - smoothstep(0.25, 0.36, ep) * 1.0;
        waxSeal.scale.setScalar(Math.max(0.001, sealScale));
        waxSeal.visible = sealScale > 0.02;

        // Top flap hinges upward open
        topFlapPivot.rotation.x = -flapOpenT * Math.PI * 0.94;

        // Envelope body drops away smoothly once card rises
        envelopeBody.position.y = -envDropT * 3.8;
        envelopeBody.position.z = -envDropT * 1.6;
        const envOpacity = 1 - smoothstep(0.62, 0.8, ep);
        for (const m of envelopeFadeMaterials) {
          m.opacity = m === creaseMat ? envOpacity * 0.38 : envOpacity;
        }

        // Invitation card stays strictly tucked inside the envelope pocket (z = 0.01)
        // while sliding upward out of the opening, then glides forward as envelope drops away.
        const slideOutT = smoothstep(0.36, 0.58, ep);
        const presentT = smoothstep(0.56, 0.76, ep);
        const cardScale = isMobile ? lerp(0.92, 0.98, presentT) : lerp(0.98, 1.12, presentT);
        cardMesh.scale.setScalar(cardScale);
        cardMesh.position.y = lerp(-0.02, 1.95, slideOutT) - presentT * 1.95;
        cardMesh.position.z = lerp(0.01, 0.65, presentT) - cardExitT * 1.2;
        // Fade 3D card out smoothly as the razor-sharp HTML invitation card takes over
        cardMat.opacity = (1 - cardHandOffT) * (1 - cardExitT);
      }

      // 3. ACT 2 — 3D POLAROID TUNNEL CHOREOGRAPHY
      const sp = smooth.storyProgress;
      const storyActive = sp > 0.005 && sp < 0.995;
      polaroidGroup.visible = storyActive;

      if (storyActive) {
        // Camera travel distance along Z: covers all 4 polaroids spaced 7.8 units apart
        const travelZ = lerp(-4.5, 29.5, sp);
        polaroidMeshes.forEach((p, idx) => {
          const z = p.baseZ + travelZ;
          p.mesh.position.z = z;

          // Responsive horizontal offset on smaller viewports
          const xScale = isMobile ? 0.35 : 1.0;
          p.mesh.position.x = p.baseX * xScale;
          p.mesh.position.y = p.baseY + Math.sin(elapsed * 0.9 + idx * 1.4) * 0.07;

          // Fade in smoothly in distance, stay crisp near z=0..2, sweep away past z=3.2..6.5
          const fadeIn = smoothstep(-22, -6.5, z);
          const fadeOut = 1 - smoothstep(2.6, 5.8, z);
          const alpha = clamp01(fadeIn * fadeOut);
          p.mat.opacity = alpha;
          const sideMats = p.mesh.material as THREE.MeshStandardMaterial[];
          sideMats[0].opacity = alpha;

          // Gentle tilt that straightens slightly as it reaches hero focus
          const focusProximity = 1 - clamp01(Math.abs(z - 1.0) / 8);
          p.mesh.rotation.y = p.baseRotY * (1 - focusProximity * 0.35) + pointer.x * 0.08;
          p.mesh.rotation.z = p.baseRotZ * (1 - focusProximity * 0.25);
        });
      }

      // 4. ACT 3+ — 3D GRADUATION CENTERPIECE (MORTARBOARD + INTERLOCKING RINGS)
      const emergeT = smoothstep(0.62, 0.98, sp);
      const saveT = smooth.saveDateProgress;
      const restT = smooth.restProgress;

      const emblemOpacity = clamp01(emergeT + smoothstep(0.0, 0.2, saveT));
      emblemGroup.visible = emblemOpacity > 0.01;

      if (emblemGroup.visible) {
        goldMat.opacity = emblemOpacity;
        roseGoldMat.opacity = emblemOpacity;
        obsidianCapMat.opacity = emblemOpacity;

        // Position choreography:
        // - During late story tunnel: emerges from z = -9 toward center
        // - During Save the Date (saveT 0..0.55): hero centered in upper third (x=0, y=1.08, z=1.1)
        // - Transitioning to Quote & rest (saveT 0.55..1.0): glides gracefully to upper-right corner!
        const toCorner = smoothstep(0.5, 1.0, saveT);
        const cornerX = isMobile ? 0.95 : 2.55;
        const cornerY = isMobile ? 1.55 : 1.12;
        const cornerZ = isMobile ? -1.4 : -0.35;

        const heroY = isMobile ? 1.12 : 1.08;
        const heroZ = isMobile ? -0.4 : 0.95;

        const emergeZ = lerp(-8.5, heroZ, emergeT);
        const posX = lerp(0, cornerX, toCorner);
        const posY = lerp(lerp(-0.2, heroY, emergeT), cornerY, toCorner) + Math.sin(elapsed * 1.15) * 0.08;
        const posZ = lerp(emergeZ, cornerZ, toCorner);

        emblemGroup.position.set(posX, posY, posZ);

        const baseScale = isMobile ? 0.72 : 1.0;
        const scaleVal = lerp(0.45, baseScale, emergeT) * lerp(1.0, 0.76, toCorner);
        emblemGroup.scale.setScalar(scaleVal);

        // Smooth sculptural rotation driven by time + scroll
        outerRing.rotation.y = elapsed * 0.42 + saveT * 2.2 + restT * 3.4;
        outerRing.rotation.x = Math.PI * 0.22 + Math.sin(elapsed * 0.5) * 0.14;

        innerRing.rotation.y = -elapsed * 0.34 - saveT * 1.8;
        innerRing.rotation.z = 0.35 + Math.cos(elapsed * 0.45) * 0.18;

        capGroup.rotation.y = elapsed * 0.36 + saveT * 1.6 + restT * 2.2;
        capGroup.rotation.x = 0.18 + Math.sin(elapsed * 0.7) * 0.07;
        capGroup.rotation.z = Math.cos(elapsed * 0.6) * 0.06;

        // Tassel gentle pendulum sway
        tasselPivot.rotation.z = Math.sin(elapsed * 1.8) * 0.06;

        // Specular glint flares most brightly at Save the Date moment
        const glintPulse = 0.65 + 0.35 * Math.sin(elapsed * 2.3);
        emblemFlareMat.opacity = emblemOpacity * (0.45 + 0.55 * (1 - toCorner)) * glintPulse;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [phasesRef]);

  return <div ref={mountRef} className="scene-canvas" aria-hidden="true" />;
};
