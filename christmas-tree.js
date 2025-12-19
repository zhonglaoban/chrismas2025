import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.module.js';

export function create3DTree(scene, treeState) {
    const tree = new THREE.Group();

    // 更真实的树干
    const trunkMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x5d4037, 
        roughness: 0.8, 
        metalness: 0.1 
    });
    const trunkGeometry = new THREE.CylinderGeometry(0.4, 0.6, 2.5, 12); // 更真实的树干比例
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
    trunk.position.y = -2.5;
    tree.add(trunk);

    // 更真实的树冠 - 使用多个锥体叠加
    const coneMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x2e7d32, 
        roughness: 0.7, 
        metalness: 0.05 
    });
    
    // 底部最大的锥体
    const cone1 = new THREE.Mesh(new THREE.ConeGeometry(3, 5, 16), coneMaterial);
    cone1.position.y = 0.5;
    tree.add(cone1);

    // 中间锥体
    const cone2 = new THREE.Mesh(new THREE.ConeGeometry(2.2, 4, 16), coneMaterial);
    cone2.position.y = 2.5;
    tree.add(cone2);

    // 顶部锥体
    const cone3 = new THREE.Mesh(new THREE.ConeGeometry(1.5, 3, 16), coneMaterial);
    cone3.position.y = 4.5;
    tree.add(cone3);
    
    // 树顶星星 - 真正的五角星几何体
    const starMaterial = new THREE.MeshStandardMaterial({ 
        color: 0xffd700, 
        emissive: 0xffd700, 
        emissiveIntensity: 0.8, // 大幅增强发光强度
        roughness: 0.2, 
        metalness: 0.9,
        transparent: true,
        opacity: 0.9
    });
    
    // 创建真正的五角星几何体
    const starGeometry = createStarGeometry(0.6, 0.3, 5); // 外半径0.6，内半径0.3，5个角
    const star = new THREE.Mesh(starGeometry, starMaterial);
    star.position.set(0, 6.8, 0);
    star.rotation.x = Math.PI / 2; // 让星星水平放置
    
    // 为星星添加点光源，增强照明效果
    const starLight = new THREE.PointLight(0xffd700, 0.5, 3);
    starLight.position.copy(star.position);
    tree.add(starLight);
    treeState.lights.push(starLight);
    
    tree.add(star);

    tree.position.set(0, 0, 0);
    tree.scale.set(0.7, 0.7, 0.7);
    
    scene.add(tree);

    // 创建连起来的彩灯效果
    createStringLights(tree, treeState);

    return tree;
}

// 创建五角星几何体的函数
function createStarGeometry(outerRadius, innerRadius, points) {
    const geometry = new THREE.BufferGeometry();
    const vertices = [];
    const indices = [];
    
    // 创建五角星的顶点 - 先外角后内角的顺序
    for (let i = 0; i < points * 2; i++) {
        const radius = i % 2 === 0 ? outerRadius : innerRadius;
        const angle = (i / (points * 2)) * Math.PI * 2;
        
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        
        vertices.push(x, y, 0);
    }
    
    // 创建三角形面片 - 正确的五角星连接方式
    for (let i = 0; i < points; i++) {
        const outerIndex = i * 2;
        const innerIndex = i * 2 + 1;
        const nextOuterIndex = ((i + 1) % points) * 2;
        
        // 创建两个三角形：外角-内角-下一个外角
        indices.push(outerIndex, innerIndex, nextOuterIndex);
        
        // 创建三角形：内角-下一个外角-下一个内角
        const nextInnerIndex = ((i + 1) % points) * 2 + 1;
        indices.push(innerIndex, nextOuterIndex, nextInnerIndex);
    }
    
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    
    return geometry;
}

function createStringLights(tree, treeState) {
    const lightsGroup = new THREE.Group();
    const lightColors = [0xff6b6b, 0x4ecdc4, 0x45b7d1, 0x96ceb4, 0xfeca57, 0xff9ff3, 0xf368e0]; // 更多颜色
    
    // 创建彩灯线
    const wireGeometry = new THREE.BufferGeometry();
    const wirePositions = [];
    
    // 在树周围创建螺旋形彩灯线
    const segments = 60;
    const radius = 2.5;
    const height = 6;
    
    for (let i = 0; i <= segments; i++) {
        const angle = (i / segments) * Math.PI * 4; // 两圈螺旋
        const y = (i / segments) * height - 1;
        const r = radius * (1 - i / segments * 0.3); // 逐渐减小半径
        
        const x = Math.cos(angle) * r;
        const z = Math.sin(angle) * r;
        
        wirePositions.push(x, y, z);
        
        // 每隔一定距离添加一个彩灯
        if (i % 3 === 0 && y > 0 && y < height - 1) {
            const color = lightColors[Math.floor(Math.random() * lightColors.length)];
            const light = new THREE.PointLight(color, 0.8, 2);
            
            // 彩灯球体
            const lightSphere = new THREE.Mesh(
                new THREE.SphereGeometry(0.05, 8, 8),
                new THREE.MeshBasicMaterial({ 
                    color: color, 
                    emissive: color, 
                    emissiveIntensity: 0.8
                })
            );
            light.add(lightSphere);
            
            light.position.set(x, y, z);
            lightsGroup.add(light);
            treeState.lights.push(light);
        }
    }
    
    // 创建彩灯线
    wireGeometry.setAttribute('position', new THREE.Float32BufferAttribute(wirePositions, 3));
    const wireMaterial = new THREE.LineBasicMaterial({ 
        color: 0xcccccc, 
        transparent: true, 
        opacity: 0.3 
    });
    const wire = new THREE.Line(wireGeometry, wireMaterial);
    lightsGroup.add(wire);
    
    // 添加水平彩灯线
    createHorizontalLights(lightsGroup, treeState, lightColors);
    
    tree.add(lightsGroup);
}

function createHorizontalLights(lightsGroup, treeState, lightColors) {
    // 在树的每个层次添加水平彩灯线
    const levels = [1.5, 3.0, 4.5]; // 三个层次
    
    levels.forEach(y => {
        const circleGeometry = new THREE.RingGeometry(1.0, 1.2, 24);
        const circleMaterial = new THREE.MeshBasicMaterial({ 
            color: 0xcccccc, 
            transparent: true, 
            opacity: 0.2,
            side: THREE.DoubleSide
        });
        const circle = new THREE.Mesh(circleGeometry, circleMaterial);
        circle.position.y = y;
        circle.rotation.x = Math.PI / 2;
        lightsGroup.add(circle);
        
        // 在水平线上添加彩灯
        const lightCount = 12;
        for (let i = 0; i < lightCount; i++) {
            const angle = (i / lightCount) * Math.PI * 2;
            const x = Math.cos(angle) * 1.1;
            const z = Math.sin(angle) * 1.1;
            
            const color = lightColors[Math.floor(Math.random() * lightColors.length)];
            const light = new THREE.PointLight(color, 0.6, 1.5);
            
            const lightSphere = new THREE.Mesh(
                new THREE.SphereGeometry(0.04, 6, 6),
                new THREE.MeshBasicMaterial({ 
                    color: color, 
                    emissive: color, 
                    emissiveIntensity: 0.6
                })
            );
            light.add(lightSphere);
            
            light.position.set(x, y, z);
            lightsGroup.add(light);
            treeState.lights.push(light);
        }
    });
}

export function fallbackTo2D(treeCanvas) {
    console.log("回退到2D显示");
    const threeCanvas = document.querySelector('canvas');
    if (threeCanvas && threeCanvas !== treeCanvas) {
        threeCanvas.style.display = 'none';
    }
    
    function draw2DTree() {
        const ctx = treeCanvas.getContext('2d');
        const width = treeCanvas.width;
        const height = treeCanvas.height;
        
        ctx.clearRect(0, 0, width, height);
        
        const gradient = ctx.createLinearGradient(0, 0, 0, height);
        gradient.addColorStop(0, '#0a2e38');
        gradient.addColorStop(1, '#000000');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
        
        ctx.fillStyle = '#2a7e3a';
        ctx.beginPath();
        ctx.moveTo(width/2, 150);
        ctx.lineTo(width/2 - 100, height - 100);
        ctx.lineTo(width/2 + 100, height - 100);
        ctx.closePath();
        ctx.fill();
        
        ctx.fillStyle = '#4a2e1a';
        ctx.fillRect(width/2 - 20, height - 100, 40, 100);
        
        ctx.fillStyle = '#ffffff';
        ctx.font = '16px Arial';
        ctx.fillText('3D渲染失败，已回退到2D显示', 50, 50);
    }
    
    function animate2D() {
        draw2DTree();
        requestAnimationFrame(animate2D);
    }
    
    animate2D();
}