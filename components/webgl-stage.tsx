"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const backgroundVertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const backgroundFragmentShader = `
  uniform float uTime;
  uniform vec2 uPointer;
  varying vec2 vUv;

  float gridLine(vec2 uv, vec2 cells, float thickness) {
    vec2 grid = abs(fract(uv * cells - 0.5) - 0.5) / fwidth(uv * cells);
    float line = min(grid.x, grid.y);
    return 1.0 - smoothstep(0.0, thickness, line);
  }

  void main() {
    vec2 uv = vUv * 2.0 - 1.0;
    uv.x *= 1.28;

    float bend = pow(abs(uv.x), 1.45) * 0.12;
    uv.y += bend;
    uv.x += sin(uv.y * 4.5 + uTime * 0.22) * 0.032;
    uv.y += cos(uv.x * 3.4 - uTime * 0.16) * 0.012;

    float majorGrid = gridLine(uv, vec2(7.0, 4.0), 1.25);
    float minorGrid = gridLine(uv, vec2(28.0, 16.0), 0.7);

    vec2 pointer = vec2((uPointer.x - 0.5) * 1.8, (uPointer.y - 0.5) * -1.8);
    float radial = 1.0 - smoothstep(0.0, 1.6, length(uv - pointer * 0.32));
    float pulse = 0.55 + 0.45 * sin(uTime * 0.7 + uv.x * 5.0 + uv.y * 4.0);
    float horizon = smoothstep(-0.95, 0.55, 1.0 - abs(uv.y + 0.18));
    float scan = 0.5 + 0.5 * sin((uv.y + uTime * 0.07) * 220.0);

    vec3 base = vec3(0.015, 0.018, 0.028);
    vec3 cyan = vec3(0.06, 0.54, 0.95);
    vec3 mint = vec3(0.22, 0.88, 0.78);
    vec3 magenta = vec3(0.96, 0.34, 0.80);

    base += cyan * (majorGrid * 0.18 + minorGrid * 0.08) * horizon;
    base += mint * radial * 0.12 * pulse;
    base += magenta * radial * 0.04;
    base += vec3(scan * 0.014);

    float vignette = smoothstep(1.75, 0.22, length(uv));
    base *= vignette;

    gl_FragColor = vec4(base, 1.0);
  }
`;

const textVertexShader = `
  uniform float uTime;
  uniform vec2 uPointer;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 transformed = position;

    float wave = sin((position.y * 0.65) + uTime * 1.1) * 0.08;
    float twist = (uPointer.x - 0.5) * 0.55;
    transformed.z += wave;
    transformed.x += (uPointer.x - 0.5) * 0.42;
    transformed.y += (uPointer.y - 0.5) * -0.18;

    mat3 rotationY = mat3(
      cos(twist), 0.0, sin(twist),
      0.0, 1.0, 0.0,
      -sin(twist), 0.0, cos(twist)
    );

    transformed = rotationY * transformed;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);
  }
`;

const textFragmentShader = `
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform vec3 uTintA;
  uniform vec3 uTintB;
  uniform float uOpacity;
  varying vec2 vUv;

  float sampleAlpha(vec2 uv) {
    return texture2D(uTexture, uv).a;
  }

  void main() {
    vec2 centered = vUv - 0.5;
    vec2 drift = vec2(
      sin(vUv.y * 8.0 + uTime * 1.15) * 0.012,
      cos(vUv.x * 7.0 - uTime * 0.9) * 0.01
    );

    drift += vec2((uPointer.x - 0.5) * 0.016, (uPointer.y - 0.5) * 0.01);

    float r = sampleAlpha(vUv + drift + vec2(-0.008, 0.0));
    float g = sampleAlpha(vUv + drift);
    float b = sampleAlpha(vUv + drift + vec2(0.008, 0.0));
    float alpha = max(max(r, g), b);

    float sweep = smoothstep(0.08, 0.92, fract(vUv.x * 1.12 - uTime * 0.08));
    float rim = smoothstep(0.46, 0.08, abs(centered.x) + abs(centered.y) * 0.68);
    float sparkle = 0.55 + 0.45 * sin(uTime * 1.6 + vUv.y * 16.0);

    vec3 chroma = vec3(r, g, b);
    vec3 glass = mix(uTintA, uTintB, vUv.x);
    vec3 pulse = mix(vec3(0.78, 0.92, 1.0), vec3(1.0, 0.76, 0.92), sweep);
    vec3 color = glass * 0.52 + pulse * 0.56 * sparkle + chroma * 0.44;
    color += vec3(0.9, 0.98, 1.0) * rim * 0.18;

    gl_FragColor = vec4(color, alpha * uOpacity);
  }
`;

function createTextTexture(options: {
  text: string;
  width: number;
  height: number;
  color: string;
  fontSize: number;
  fontWeight?: number;
  family?: string;
  opacity?: number;
}) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Failed to create 2D canvas context for text texture.");
  }

  canvas.width = options.width;
  canvas.height = options.height;

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.globalAlpha = options.opacity ?? 1;
  context.fillStyle = options.color;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = `${options.fontWeight ?? 700} ${options.fontSize}px ${options.family ?? "Arial"}`;
  context.fillText(options.text, canvas.width / 2, canvas.height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  return texture;
}

export function WebGLStage() {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mount = mountRef.current;

    if (!mount) {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 0, 14);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const pointer = new THREE.Vector2(0.5, 0.5);
    const targetPointer = new THREE.Vector2(0.5, 0.5);
    const clock = new THREE.Clock();

    const sceneRoot = new THREE.Group();
    scene.add(sceneRoot);

    const backgroundMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uPointer: { value: pointer },
        uTime: { value: 0 },
      },
      vertexShader: backgroundVertexShader,
      fragmentShader: backgroundFragmentShader,
      depthWrite: false,
      depthTest: false,
    });

    const backgroundPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      backgroundMaterial
    );
    backgroundPlane.position.set(0, 0, -16);
    scene.add(backgroundPlane);

    const ghostTexture = createTextTexture({
      text: "8XD",
      width: 2048,
      height: 1024,
      color: "#ffffff",
      fontSize: 720,
      opacity: 0.23,
      family: "Arial",
    });

    const ghostMaterial = new THREE.MeshBasicMaterial({
      map: ghostTexture,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const ghostPlane = new THREE.Mesh(new THREE.PlaneGeometry(11, 5.5), ghostMaterial);
    ghostPlane.position.set(0, 0.15, -8.5);
    sceneRoot.add(ghostPlane);

    const ghostPlaneSecondary = new THREE.Mesh(
      new THREE.PlaneGeometry(10.4, 5.2),
      ghostMaterial.clone()
    );
    const ghostSecondaryMaterial = ghostPlaneSecondary.material as THREE.MeshBasicMaterial;
    ghostSecondaryMaterial.opacity = 0.08;
    ghostPlaneSecondary.position.set(0, -0.1, -11);
    ghostPlaneSecondary.scale.set(1.18, 1.18, 1);
    sceneRoot.add(ghostPlaneSecondary);

    const wordmarkTexture = createTextTexture({
      text: "XD",
      width: 2048,
      height: 1024,
      color: "#ffffff",
      fontSize: 860,
      family: "Arial",
    });

    const glowTexture = createTextTexture({
      text: "XD",
      width: 2048,
      height: 1024,
      color: "#ffffff",
      fontSize: 860,
      family: "Arial",
      opacity: 0.92,
    });

    const wordmarkMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uPointer: { value: pointer },
        uTime: { value: 0 },
        uTexture: { value: wordmarkTexture },
        uTintA: { value: new THREE.Color("#dff4ff") },
        uTintB: { value: new THREE.Color("#79c9ff") },
        uOpacity: { value: 0.88 },
      },
      vertexShader: textVertexShader,
      fragmentShader: textFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    const wordmarkPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(10.8, 4.8, 24, 12),
      wordmarkMaterial
    );
    wordmarkPlane.position.set(0, 0.12, -0.5);
    sceneRoot.add(wordmarkPlane);

    const glowMaterial = new THREE.MeshBasicMaterial({
      map: glowTexture,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: new THREE.Color("#7ed8ff"),
    });

    const glowPlane = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 5.1), glowMaterial);
    glowPlane.position.set(0, 0.12, -1.2);
    sceneRoot.add(glowPlane);

    const crystalGroup = new THREE.Group();
    crystalGroup.position.set(0.1, 0.15, 2.1);
    sceneRoot.add(crystalGroup);

    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.58, 0),
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#d2efff"),
        transparent: true,
        opacity: 0.34,
        roughness: 0.14,
        metalness: 0.02,
        transmission: 0.92,
        thickness: 1.4,
        ior: 1.18,
        iridescence: 0.85,
        iridescenceIOR: 1.3,
        iridescenceThicknessRange: [100, 420],
        reflectivity: 0.7,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
      })
    );
    crystal.scale.set(1.5, 2.42, 1.15);
    crystal.rotation.z = 0.06;
    crystalGroup.add(crystal);

    const crystalEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.OctahedronGeometry(1.58, 0)),
      new THREE.LineBasicMaterial({
        color: new THREE.Color("#b5eeff"),
        transparent: true,
        opacity: 0.48,
      })
    );
    crystalEdges.scale.copy(crystal.scale);
    crystalEdges.rotation.copy(crystal.rotation);
    crystalGroup.add(crystalEdges);

    const coreTexture = createTextTexture({
      text: "8XD",
      width: 1536,
      height: 512,
      color: "#ffffff",
      fontSize: 280,
      family: "Arial",
      opacity: 0.98,
    });

    const coreMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uPointer: { value: pointer },
        uTime: { value: 0 },
        uTexture: { value: coreTexture },
        uTintA: { value: new THREE.Color("#f4fbff") },
        uTintB: { value: new THREE.Color("#ff7acf") },
        uOpacity: { value: 0.94 },
      },
      vertexShader: textVertexShader,
      fragmentShader: textFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const corePlane = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.44, 12, 8), coreMaterial);
    corePlane.position.set(0, -0.12, 1.1);
    crystalGroup.add(corePlane);

    const topLight = new THREE.PointLight("#dff5ff", 8, 40, 2);
    topLight.position.set(0, 3.4, 9);
    scene.add(topLight);

    const leftLight = new THREE.PointLight("#4ea5ff", 20, 30, 2);
    leftLight.position.set(-8, 0, 8);
    scene.add(leftLight);

    const rightLight = new THREE.PointLight("#ff86ca", 14, 24, 2);
    rightLight.position.set(8, -1, 7);
    scene.add(rightLight);

    const fillLight = new THREE.AmbientLight("#d6eeff", 1.45);
    scene.add(fillLight);

    const resize = () => {
      const width = mount.clientWidth;
      const height = mount.clientHeight;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      renderer.setSize(width, height);

      const visibleHeight =
        2 *
        Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) *
        Math.abs(backgroundPlane.position.z - camera.position.z);
      const visibleWidth = visibleHeight * camera.aspect;

      backgroundPlane.scale.set(visibleWidth, visibleHeight, 1);
    };

    const handlePointerMove = (event: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      targetPointer.set(
        (event.clientX - rect.left) / rect.width,
        (event.clientY - rect.top) / rect.height
      );
    };

    const handlePointerLeave = () => {
      targetPointer.set(0.5, 0.5);
    };

    let frameId = 0;

    const render = () => {
      const time = clock.getElapsedTime();

      pointer.lerp(targetPointer, 0.08);

      backgroundMaterial.uniforms.uTime.value = time;
      wordmarkMaterial.uniforms.uTime.value = time;
      coreMaterial.uniforms.uTime.value = time;

      scene.rotation.y = (pointer.x - 0.5) * 0.12;
      scene.rotation.x = (pointer.y - 0.5) * -0.06;

      ghostPlane.position.x = (pointer.x - 0.5) * 0.95;
      ghostPlane.position.y = (0.5 - pointer.y) * 0.32;
      ghostPlaneSecondary.position.x = (pointer.x - 0.5) * -0.42;
      ghostPlaneSecondary.position.y = (pointer.y - 0.5) * 0.18;
      ghostPlaneSecondary.rotation.z = Math.sin(time * 0.12) * 0.03;

      wordmarkPlane.rotation.y = (pointer.x - 0.5) * 0.22;
      wordmarkPlane.rotation.x = (pointer.y - 0.5) * -0.08;
      glowPlane.rotation.copy(wordmarkPlane.rotation);
      glowPlane.scale.setScalar(1 + Math.sin(time * 1.5) * 0.012);

      crystalGroup.rotation.y += 0.0036;
      crystalGroup.rotation.x = (pointer.y - 0.5) * -0.35;
      crystalGroup.rotation.z = 0.08 + (pointer.x - 0.5) * 0.18;
      corePlane.position.x = (pointer.x - 0.5) * 0.34;
      corePlane.position.y = -0.12 + (pointer.y - 0.5) * -0.2;

      renderer.render(scene, camera);
      frameId = window.requestAnimationFrame(render);
    };

    resize();
    frameId = window.requestAnimationFrame(render);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);
    mount.addEventListener("pointermove", handlePointerMove);
    mount.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("blur", handlePointerLeave);

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      mount.removeEventListener("pointermove", handlePointerMove);
      mount.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("blur", handlePointerLeave);

      backgroundPlane.geometry.dispose();
      backgroundMaterial.dispose();
      ghostPlane.geometry.dispose();
      ghostMaterial.dispose();
      ghostPlaneSecondary.geometry.dispose();
      ghostSecondaryMaterial.dispose();
      wordmarkPlane.geometry.dispose();
      wordmarkMaterial.dispose();
      glowPlane.geometry.dispose();
      glowMaterial.dispose();
      corePlane.geometry.dispose();
      coreMaterial.dispose();
      crystal.geometry.dispose();
      (crystal.material as THREE.Material).dispose();
      crystalEdges.geometry.dispose();
      (crystalEdges.material as THREE.Material).dispose();
      ghostTexture.dispose();
      wordmarkTexture.dispose();
      glowTexture.dispose();
      coreTexture.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div className="webgl-stage" ref={mountRef} aria-hidden="true" />;
}
