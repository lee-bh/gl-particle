import * as THREE from 'three';
import smokeVertexShader from './shaders/smokeVertex.glsl?raw';
import smokeFragmentShader from './shaders/smokeFragment.glsl?raw';

export class SmokeSystem {
    constructor(scene) {
        this.scene = scene;
        this.particleCount = 1000;
        this.geometry = null;
        this.material = null;
        this.points = null;

        // Simulation arrays
        this.particles = []; // CPU state if needed

        this.init();
    }

    init() {
        // CPU State
        this.particles = [];
        for (let i = 0; i < this.particleCount; i++) {
            this.particles.push({
                x: 0, y: 0, z: 0,
                vx: 0, vy: 0, vz: 0,
                life: Math.random() * 5,
                maxLife: 2 + Math.random() * 3,
                scale: 10,
                alpha: 1
            });
            // Spread start times to avoid bursts
            this.particles[i].life = Math.random() * this.particles[i].maxLife;
        }

        // Geometry
        this.geometry = new THREE.BufferGeometry();

        const positions = new Float32Array(this.particleCount * 3);
        const scales = new Float32Array(this.particleCount);
        const alphas = new Float32Array(this.particleCount);

        this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage));
        this.geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1).setUsage(THREE.DynamicDrawUsage));
        this.geometry.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1).setUsage(THREE.DynamicDrawUsage));

        // Material
        this.material = new THREE.ShaderMaterial({
            vertexShader: smokeVertexShader,
            fragmentShader: smokeFragmentShader,
            transparent: true,
            depthWrite: false,
            blending: THREE.NormalBlending,
            uniforms: {
                uTime: { value: 0 },
                uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) }
            }
        });

        // Points
        this.points = new THREE.Points(this.geometry, this.material);
        this.scene.add(this.points);

        console.log('SmokeSystem initialized with physics');
    }

    update(deltaTime) {
        if (!this.geometry) return;

        this.material.uniforms.uTime.value += deltaTime;

        const positions = this.geometry.attributes.position.array;
        const scales = this.geometry.attributes.aScale.array;
        const alphas = this.geometry.attributes.aAlpha.array;

        for (let i = 0; i < this.particleCount; i++) {
            let p = this.particles[i];

            p.life -= deltaTime;

            if (p.life <= 0) {
                // Respawn
                p.life = p.maxLife;
                p.x = 0;
                p.y = 0;
                p.z = 0;

                // Initial Velocity (Upward with slight random spread)
                const theta = Math.random() * Math.PI * 2;
                const phi = Math.random() * Math.PI; // Full sphere or hemisphere?
                // Cigarette smoke goes up mostly
                p.vx = (Math.random() - 0.5) * 0.1;
                p.vy = 0.5 + Math.random() * 0.5; // Upward
                p.vz = (Math.random() - 0.5) * 0.1;

                p.scale = 10 + Math.random() * 10;
                p.alpha = 0.5 + Math.random() * 0.5;
            } else {
                // Update Physics

                // Buoyancy / Upward acceleration
                p.vy += 0.1 * deltaTime; // Slower rise

                // Drag
                p.vx *= 0.99;
                p.vy *= 0.99;
                p.vz *= 0.99; // Less drag for flow

                // Turbulence dependent on height (Laminar to Turbulent)
                // Laminar up to y=1.0, then chaotic
                let turbulenceStrength = Math.max(0, p.y - 1.0);
                turbulenceStrength = Math.min(1.0, turbulenceStrength * 0.5); // Ramp up

                const time = this.material.uniforms.uTime.value;

                if (p.y > 0.5) {
                    // Apply curl-like noise
                    p.vx += Math.sin(p.y * 3.0 + time) * 0.05 * turbulenceStrength;
                    p.vz += Math.cos(p.y * 3.0 + time * 0.8) * 0.05 * turbulenceStrength;

                    // Added random noise for dispersion
                    if (Math.random() < 0.05 * turbulenceStrength) {
                        p.vx += (Math.random() - 0.5) * 0.5 * turbulenceStrength;
                        p.vz += (Math.random() - 0.5) * 0.5 * turbulenceStrength;
                    }
                }

                // Move
                p.x += p.vx * deltaTime;
                p.y += p.vy * deltaTime;
                p.z += p.vz * deltaTime;

                // Expansion (dissipation)
                const age = 1.0 - (p.life / p.maxLife);
                p.scale += 30.0 * deltaTime;
                p.alpha = (1.0 - age) * 0.2; // Thinner, more transparent smoke
            }

            // Update Arrays
            positions[i * 3 + 0] = p.x;
            positions[i * 3 + 1] = p.y;
            positions[i * 3 + 2] = p.z;

            scales[i] = p.scale;
            alphas[i] = p.alpha;
        }

        this.geometry.attributes.position.needsUpdate = true;
        this.geometry.attributes.aScale.needsUpdate = true;
        this.geometry.attributes.aAlpha.needsUpdate = true;
    }
}
