import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GRADUATION_CONFIG } from '../data/graduationConfig';
import {
  createBokehTexture,
  createCloudTextures,
  createEnvelopeLinerTexture,
  createFlareTexture,
  createInvitationCardTexture,
  createPaperTexture,
  createPolaroidTexture,
  createSoftShadowTexture,
  createWaxSealTextures,
} from './textures';
import { clamp01, lerp, smoothstep } from '../utils/math';

export interface ScrollPhases {
  envelopeProgress: number;
  storyProgress: number;
  saveDateProgress: number;
  restProgress: number;
  totalProgress: number;
}

interface SceneCanvasProps {
  phasesRef: React.MutableRefObject<ScrollPhases>;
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
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    // =========================================================================
    // DAYLIGHT STUDIO LIGHTING (for Ivory Editorial & Navy Academic theme)
    // =========================================================================
    const hemiLight = new THREE.HemisphereLight('#FFFDF8', '#D7D0C4', 1.45);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFF8EC', 1.95);
    keyLight.position.set(4.2, 5.5, 7.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#E6C37B', 1.2);
    rimLight.position.set(-5.0, 2.5, -2.5);
    scene.add(rimLight);

    const frontFill = new THREE.PointLight('#FFF3DC', 1.25, 18);
    frontFill.position.set(0, 1.2, 4.8);
    scene.add(frontFill);

    // =========================================================================
    // 0. SCROLL-DRIVEN BLUE SKY SHADER BACKDROP (GPU-Smooth, Zero Banding)
    // =========================================================================
    const skyUniforms = {
      uTopColor: { value: new THREE.Color('#B4D8F6') },
      uMidColor: { value: new THREE.Color('#DCEFFB') },
      uBotColor: { value: new THREE.Color('#F7FBFF') },
      uSunColor: { value: new THREE.Color('#FFF8E6') },
      uSunPos: { value: new THREE.Vector2(0.78, 0.82) },
      uSunStrength: { value: 0.42 },
    };

    const skyMat = new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.9999, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uTopColor;
        uniform vec3 uMidColor;
        uniform vec3 uBotColor;
        uniform vec3 uSunColor;
        uniform vec2 uSunPos;
        uniform float uSunStrength;
        varying vec2 vUv;

        void main() {
          float y = clamp(vUv.y, 0.0, 1.0);
          vec3 sky = mix(uBotColor, uMidColor, smoothstep(0.0, 0.56, y));
          sky = mix(sky, uTopColor, smoothstep(0.42, 1.0, y));

          // Soft radiant morning/afternoon sun halo
          vec2 delta = (vUv - uSunPos) * vec2(1.45, 1.0);
          float dist = length(delta);
          float sunGlow = exp(-dist * 2.6) * uSunStrength;
          sky = mix(sky, uSunColor, clamp(sunGlow, 0.0, 0.65));

          // Subtle micro-dither to prevent 8-bit gradient banding
          float dither = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
          gl_FragColor = vec4(sky + dither, 1.0);
        }
      `,
    });
    const skyQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), skyMat);
    skyQuad.frustumCulled = false;
    skyQuad.renderOrder = -100;
    scene.add(skyQuad);

    // Pre-allocated sky palette colors for zero-GC 60fps interpolation
    const skyDawnTop = new THREE.Color('#B4D8F6');
    const skyDawnMid = new THREE.Color('#DDEFFB');
    const skyDawnBot = new THREE.Color('#F7FBFF');

    const skyMiddayTop = new THREE.Color('#74B6EB');
    const skyMiddayMid = new THREE.Color('#BBE0FA');
    const skyMiddayBot = new THREE.Color('#EEF7FE');

    const skyGoldenTop = new THREE.Color('#8CC0EC');
    const skyGoldenMid = new THREE.Color('#D7E7F5');
    const skyGoldenBot = new THREE.Color('#FAECD5');

    const skyCloudTop = new THREE.Color('#CBE3F7');
    const skyCloudMid = new THREE.Color('#ECF4FC');
    const skyCloudBot = new THREE.Color('#F9FCFF');

    const sunMorningCol = new THREE.Color('#FFFBF0');
    const sunGoldenCol = new THREE.Color('#FFEAC2');

    // =========================================================================
    // 1. PERSISTENT SKY AMBIENT LAYER: 3D CLOUDS + BOKEH + SUNLIGHT MOTES + PETALS
    // =========================================================================
    const cloudTextures = createCloudTextures();
    const clouds: Array<{
      sprite: THREE.Sprite;
      mat: THREE.SpriteMaterial;
      baseX: number;
      baseY: number;
      driftSpeed: number;
      parallax: number;
      baseOpacity: number;
    }> = [];

    for (let i = 0; i < 16; i++) {
      const tex = cloudTextures[i % cloudTextures.length];
      const baseOpacity = 0.42 + Math.random() * 0.34;
      const mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: baseOpacity,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      const scaleW = 4.6 + Math.random() * 5.2;
      const scaleH = scaleW * 0.62;
      sprite.scale.set(scaleW, scaleH, 1);

      const bx = (Math.random() - 0.5) * 26;
      const by = -2.2 + Math.random() * 7.8;
      const bz = -7 - Math.random() * 13;
      sprite.position.set(bx, by, bz);
      sprite.renderOrder = -50;
      scene.add(sprite);

      clouds.push({
        sprite,
        mat,
        baseX: bx,
        baseY: by,
        driftSpeed: 0.08 + Math.random() * 0.16,
        parallax: 1.4 + Math.random() * 2.2,
        baseOpacity,
      });
    }

    const bokehTexture = createBokehTexture();
    const bokehColors = ['#FFF9E8', '#F2DCAA', '#FFFFFF', '#DCEEFF', '#F5E4C3'];
    const bokehSprites: Array<{
      sprite: THREE.Sprite;
      baseX: number;
      baseY: number;
      speed: number;
      phase: number;
      amp: number;
    }> = [];

    for (let i = 0; i < 22; i++) {
      const mat = new THREE.SpriteMaterial({
        map: bokehTexture,
        color: bokehColors[i % bokehColors.length],
        transparent: true,
        opacity: 0.16 + Math.random() * 0.16,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      const scale = 1.1 + Math.random() * 2.6;
      sprite.scale.set(scale, scale, 1);
      const bx = (Math.random() - 0.5) * 18;
      const by = (Math.random() - 0.5) * 11;
      const bz = -4.5 - Math.random() * 12;
      sprite.position.set(bx, by, bz);
      scene.add(sprite);
      bokehSprites.push({
        sprite,
        baseX: bx,
        baseY: by,
        speed: 0.16 + Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2,
        amp: 0.25 + Math.random() * 0.4,
      });
    }

    // Subtle sunlit dust motes drifting in the sky breeze
    const moteCount = 260;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePositions[i * 3] = (Math.random() - 0.5) * 24;
      motePositions[i * 3 + 1] = (Math.random() - 0.5) * 16;
      motePositions[i * 3 + 2] = -14 + Math.random() * 17;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const moteMat = new THREE.PointsMaterial({
      color: '#FFF8E2',
      size: 0.052,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    // 3D Curved Drifting Petals (bright ivory, warm champagne, soft sakura-blush, sunlit gold)
    const petalShape = new THREE.Shape();
    petalShape.moveTo(0, 0);
    petalShape.bezierCurveTo(0.09, 0.06, 0.11, 0.21, 0, 0.3);
    petalShape.bezierCurveTo(-0.11, 0.21, -0.09, 0.06, 0, 0);
    const petalGeo = new THREE.ShapeGeometry(petalShape, 8);
    const pPos = petalGeo.attributes.position;
    for (let i = 0; i < pPos.count; i++) {
      const px = pPos.getX(i);
      const py = pPos.getY(i);
      pPos.setZ(i, Math.sin(py * 9) * 0.025 + px * px * 1.4);
    }
    petalGeo.computeVertexNormals();

    const petalPalette = ['#FFFFFF', '#FFF4DE', '#F5D6D2', '#F2DFB8'];
    const petals: Array<{
      mesh: THREE.Mesh;
      vy: number;
      vx: number;
      rotSpeed: THREE.Vector3;
      swayPhase: number;
    }> = [];

    for (let i = 0; i < 34; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: petalPalette[i % petalPalette.length],
        roughness: 0.5,
        metalness: 0.05,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      });
      const mesh = new THREE.Mesh(petalGeo, mat);
      const s = 0.48 + Math.random() * 0.68;
      mesh.scale.set(s, s, s);
      mesh.position.set(
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 10,
        -5 + Math.random() * 9
      );
      mesh.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      scene.add(mesh);
      petals.push({
        mesh,
        vy: 0.22 + Math.random() * 0.28,
        vx: 0.08 + (Math.random() - 0.3) * 0.18,
        rotSpeed: new THREE.Vector3(
          (Math.random() - 0.5) * 1.0,
          (Math.random() - 0.5) * 1.2,
          (Math.random() - 0.5) * 0.85
        ),
        swayPhase: Math.random() * Math.PI * 2,
      });
    }

    const softShadowTex = createSoftShadowTexture();

    // =========================================================================
    // 2. ACT 1: HUTECH BRIGHT COBALT BLUE ENVELOPE + SUN-GOLD TRIM + RED SEAL
    // =========================================================================
    const envelopeRoot = new THREE.Group();
    scene.add(envelopeRoot);

    const envW = 3.48;
    const envH = 2.32;
    const halfW = envW / 2;
    const halfH = envH / 2;
    const topFlapLen = envH * 0.58;

    const envOuterTex = createPaperTexture('#398CD6', 8);
    const envPocketTex = createPaperTexture('#2B7AC2', 8);
    const linerTex = createEnvelopeLinerTexture();

    const envelopeBody = new THREE.Group();
    envelopeRoot.add(envelopeBody);

    // Soft studio drop shadow behind the envelope
    const envShadowMat = new THREE.MeshBasicMaterial({
      map: softShadowTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    const envShadow = new THREE.Mesh(new THREE.PlaneGeometry(envW * 1.38, envH * 1.46), envShadowMat);
    envShadow.position.set(0.06, -0.14, -0.22);
    envShadow.renderOrder = 0;
    envelopeBody.add(envShadow);

    // Back panel interior (bright warm cream gold-lattice liner)
    const backMat = new THREE.MeshStandardMaterial({
      map: linerTex,
      roughness: 0.72,
      metalness: 0.02,
      transparent: true,
    });
    const backMesh = new THREE.Mesh(new THREE.PlaneGeometry(envW, envH), backMat);
    backMesh.position.z = -0.07;
    backMesh.renderOrder = 1;
    envelopeBody.add(backMesh);

    const backOuterMat = new THREE.MeshStandardMaterial({
      map: envOuterTex,
      roughness: 0.66,
      side: THREE.BackSide,
      transparent: true,
    });
    const backOuter = new THREE.Mesh(new THREE.PlaneGeometry(envW, envH), backOuterMat);
    backOuter.position.z = -0.075;
    backOuter.renderOrder = 0;
    envelopeBody.add(backOuter);

    // Helper for bright HUTECH blue folded pocket flaps
    const makeFlapMesh = (shape: THREE.Shape, tintHex: string, zPos: number, order: number) => {
      const geo = new THREE.ShapeGeometry(shape, 16);
      const mat = new THREE.MeshStandardMaterial({
        map: envPocketTex,
        color: tintHex,
        roughness: 0.62,
        metalness: 0.04,
        side: THREE.DoubleSide,
        transparent: true,
      });
      const m = new THREE.Mesh(geo, mat);
      m.position.z = zPos;
      m.renderOrder = order;
      return m;
    };

    // Left pocket wing
    const leftShape = new THREE.Shape();
    leftShape.moveTo(-halfW, -halfH);
    leftShape.lineTo(-0.08, 0.04);
    leftShape.lineTo(-halfW, halfH);
    leftShape.closePath();
    const leftFlap = makeFlapMesh(leftShape, '#E4F1FD', 0.06, 4);
    envelopeBody.add(leftFlap);

    // Right pocket wing
    const rightShape = new THREE.Shape();
    rightShape.moveTo(halfW, -halfH);
    rightShape.lineTo(halfW, halfH);
    rightShape.lineTo(0.08, 0.04);
    rightShape.closePath();
    const rightFlap = makeFlapMesh(rightShape, '#D6E8FA', 0.065, 4);
    envelopeBody.add(rightFlap);

    // Bottom pocket flap with executive curved crest
    const bottomShape = new THREE.Shape();
    bottomShape.moveTo(-halfW, -halfH);
    bottomShape.lineTo(halfW, -halfH);
    bottomShape.lineTo(0.32, 0.08);
    bottomShape.quadraticCurveTo(0, 0.16, -0.32, 0.08);
    bottomShape.closePath();
    const bottomFlap = makeFlapMesh(bottomShape, '#F5FAFF', 0.075, 5);
    envelopeBody.add(bottomFlap);

    // Crisp HUTECH Sun-Gold fold crease lines
    const creaseMat = new THREE.LineBasicMaterial({
      color: '#F2BC38',
      transparent: true,
      opacity: 0.85,
    });
    const bottomCreasePts = [
      new THREE.Vector3(-halfW, -halfH, 0.082),
      new THREE.Vector3(-0.32, 0.08, 0.082),
      new THREE.Vector3(0, 0.12, 0.082),
      new THREE.Vector3(0.32, 0.08, 0.082),
      new THREE.Vector3(halfW, -halfH, 0.082),
    ];
    const bottomCrease = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(bottomCreasePts),
      creaseMat
    );
    bottomCrease.renderOrder = 6;
    envelopeBody.add(bottomCrease);

    // Top Hinged Flap with smooth die-cut rounded V-tip
    const topFlapPivot = new THREE.Group();
    topFlapPivot.position.set(0, halfH, 0.088);
    envelopeBody.add(topFlapPivot);

    const topFlapShape = new THREE.Shape();
    topFlapShape.moveTo(-halfW, 0);
    topFlapShape.lineTo(-0.24, -topFlapLen + 0.14);
    topFlapShape.quadraticCurveTo(0, -topFlapLen - 0.04, 0.24, -topFlapLen + 0.14);
    topFlapShape.lineTo(halfW, 0);
    topFlapShape.closePath();

    const topFlapOuterMat = new THREE.MeshStandardMaterial({
      map: envOuterTex,
      color: '#FFFFFF',
      roughness: 0.58,
      metalness: 0.04,
      transparent: true,
    });
    const topFlapInnerMat = new THREE.MeshStandardMaterial({
      map: linerTex,
      color: '#FFFFFF',
      roughness: 0.72,
      side: THREE.BackSide,
      transparent: true,
    });

    const topFlapGeo = new THREE.ShapeGeometry(topFlapShape, 20);
    const topFlapOuter = new THREE.Mesh(topFlapGeo, topFlapOuterMat);
    topFlapOuter.renderOrder = 7;
    const topFlapInner = new THREE.Mesh(topFlapGeo, topFlapInnerMat);
    topFlapInner.position.z = -0.005;
    topFlapInner.renderOrder = 2;
    topFlapPivot.add(topFlapOuter);
    topFlapPivot.add(topFlapInner);

    // Gold hairline trim tracing the rounded V-tip of the top flap
    const topTrimCurve = new THREE.CurvePath<THREE.Vector3>();
    topTrimCurve.add(
      new THREE.LineCurve3(
        new THREE.Vector3(-halfW, 0, 0.006),
        new THREE.Vector3(-0.24, -topFlapLen + 0.14, 0.006)
      )
    );
    topTrimCurve.add(
      new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-0.24, -topFlapLen + 0.14, 0.006),
        new THREE.Vector3(0, -topFlapLen - 0.04, 0.006),
        new THREE.Vector3(0.24, -topFlapLen + 0.14, 0.006)
      )
    );
    topTrimCurve.add(
      new THREE.LineCurve3(
        new THREE.Vector3(0.24, -topFlapLen + 0.14, 0.006),
        new THREE.Vector3(halfW, 0, 0.006)
      )
    );
    const topFlapTrim = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(topTrimCurve.getPoints(28)),
      creaseMat
    );
    topFlapTrim.renderOrder = 8;
    topFlapPivot.add(topFlapTrim);

    // 3D Embossed HUTECH Crimson-Red Wax Seal ("TT") perched at the rounded flap tip
    const { map: waxMap, bumpMap: waxBump } = createWaxSealTextures();
    const waxGeo = new THREE.CylinderGeometry(0.29, 0.31, 0.055, 36);
    waxGeo.rotateX(Math.PI / 2);
    const waxMat = new THREE.MeshStandardMaterial({
      map: waxMap,
      bumpMap: waxBump,
      bumpScale: 0.045,
      roughness: 0.28,
      metalness: 0.12,
      emissive: new THREE.Color('#FF5A4E'),
      emissiveIntensity: 0,
      transparent: true,
    });
    const waxSeal = new THREE.Mesh(waxGeo, waxMat);
    waxSeal.position.set(0, -topFlapLen + 0.08, 0.036);
    waxSeal.renderOrder = 9;
    topFlapPivot.add(waxSeal);

    const flareTexture = createFlareTexture();
    const sealGlowMat = new THREE.SpriteMaterial({
      map: flareTexture,
      color: '#F3CB72',
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const sealGlow = new THREE.Sprite(sealGlowMat);
    sealGlow.scale.set(1.55, 1.55, 1);
    sealGlow.position.set(0, -topFlapLen + 0.08, 0.09);
    sealGlow.renderOrder = 10;
    topFlapPivot.add(sealGlow);

    // 3D Landscape Porcelain-White Invitation Card + Soft Shadow Group
    const cardGroup = new THREE.Group();
    cardGroup.position.set(0, -0.02, 0.0);
    envelopeRoot.add(cardGroup);

    const cardW = 3.2;
    const cardH = 2.08;

    const cardShadowMat = new THREE.MeshBasicMaterial({
      map: softShadowTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const cardShadow = new THREE.Mesh(new THREE.PlaneGeometry(cardW * 1.32, cardH * 1.42), cardShadowMat);
    cardShadow.position.set(0.05, -0.1, -0.14);
    cardShadow.renderOrder = 2;
    cardGroup.add(cardShadow);

    const cardTexture = createInvitationCardTexture();
    cardTexture.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy());
    const cardMat = new THREE.MeshBasicMaterial({
      map: cardTexture,
      transparent: true,
      toneMapped: false,
    });
    const cardMesh = new THREE.Mesh(new THREE.PlaneGeometry(cardW, cardH), cardMat);
    cardMesh.renderOrder = 3;
    cardGroup.add(cardMesh);

    const envelopeFadeMaterials: THREE.Material[] = [
      envShadowMat,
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
    // 3. ACT 2: 3D Z-DEPTH POLAROID MEMORY TUNNEL (with soft gallery shadows)
    // =========================================================================
    const polaroidGroup = new THREE.Group();
    scene.add(polaroidGroup);

    const polaroidMeshes: Array<{
      group: THREE.Group;
      mat: THREE.MeshBasicMaterial;
      sideMat: THREE.MeshStandardMaterial;
      shadowMat: THREE.MeshBasicMaterial;
      baseX: number;
      baseY: number;
      baseZ: number;
      baseRotZ: number;
      baseRotY: number;
    }> = [];

    const POLAROID_SPACING = 6.2;
    const xStaggerPattern = [-1.05, 1.05, -0.72, 0.96, -1.15, 0.82, -0.88, 0.98];
    const yStaggerPattern = [0.16, -0.1, 0.22, -0.14, 0.08, 0.2, -0.12, 0.14];

    GRADUATION_CONFIG.milestones.forEach((m, index) => {
      const pGroup = new THREE.Group();

      const shadowMat = new THREE.MeshBasicMaterial({
        map: softShadowTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.65, 3.15), shadowMat);
      shadowPlane.position.set(0.06, -0.1, -0.06);
      pGroup.add(shadowPlane);

      const tex = createPolaroidTexture(m);
      tex.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy());
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0,
        toneMapped: false,
      });
      const sideMat = new THREE.MeshStandardMaterial({
        color: '#E5DDD0',
        roughness: 0.55,
        transparent: true,
        opacity: 0,
      });
      const slab = new THREE.Mesh(new THREE.BoxGeometry(2.05, 2.48, 0.035), [
        sideMat,
        sideMat,
        sideMat,
        sideMat,
        mat,
        sideMat,
      ]);
      pGroup.add(slab);

      const bx = xStaggerPattern[index % xStaggerPattern.length];
      const by = yStaggerPattern[index % yStaggerPattern.length];
      const bz = -index * POLAROID_SPACING;
      const rotZ = bx < 0 ? -0.065 : 0.065;
      const rotY = bx < 0 ? 0.12 : -0.12;

      pGroup.position.set(bx, by, bz);
      pGroup.rotation.set(0.02, rotY, rotZ);
      polaroidGroup.add(pGroup);

      polaroidMeshes.push({
        group: pGroup,
        mat,
        sideMat,
        shadowMat,
        baseX: bx,
        baseY: by,
        baseZ: bz,
        baseRotZ: rotZ,
        baseRotY: rotY,
      });
    });

    const polaroidTravelEndZ =
      Math.max(0, GRADUATION_CONFIG.milestones.length - 1) * POLAROID_SPACING + 6.8;

    // =========================================================================
    // 4. ACT 3+: 3D ORIGAMI PAPER PLANE + FLOWING SKY FLIGHT TRAIL
    // =========================================================================
    const planeGroup = new THREE.Group();
    planeGroup.visible = false;
    scene.add(planeGroup);

    // Inner model group so we can apply natural banking roll cleanly after lookAt()
    const planeModel = new THREE.Group();
    planeGroup.add(planeModel);

    const makeFoldedTriangles = (
      positions: number[],
      colorHex: string,
      roughness = 0.48
    ): { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial } => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.computeVertexNormals();
      const mat = new THREE.MeshStandardMaterial({
        color: colorHex,
        roughness,
        metalness: 0.05,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
      });
      const mesh = new THREE.Mesh(geo, mat);
      return { mesh, mat };
    };

    // Classic sleek dart origami coordinates (nose at +Z, wings along ±X, keel downward -Y)
    const nose = [0, 0.02, 1.05];
    const wingL = [-0.88, 0.14, -0.82];
    const wingR = [0.88, 0.14, -0.82];
    const innerL = [-0.14, 0.05, -0.76];
    const innerR = [0.14, 0.05, -0.76];
    const keelTail = [0, -0.28, -0.66];

    // Left & right sunlit porcelain-white upper wings
    const wingsObj = makeFoldedTriangles(
      [...nose, ...wingL, ...innerL, ...nose, ...innerR, ...wingR],
      '#FFFFFF',
      0.42
    );
    planeModel.add(wingsObj.mesh);

    // Left & right folded center keel (cool sky-pearl shading for sharp 3D origami contrast)
    const keelObj = makeFoldedTriangles(
      [...nose, ...innerL, ...keelTail, ...nose, ...keelTail, ...innerR],
      '#D6E3F2',
      0.56
    );
    planeModel.add(keelObj.mesh);

    // Crisp brushed-gold leading edge trim along wing edges
    const planeGoldTrimMat = new THREE.LineBasicMaterial({
      color: '#C99B3E',
      transparent: true,
      opacity: 0,
    });
    const wingEdgePts = [
      new THREE.Vector3(...wingL),
      new THREE.Vector3(...nose),
      new THREE.Vector3(...wingR),
    ];
    const wingEdgeLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(wingEdgePts),
      planeGoldTrimMat
    );
    planeModel.add(wingEdgeLine);

    // Academic-navy inner crease accent so the paper plane pops even over pure-white clouds
    const planeNavyCreaseMat = new THREE.LineBasicMaterial({
      color: '#1C3254',
      transparent: true,
      opacity: 0,
    });
    const creaseLinePts = [
      new THREE.Vector3(...nose),
      new THREE.Vector3(...innerL),
      new THREE.Vector3(...nose),
      new THREE.Vector3(...innerR),
      new THREE.Vector3(...nose),
      new THREE.Vector3(...keelTail),
      new THREE.Vector3(...wingL),
      new THREE.Vector3(...innerL),
      new THREE.Vector3(...innerL),
      new THREE.Vector3(...keelTail),
      new THREE.Vector3(...keelTail),
      new THREE.Vector3(...innerR),
      new THREE.Vector3(...innerR),
      new THREE.Vector3(...wingR),
    ];
    const planeCreaseLines = new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(creaseLinePts),
      planeNavyCreaseMat
    );
    planeModel.add(planeCreaseLines);

    // Graceful sweeping sky flight path (from deep left after "Và giờ đây..." -> above Date -> right guide)
    const flightSpline = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.6, -0.35, -4.6),
      new THREE.Vector3(-1.55, 1.38, -0.7),
      new THREE.Vector3(0.08, 1.15, 1.05),
      new THREE.Vector3(1.85, 1.48, 0.25),
      new THREE.Vector3(2.65, 0.62, -0.25),
      new THREE.Vector3(2.2, -0.18, -0.05),
      new THREE.Vector3(2.7, 0.92, -0.45),
    ]);

    // Tapered silky vapor/gold contrail ribbon trailing behind the plane
    const TRAIL_SAMPLES = 44;
    const trailPositions = new Float32Array(TRAIL_SAMPLES * 2 * 3);
    const trailColors = new Float32Array(TRAIL_SAMPLES * 2 * 4);
    const trailIndices: number[] = [];
    for (let i = 0; i < TRAIL_SAMPLES - 1; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      trailIndices.push(a, b, c, b, d, c);
    }
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
    trailGeo.setAttribute('color', new THREE.BufferAttribute(trailColors, 4));
    trailGeo.setIndex(trailIndices);

    const trailMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const trailMesh = new THREE.Mesh(trailGeo, trailMat);
    trailMesh.visible = false;
    scene.add(trailMesh);

    // Crisp dotted antique-gold flight arc spine for signature paper-plane charm
    const trailLinePositions = new Float32Array(TRAIL_SAMPLES * 3);
    const trailLineGeo = new THREE.BufferGeometry();
    trailLineGeo.setAttribute('position', new THREE.BufferAttribute(trailLinePositions, 3));
    const trailLineMat = new THREE.LineDashedMaterial({
      color: '#B58934',
      dashSize: 0.14,
      gapSize: 0.1,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const trailLine = new THREE.Line(trailLineGeo, trailLineMat);
    trailLine.visible = false;
    scene.add(trailLine);

    // Scratch vectors for zero-GC per-frame plane flight calculation
    const tmpPos = new THREE.Vector3();
    const tmpNext = new THREE.Vector3();
    const tmpPrev = new THREE.Vector3();
    const tmpTan = new THREE.Vector3();
    const tmpSide = new THREE.Vector3();
    const worldUp = new THREE.Vector3(0, 1, 0);

    // =========================================================================
    // RESIZE & POINTER PARALLAX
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

      const isMobile = window.innerWidth < 760;

      camera.position.x = pointer.x * 0.2;
      camera.position.y = pointer.y * 0.12;
      camera.lookAt(0, 0, 0);

      // 0. Scroll-Driven Sky Color Journey: Dawn Mist -> Radiant Blue -> Golden Afternoon -> Cloud White
      const toMidday = smoothstep(0.0, 0.22, smooth.storyProgress);
      const toGolden = smoothstep(0.76, 1.0, smooth.storyProgress);
      const toCloudWhite = smoothstep(0.55, 1.0, smooth.saveDateProgress);

      skyUniforms.uTopColor.value
        .copy(skyDawnTop)
        .lerp(skyMiddayTop, toMidday)
        .lerp(skyGoldenTop, toGolden)
        .lerp(skyCloudTop, toCloudWhite);

      skyUniforms.uMidColor.value
        .copy(skyDawnMid)
        .lerp(skyMiddayMid, toMidday)
        .lerp(skyGoldenMid, toGolden)
        .lerp(skyCloudMid, toCloudWhite);

      skyUniforms.uBotColor.value
        .copy(skyDawnBot)
        .lerp(skyMiddayBot, toMidday)
        .lerp(skyGoldenBot, toGolden)
        .lerp(skyCloudBot, toCloudWhite);

      skyUniforms.uSunColor.value
        .copy(sunMorningCol)
        .lerp(sunGoldenCol, toGolden * (1 - toCloudWhite * 0.7));
      skyUniforms.uSunPos.value.set(
        lerp(0.78, 0.5, toGolden * (1 - toCloudWhite)),
        lerp(0.84, 0.72, toGolden)
      );
      skyUniforms.uSunStrength.value = lerp(0.4, 0.62, toGolden * (1 - toCloudWhite));

      // 1. Animate 3D drifting clouds, bokeh, sunlit motes & petals
      const cloudSoften = lerp(1.0, 0.52, toCloudWhite);
      for (const c of clouds) {
        const driftedX = ((c.baseX + elapsed * c.driftSpeed + 15) % 30) - 15;
        c.sprite.position.x = driftedX + pointer.x * 0.35;
        c.sprite.position.y = c.baseY + smooth.totalProgress * c.parallax * 0.9;
        if (c.sprite.position.y > 7.8) c.sprite.position.y -= 11.5;
        c.mat.opacity = c.baseOpacity * cloudSoften;
      }

      for (const b of bokehSprites) {
        b.sprite.position.x = b.baseX + Math.sin(elapsed * b.speed + b.phase) * b.amp;
        b.sprite.position.y =
          b.baseY + Math.cos(elapsed * b.speed * 0.8 + b.phase) * b.amp + smooth.totalProgress * 2.0;
        if (b.sprite.position.y > 7.5) b.sprite.position.y -= 15;
      }

      motes.rotation.y = elapsed * 0.012;
      motes.position.y = smooth.totalProgress * 1.2;

      for (const p of petals) {
        p.mesh.position.y -= p.vy * dt;
        p.mesh.position.x += (p.vx + Math.sin(elapsed * 0.9 + p.swayPhase) * 0.22) * dt;
        p.mesh.rotation.x += p.rotSpeed.x * dt;
        p.mesh.rotation.y += p.rotSpeed.y * dt;
        p.mesh.rotation.z += p.rotSpeed.z * dt;

        if (p.mesh.position.y < -5.8) {
          p.mesh.position.y = 5.8;
          p.mesh.position.x = (Math.random() - 0.5) * 14;
        }
      }

      // 2. ACT 1 — LANDSCAPE NAVY ENVELOPE & CARD CHOREOGRAPHY
      const ep = smooth.envelopeProgress;
      const envVisible = ep < 0.99;
      envelopeRoot.visible = envVisible;

      if (envVisible) {
        const alignT = smoothstep(0.0, 0.14, ep);
        const sealGlowT = smoothstep(0.08, 0.2, ep) * (1 - smoothstep(0.22, 0.3, ep));
        const sealPopT = smoothstep(0.2, 0.3, ep);
        const flapOpenT = smoothstep(0.22, 0.44, ep);
        const cardExtractT = smoothstep(0.42, 0.68, ep);
        const envDropT = smoothstep(0.44, 0.72, ep);
        const cardForwardT = smoothstep(0.64, 0.8, ep);
        const cardExitT = smoothstep(0.85, 1.0, ep);

        const responsiveBaseScale = isMobile ? 0.68 : 1.0;
        envelopeRoot.scale.setScalar(responsiveBaseScale);

        const openDip = -0.32 * flapOpenT * (1 - envDropT);
        const idleFloat = Math.sin(elapsed * 1.1) * 0.05 * (1 - flapOpenT);
        envelopeRoot.position.x = 0;
        envelopeRoot.position.y = idleFloat + openDip;
        envelopeRoot.rotation.z = lerp(-0.032, 0, alignT);
        envelopeRoot.rotation.y = lerp(-0.08, 0, alignT) + pointer.x * 0.055 * (1 - cardExitT);
        envelopeRoot.rotation.x = pointer.y * 0.035 * (1 - cardExitT);

        // Antique gold wax seal illuminates and dissolves right before flap lifts
        waxMat.emissiveIntensity = sealGlowT * 1.4;
        sealGlowMat.opacity = sealGlowT * 0.85;
        const sealScale = (1 + sealGlowT * 0.16) * (1 - sealPopT);
        waxSeal.scale.setScalar(Math.max(0.001, sealScale));
        waxSeal.visible = sealScale > 0.02;

        // Top flap smoothly hinges open & settles coplanar with back panel strictly behind card
        topFlapPivot.rotation.x = -flapOpenT * Math.PI * 1.03;
        topFlapPivot.position.z = lerp(0.088, -0.072, smoothstep(0.32, 0.72, flapOpenT));
        const flapBehind = flapOpenT > 0.5;
        topFlapOuter.renderOrder = flapBehind ? 1 : 7;
        topFlapTrim.renderOrder = flapBehind ? 1 : 8;

        // Envelope slides cleanly straight down along Y (z stays 0 so flaps NEVER slice the card!)
        envelopeBody.position.y = -envDropT * 4.4;
        envelopeBody.position.z = 0;
        const envOpacity = 1 - smoothstep(0.58, 0.74, ep);
        for (const m of envelopeFadeMaterials) {
          if (m === creaseMat) {
            m.opacity = envOpacity * 0.55;
          } else if (m === envShadowMat) {
            m.opacity = envOpacity * 0.82;
          } else {
            m.opacity = envOpacity;
          }
        }
        envelopeBody.visible = envOpacity > 0.01;

        // Porcelain invitation card rises gently into center focus & reveals its soft studio shadow
        const cardLiftArc = Math.sin(cardExtractT * Math.PI) * 0.28;
        const cardScale = lerp(0.98, 1.18, cardForwardT);
        cardGroup.scale.setScalar(cardScale);
        cardGroup.position.y = lerp(-0.02, 0.0, cardExtractT) + cardLiftArc + cardExitT * 0.6;
        cardGroup.position.z = lerp(0.0, 0.72, cardForwardT) - cardExitT * 1.5;
        cardMat.opacity = 1 - cardExitT;
        cardShadowMat.opacity = smoothstep(0.58, 0.76, ep) * 0.85 * (1 - cardExitT);
      }

      // 3. ACT 2 — 3D POLAROID TUNNEL (Silky zero-pop depth emergence between the two interludes)
      const sp = smooth.storyProgress;
      const windowAlpha = smoothstep(0.11, 0.19, sp) * (1 - smoothstep(0.82, 0.88, sp));
      const polaroidWindowActive = windowAlpha > 0.002;
      polaroidGroup.visible = polaroidWindowActive;

      if (polaroidWindowActive) {
        const pt = clamp01((sp - 0.12) / 0.72);
        // Dynamically scales travel distance for any number of Polaroids (zero pop at start or end!)
        const travelZ = lerp(-21.0, polaroidTravelEndZ, pt);
        polaroidMeshes.forEach((p, idx) => {
          const z = p.baseZ + travelZ;
          p.group.position.z = z;

          const xScale = isMobile ? 0.35 : 1.0;
          p.group.position.x = p.baseX * xScale;
          p.group.position.y = p.baseY + Math.sin(elapsed * 0.9 + idx * 1.4) * 0.065;

          const fadeIn = smoothstep(-20.5, -6.5, z);
          const fadeOut = 1 - smoothstep(2.4, 5.4, z);
          const alpha = clamp01(fadeIn * fadeOut * windowAlpha);
          p.group.visible = alpha > 0.004;
          p.mat.opacity = alpha;
          p.sideMat.opacity = alpha;
          p.shadowMat.opacity = alpha * 0.68;

          const focusProximity = 1 - clamp01(Math.abs(z - 1.0) / 8);
          p.group.rotation.y = p.baseRotY * (1 - focusProximity * 0.35) + pointer.x * 0.08;
          p.group.rotation.z = p.baseRotZ * (1 - focusProximity * 0.25);
        });
      }

      // 4. ACT 3+ — 3D ORIGAMI PAPER PLANE FLIGHT (Emerges after "Và giờ đây..." & guides down right side)
      const emergeT = smoothstep(0.91, 1.0, sp);
      const saveT = smooth.saveDateProgress;
      const restT = smooth.restProgress;

      const planeOpacity = clamp01(emergeT * 0.65 + smoothstep(0.0, 0.24, saveT));
      const planeVisible = planeOpacity > 0.01;
      planeGroup.visible = planeVisible;
      trailMesh.visible = planeVisible;
      trailLine.visible = planeVisible;

      if (planeVisible) {
        wingsObj.mat.opacity = planeOpacity;
        keelObj.mat.opacity = planeOpacity;
        planeGoldTrimMat.opacity = planeOpacity * 0.9;
        planeNavyCreaseMat.opacity = planeOpacity * 0.55;
        trailMat.opacity = planeOpacity * 0.65;
        trailLineMat.opacity = planeOpacity * 0.52;

        // Map scroll progression smoothly along the 3D flight spline u in [0.02..0.98]
        // 0.02..0.33: swoops from left into center above 16 · 01 · 2027
        // 0.33..0.52: glides rightward toward Quote
        // 0.52..0.98: gently leads down the right margin through Timeline -> Venue -> RSVP
        const u = clamp01(
          0.02 + emergeT * 0.14 + smoothstep(0.0, 0.45, saveT) * 0.17 + smoothstep(0.45, 1.0, saveT) * 0.2 + restT * 0.45
        );

        const xFactor = isMobile ? 0.42 : 1.0;
        const evalFlightPos = (tVal: number, out: THREE.Vector3) => {
          flightSpline.getPoint(clamp01(tVal), out);
          out.x *= xFactor;
          // Gentle warm breeze float
          out.y += Math.sin(elapsed * 1.45 + tVal * 6.0) * 0.065;
          return out;
        };

        evalFlightPos(u, tmpPos);
        evalFlightPos(Math.min(0.999, u + 0.018), tmpNext);
        evalFlightPos(Math.max(0.001, u - 0.018), tmpPrev);

        planeGroup.position.copy(tmpPos);
        planeGroup.lookAt(tmpNext);

        // Realistic aerodynamic banking roll proportional to horizontal turn curvature + gentle breeze sway
        const curvatureX = tmpNext.x - 2 * tmpPos.x + tmpPrev.x;
        const bankRoll = clamp01(Math.abs(curvatureX) * 18) * Math.sign(curvatureX) * -0.45;
        planeModel.rotation.z = bankRoll + Math.sin(elapsed * 1.2) * 0.075;
        planeModel.rotation.x = Math.cos(elapsed * 1.1) * 0.035;

        const scaleBase = isMobile ? 0.54 : 0.72;
        const heroScaleBoost = 1 + (1 - smoothstep(0.45, 0.9, saveT)) * 0.16;
        planeGroup.scale.setScalar(scaleBase * heroScaleBoost);

        // Update trailing ribbon & dotted antique-gold flight arc behind the plane
        const trailSpan = 0.22;
        const posAttr = trailGeo.attributes.position as THREE.BufferAttribute;
        const colAttr = trailGeo.attributes.color as THREE.BufferAttribute;
        const lineAttr = trailLineGeo.attributes.position as THREE.BufferAttribute;

        for (let i = 0; i < TRAIL_SAMPLES; i++) {
          const frac = i / (TRAIL_SAMPLES - 1); // 0 = oldest tail, 1 = right behind plane
          const sampleU = Math.max(0.001, u - (1 - frac) * trailSpan);
          const nextSampleU = Math.min(0.999, sampleU + 0.006);

          evalFlightPos(sampleU, tmpPos);
          evalFlightPos(nextSampleU, tmpNext);

          // Offset slightly behind the plane's center so trail starts cleanly at tail
          tmpTan.subVectors(tmpNext, tmpPos).normalize();
          if (i === TRAIL_SAMPLES - 1) {
            tmpPos.addScaledVector(tmpTan, -0.58 * scaleBase);
          }

          tmpSide.crossVectors(tmpTan, worldUp);
          if (tmpSide.lengthSq() < 0.0001) {
            tmpSide.set(1, 0, 0);
          } else {
            tmpSide.normalize();
          }

          const halfRibbonW = 0.048 * Math.pow(frac, 1.3) * (isMobile ? 0.75 : 1.0);
          const vIdx = i * 2;
          posAttr.setXYZ(
            vIdx,
            tmpPos.x - tmpSide.x * halfRibbonW,
            tmpPos.y - tmpSide.y * halfRibbonW,
            tmpPos.z - tmpSide.z * halfRibbonW
          );
          posAttr.setXYZ(
            vIdx + 1,
            tmpPos.x + tmpSide.x * halfRibbonW,
            tmpPos.y + tmpSide.y * halfRibbonW,
            tmpPos.z + tmpSide.z * halfRibbonW
          );

          // Soft white-to-warm-champagne gradient tapering smoothly to transparent at tail
          const alpha = Math.pow(frac, 1.8) * 0.75;
          const r = lerp(1.0, 0.94, frac);
          const g = lerp(1.0, 0.85, frac);
          const b = lerp(1.0, 0.64, frac);
          colAttr.setXYZW(vIdx, r, g, b, alpha);
          colAttr.setXYZW(vIdx + 1, r, g, b, alpha);

          lineAttr.setXYZ(i, tmpPos.x, tmpPos.y, tmpPos.z);
        }

        posAttr.needsUpdate = true;
        colAttr.needsUpdate = true;
        lineAttr.needsUpdate = true;
        trailLine.computeLineDistances();
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);

      // Dispose GPU geometries, materials, and textures cleanly to prevent leaks
      const disposedTextures = new Set<THREE.Texture>();
      const disposeMaterial = (mat: THREE.Material) => {
        for (const value of Object.values(mat)) {
          if (value instanceof THREE.Texture && !disposedTextures.has(value)) {
            disposedTextures.add(value);
            value.dispose();
          }
        }
        mat.dispose();
      };

      scene.traverse((obj) => {
        if ('geometry' in obj && obj.geometry instanceof THREE.BufferGeometry) {
          obj.geometry.dispose();
        }
        if ('material' in obj && obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach(disposeMaterial);
          } else if (obj.material instanceof THREE.Material) {
            disposeMaterial(obj.material);
          }
        }
      });

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [phasesRef]);

  return <div ref={mountRef} className="scene-canvas" aria-hidden="true" />;
};
