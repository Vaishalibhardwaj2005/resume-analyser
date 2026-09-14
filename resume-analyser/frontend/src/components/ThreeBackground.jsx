import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useTheme } from '../context/ThemeContext';

const ThreeBackground = () => {
  const mountRef = useRef(null);
  const { theme } = useTheme();

  useEffect(() => {
    const currentMount = mountRef.current;
    if (!currentMount) return;

    // Scene
    const scene = new THREE.Scene();

    // Camera
    const camera = new THREE.PerspectiveCamera(
      50,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 14;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    currentMount.appendChild(renderer.domElement);

    const mainGroup = new THREE.Group();
    scene.add(mainGroup);

    // Inverted Monochrome Colors
    const isDark = theme === 'dark';
    const meshColor = isDark ? 0xffffff : 0x000000;
    const secondaryColor = isDark ? 0x94a3b8 : 0x475569;

    // 1. Organic Deformable Wireframe Mesh Sphere
    const sphereGeometry = new THREE.SphereGeometry(4.6, 32, 32);
    const originalPositions = sphereGeometry.attributes.position.clone();

    const meshMaterial = new THREE.MeshStandardMaterial({
      color: meshColor,
      wireframe: true,
      transparent: true,
      opacity: isDark ? 0.35 : 0.25,
      roughness: 0.1,
      metalness: 0.9,
    });

    const meshSphere = new THREE.Mesh(sphereGeometry, meshMaterial);
    mainGroup.add(meshSphere);

    // 2. Inner Core Lattice
    const innerGeo = new THREE.IcosahedronGeometry(2.2, 0);
    const innerMat = new THREE.MeshStandardMaterial({
      color: secondaryColor,
      wireframe: true,
      transparent: true,
      opacity: isDark ? 0.4 : 0.2,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    mainGroup.add(innerMesh);

    // 3. Orbital Wireframe Ring
    const ringGeo = new THREE.TorusGeometry(8.2, 0.02, 16, 100);
    const ringMat = new THREE.MeshBasicMaterial({
      color: secondaryColor,
      transparent: true,
      opacity: isDark ? 0.25 : 0.15,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2.5;
    mainGroup.add(ring);

    // 4. Floating Nodes
    const particleCount = 350;
    const posArray = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      posArray[i] = (Math.random() - 0.5) * 45;
      posArray[i + 1] = (Math.random() - 0.5) * 45;
      posArray[i + 2] = (Math.random() - 0.5) * 35;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.07,
      color: secondaryColor,
      transparent: true,
      opacity: isDark ? 0.35 : 0.18,
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, isDark ? 0.6 : 1.2);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(meshColor, 1.2);
    dirLight.position.set(10, 15, 10);
    scene.add(dirLight);

    // Event Listeners
    let targetMouseX = 0;
    let targetMouseY = 0;
    let currentMouseX = 0;
    let currentMouseY = 0;
    let targetScrollY = 0;
    let currentScrollY = 0;

    const handleMouseMove = (e) => {
      targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const handleScroll = () => {
      targetScrollY = window.scrollY;
    };

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let animationFrameId;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = performance.now() * 0.001;

      currentMouseX += (targetMouseX - currentMouseX) * 0.04;
      currentMouseY += (targetMouseY - currentMouseY) * 0.04;
      currentScrollY += (targetScrollY - currentScrollY) * 0.06;

      const scrollFactor = currentScrollY * 0.0016;

      // Vertex Sine Wave Deformation
      const positionAttribute = sphereGeometry.attributes.position;
      const vertex = new THREE.Vector3();

      for (let i = 0; i < positionAttribute.count; i++) {
        vertex.fromBufferAttribute(originalPositions, i);
        const wave = Math.sin(vertex.x * 1.5 + elapsedTime * 1.5) * Math.cos(vertex.y * 1.5 + elapsedTime * 1.5) * 0.3;
        const norm = vertex.clone().normalize();
        vertex.add(norm.multiplyScalar(wave));
        positionAttribute.setXYZ(i, vertex.x, vertex.y, vertex.z);
      }
      sphereGeometry.attributes.position.needsUpdate = true;

      meshSphere.rotation.x = elapsedTime * 0.08 + currentMouseY * 0.3 + scrollFactor * 1.2;
      meshSphere.rotation.y = elapsedTime * 0.12 + currentMouseX * 0.3 + scrollFactor * 1.6;

      innerMesh.rotation.x = -elapsedTime * 0.15 - scrollFactor;
      innerMesh.rotation.y = -elapsedTime * 0.2 + scrollFactor;

      ring.rotation.z = elapsedTime * 0.05 + scrollFactor * 1.2;
      particles.rotation.y = elapsedTime * 0.01 + scrollFactor * 0.3;

      mainGroup.position.x = currentMouseX * 1.2;
      mainGroup.position.y = -currentMouseY * 1.2 - scrollFactor * 0.4;

      camera.position.z = 14 + Math.sin(scrollFactor * 0.7) * 2;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (currentMount && renderer.domElement) {
        currentMount.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [theme]);

  return (
    <div 
      ref={mountRef} 
      className="fixed inset-0 pointer-events-none z-0 opacity-60 transition-opacity duration-500"
      style={{ overflow: 'hidden' }}
    />
  );
};

export default ThreeBackground;
