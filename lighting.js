import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.module.js';

export function setupLighting(scene) {
    // 更柔和的灯光设置 - 降低主灯光
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.2); // 进一步降低环境光
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xfff5e1, 0.3); // 大幅降低主光强度
    directionalLight.position.set(5, 10, 7.5);
    scene.add(directionalLight);
    
    return {
        ambientLight,
        directionalLight
    };
}

export function updateLights(treeState, time) {
    if (treeState.lightsOn) {
        treeState.lights.forEach(light => {
            // light.intensity = (Math.sin(time * 2 + light.position.x) + 1) / 2 * 2 + 1;
        });
    } else {
        treeState.lights.forEach(light => {
            light.intensity = 0;
        });
    }
}

export function createParticleEffect(particleSystem, treeState, time) {
    if (Math.random() < 0.05 && treeState.lightsOn) {
        const light = treeState.lights[Math.floor(Math.random() * treeState.lights.length)];
        if(light) {
            const worldPosition = new THREE.Vector3();
            light.getWorldPosition(worldPosition);
            particleSystem.createParticles(worldPosition, light.color);
        }
    }
}