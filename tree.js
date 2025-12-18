import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.module.js';
import { Snowfall, ParticleSystem } from './snowfall.js';
import { create3DTree, fallbackTo2D } from './christmas-tree.js';
import { createGradientBackground, createGrassGround, updateBackground } from './background.js';
import { setupLighting, updateLights, createParticleEffect } from './lighting.js';

let scene, sceneCamera, renderer, tree;
let snowfall, particleSystem, background, ground;

export function initThreeJS(treeCanvas, treeState) {
    try {
        scene = new THREE.Scene();
        sceneCamera = new THREE.PerspectiveCamera(75, treeCanvas.width / treeCanvas.height, 0.1, 1000);
        
        const threeCanvas = document.createElement('canvas');
        threeCanvas.width = treeCanvas.width;
        threeCanvas.height = treeCanvas.height;
        
        // 修复canvas位置设置
        const treeCanvasRect = treeCanvas.getBoundingClientRect();
        threeCanvas.style.position = 'absolute';
        threeCanvas.style.top = treeCanvasRect.top + 'px';
        threeCanvas.style.left = treeCanvasRect.left + 'px';
        threeCanvas.style.width = treeCanvasRect.width + 'px';
        threeCanvas.style.height = treeCanvasRect.height + 'px';
        threeCanvas.style.zIndex = '10'; // 确保在原始canvas之上
        
        document.body.appendChild(threeCanvas);
        
        renderer = new THREE.WebGLRenderer({ 
            canvas: threeCanvas, 
            alpha: true,
            antialias: true
        });
        renderer.setSize(threeCanvas.width, threeCanvas.height);
        renderer.setPixelRatio(window.devicePixelRatio);
        
        // 创建星空背景
        background = createGradientBackground(scene);
        
        // 创建草地
        const groundResult = createGrassGround(scene);
        ground = groundResult.ground;

        // 设置灯光系统
        setupLighting(scene);

        // 创建圣诞树
        tree = create3DTree(scene, treeState);
        
        // 创建雪花和粒子系统
        snowfall = new Snowfall(scene);
        particleSystem = new ParticleSystem(scene);

        sceneCamera.position.set(0, 2, 12); // 调整相机位置以更好地显示草地
        sceneCamera.lookAt(0, 0, 0);
        
        console.log("Three.js场景初始化成功");
    } catch (error) {
        console.error("Three.js初始化失败:", error);
        fallbackTo2D(treeCanvas);
    }
}

export function animate(treeState) {
    if (renderer && scene && sceneCamera) {
        const time = Date.now() * 0.001;
        
        renderer.render(scene, sceneCamera);
        
        // 更新树旋转
        if (tree) {
            tree.rotation.y += 0.005;
        }

        // 更新灯光效果
        updateLights(treeState, time);

        // 更新雪花
        if (treeState.snowEnabled && snowfall) {
            snowfall.update();
        }
        
        // 更新粒子系统
        particleSystem.update();

        // 创建粒子效果
        createParticleEffect(particleSystem, treeState, time);
        
        // 更新背景
        updateBackground(background, time);
    }

    requestAnimationFrame(() => animate(treeState));
}