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

      scene.rotation.y = (pointer.x - 0.5) * 0.12;
      scene.rotation.x = (pointer.y - 0.5) * -0.06;

      crystalGroup.rotation.y += 0.0036;
      crystalGroup.rotation.x = (pointer.y - 0.5) * -0.35;
      crystalGroup.rotation.z = 0.08 + (pointer.x - 0.5) * 0.18;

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
      crystal.geometry.dispose();
      (crystal.material as THREE.Material).dispose();
      crystalEdges.geometry.dispose();
      (crystalEdges.material as THREE.Material).dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div className="webgl-stage" ref={mountRef} aria-hidden="true" />;
}
