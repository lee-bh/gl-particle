import * as THREE from 'three';
import { SmokeSystem } from './SmokeSystem.js';

// Scene Setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x111111); // Dark grey background for smoke visibility

// Camera Setup
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 5;
camera.position.y = 2;

// Renderer Setup
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(2, 5, 2);
scene.add(directionalLight);

// Smoke System
const smokeSystem = new SmokeSystem(scene);

// Resize Handler
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Animation Loop
const clock = new THREE.Clock();

function animate() {
    const deltaTime = clock.getDelta();

    smokeSystem.update(deltaTime);

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
}

animate();
