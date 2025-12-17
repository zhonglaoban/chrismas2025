import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.module.js';

let scene, sceneCamera, renderer, tree;
let snowfall, particleSystem;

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
        
        // 创建渐变背景 - 放在场景后面
        createGradientBackground();

        // 更柔和的灯光设置 - 降低主灯光
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.2); // 进一步降低环境光
        scene.add(ambientLight);
        
        const directionalLight = new THREE.DirectionalLight(0xfff5e1, 0.3); // 大幅降低主光强度
        directionalLight.position.set(5, 10, 7.5);
        scene.add(directionalLight);
        
        // 移除补光，让装饰品灯光更突出

        create3DTree(treeState);
        snowfall = new Snowfall(scene);
        particleSystem = new ParticleSystem(scene);

        sceneCamera.position.set(0, 0, 10);
        sceneCamera.lookAt(0, 0, 0);
        
        console.log("Three.js场景初始化成功");
    } catch (error) {
        console.error("Three.js初始化失败:", error);
        fallbackTo2D(treeCanvas);
    }
}

function createGradientBackground() {
    // 创建渐变背景几何体 - 放在场景后面
    const geometry = new THREE.PlaneGeometry(200, 200); // 增大背景尺寸
    
    // 创建渐变材质
    const material = new THREE.ShaderMaterial({
        uniforms: {
            topColor: { value: new THREE.Color(0x0a1a2a) }, // 深蓝色顶部
            bottomColor: { value: new THREE.Color(0x1a3a5a) }, // 浅蓝色底部
            time: { value: 0 }
        },
        vertexShader: `
            varying vec2 vUv;
            void main() {
                vUv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `,
        fragmentShader: `
            uniform vec3 topColor;
            uniform vec3 bottomColor;
            uniform float time;
            varying vec2 vUv;
            
            void main() {
                // 创建垂直渐变
                vec3 color = mix(bottomColor, topColor, vUv.y);
                
                // 添加微弱的星星效果
                float star = 0.0;
                for (int i = 0; i < 20; i++) {
                    vec2 starPos = vec2(
                        mod(float(i) * 123.456, 1.0),
                        mod(float(i) * 321.654, 1.0)
                    );
                    float dist = distance(vUv, starPos);
                    star += 0.002 / (dist * 50.0) * (0.5 + 0.5 * sin(time + float(i) * 10.0));
                }
                
                color += vec3(star);
                gl_FragColor = vec4(color, 1.0);
            }
        `,
        side: THREE.BackSide
    });
    
    const background = new THREE.Mesh(geometry, material);
    background.position.z = -100; // 将背景放在更远的位置
    scene.add(background);
}

export function animate(treeState) {
    if (renderer && scene && sceneCamera) {
        renderer.render(scene, sceneCamera);
        tree.rotation.y += 0.005;

        if (treeState.lightsOn) {
            treeState.lights.forEach(light => {
                light.intensity = (Math.sin(Date.now() * 0.002 + light.position.x) + 1) / 2 * 2 + 1;
            });
        } else {
            treeState.lights.forEach(light => {
                light.intensity = 0;
            });
        }

        if (treeState.snowEnabled) {
            snowfall.update();
        }
        particleSystem.update();

        if (Math.random() < 0.05 && treeState.lightsOn) {
            const light = treeState.lights[Math.floor(Math.random() * treeState.lights.length)];
            if(light) {
                const worldPosition = new THREE.Vector3();
                light.getWorldPosition(worldPosition);
                particleSystem.createParticles(worldPosition, light.color);
            }
        }
    }

    requestAnimationFrame(() => animate(treeState));
}

function create3DTree(treeState) {
    tree = new THREE.Group();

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
    
    // 树顶星星 - 更精致的金属金
    const starMaterial = new THREE.MeshStandardMaterial({ 
        color: 0xffd700, 
        emissive: 0xffd700, 
        emissiveIntensity: 0.1, // 进一步降低发光强度
        roughness: 0.3, 
        metalness: 0.9 
    });
    
    // 创建更精致的星星
    const starGeometry = new THREE.SphereGeometry(0.3, 8, 6);
    const star = new THREE.Mesh(starGeometry, starMaterial);
    star.position.set(0, 6.5, 0);
    tree.add(star);

    tree.position.set(0, 0, 0);
    tree.scale.set(0.7, 0.7, 0.7);
    
    scene.add(tree);

    // 大幅减少树上的灯光，让装饰品灯光更突出
    const lightsGroup = new THREE.Group();
    const lightCount = 20; // 大幅减少灯光数量
    const lightColors = [0xff6b6b, 0x4ecdc4, 0x45b7d1, 0x96ceb4, 0xfeca57]; // 更自然的颜色
    const cones = [cone1, cone2, cone3];

    for (let i = 0; i < lightCount; i++) {
        const color = lightColors[i % lightColors.length];
        const light = new THREE.PointLight(color, 0.4, 2); // 大幅降低灯光强度和范围
        
        // 更自然的灯光球体
        const lightSphere = new THREE.Mesh(
            new THREE.SphereGeometry(0.03, 6, 6), // 减小灯光球体大小
            new THREE.MeshBasicMaterial({ 
                color: color, 
                emissive: color, 
                emissiveIntensity: 0.4 // 降低发光强度
            })
        );
        light.add(lightSphere);

        const coneIndex = Math.floor(Math.random() * 3);
        const cone = cones[coneIndex];
        const y = (Math.random() - 0.3) * cone.geometry.parameters.height + cone.position.y;
        const radiusAtY = (cone.geometry.parameters.height / 2 - (y - cone.position.y)) / (cone.geometry.parameters.height / 2) * cone.geometry.parameters.radius;
        const angle = Math.random() * Math.PI * 2;
        const x = Math.cos(angle) * radiusAtY * 0.8;
        const z = Math.sin(angle) * radiusAtY * 0.8;

        light.position.set(x, y, z);
        lightsGroup.add(light);
        treeState.lights.push(light);
    }
    tree.add(lightsGroup);

    // 在装饰品上添加灯光
    const ornamentGroup = new THREE.Group();
    const ornamentCount = 15;

    for (let i = 0; i < ornamentCount; i++) {
        const geometry = new THREE.SphereGeometry(0.15, 12, 12);
        const material = new THREE.MeshStandardMaterial({ 
            color: new THREE.Color().setHSL(Math.random(), 0.8, 0.6),
            roughness: 0.3,
            metalness: 0.2
        });
        const ornament = new THREE.Mesh(geometry, material);

        const coneIndex = Math.floor(Math.random() * 3);
        const cone = cones[coneIndex];
        const y = (Math.random() - 0.4) * cone.geometry.parameters.height + cone.position.y;
        const radiusAtY = (cone.geometry.parameters.height / 2 - (y - cone.position.y)) / (cone.geometry.parameters.height / 2) * cone.geometry.parameters.radius;
        const angle = Math.random() * Math.PI * 2;
        const x = Math.cos(angle) * radiusAtY * 0.7;
        const z = Math.sin(angle) * radiusAtY * 0.7;

        ornament.position.set(x, y, z);
        
        // 为装饰品添加灯光
        const ornamentLight = new THREE.PointLight(0xffffff, 0.6, 1.5);
        ornamentLight.position.copy(ornament.position);
        ornamentLight.position.y += 0.1; // 稍微向上偏移
        
        // 装饰品灯光球体
        const lightSphere = new THREE.Mesh(
            new THREE.SphereGeometry(0.02, 6, 6),
            new THREE.MeshBasicMaterial({ 
                color: 0xffffff, 
                emissive: 0xffffff, 
                emissiveIntensity: 0.8
            })
        );
        ornamentLight.add(lightSphere);
        
        ornamentGroup.add(ornament);
        ornamentGroup.add(ornamentLight);
        treeState.lights.push(ornamentLight);
    }
    tree.add(ornamentGroup);
}

function fallbackTo2D(treeCanvas) {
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

class Snowfall {
    constructor(scene) {
        this.scene = scene;
        this.snowflakes = [];
        this.particleCount = 300; // 减少粒子数量以提高性能
        
        // 创建简单的雪花材质
        this.snowflakeMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide
        });
        
        // 创建简单的雪花几何体
        this.geometry = this.createSimpleHexagonGeometry();
        
        this.initSnowflakes();
    }
    
    createSimpleHexagonGeometry() {
        // 使用简单的CircleGeometry创建六边形
        const geometry = new THREE.CircleGeometry(0.3, 6);
        return geometry;
    }
    
    initSnowflakes() {
        for (let i = 0; i < this.particleCount; i++) {
            const snowflake = new THREE.Mesh(this.geometry, this.snowflakeMaterial);
            
            // 随机位置 - 覆盖整个场景
            snowflake.position.set(
                (Math.random() - 0.5) * 40, // x: -20 到 20
                Math.random() * 50 + 10,    // y: 10 到 60
                (Math.random() - 0.5) * 40 - 5 // z: -25 到 15，在树前面
            );
            
            // 随机旋转
            snowflake.rotation.z = Math.random() * Math.PI * 2;
            
            // 随机缩放
            const scale = 0.2 + Math.random() * 0.3;
            snowflake.scale.set(scale, scale, scale);
            
            // 雪花属性
            snowflake.userData = {
                fallSpeed: 0.03 + Math.random() * 0.04, // 下落速度
                rotationSpeed: 0.005 + Math.random() * 0.01,
                driftSpeed: 0.002 + Math.random() * 0.003, // 飘动速度
                floatOffset: Math.random() * Math.PI * 2, // 浮动相位
                floatAmplitude: 0.1 + Math.random() * 0.2 // 浮动幅度
            };
            
            this.snowflakes.push(snowflake);
            this.scene.add(snowflake);
        }
    }
    
    update() {
        const time = Date.now() * 0.001;
        
        for (let i = 0; i < this.snowflakes.length; i++) {
            const snowflake = this.snowflakes[i];
            const userData = snowflake.userData;
            
            // 雪花下落
            snowflake.position.y -= userData.fallSpeed;
            
            // 雪花旋转
            snowflake.rotation.z += userData.rotationSpeed;
            
            // 随机飘动
            snowflake.position.x += Math.sin(time * 2 + i) * userData.driftSpeed;
            snowflake.position.z += Math.cos(time * 1.5 + i * 2) * userData.driftSpeed;
            
            // 轻微浮动效果
            snowflake.position.y += Math.sin(time * 3 + userData.floatOffset) * userData.floatAmplitude * 0.1;
            
            // 雪花超出屏幕后重置到顶部
            if (snowflake.position.y < -30) {
                snowflake.position.y = 60;
                snowflake.position.x = (Math.random() - 0.5) * 40;
                snowflake.position.z = (Math.random() - 0.5) * 40 - 5;
                
                // 重置浮动相位
                snowflake.userData.floatOffset = Math.random() * Math.PI * 2;
            }
        }
    }
}

class ParticleSystem {
    constructor(scene) {
        this.scene = scene;
        this.particles = [];
    }

    createParticles(position, color) {
        for (let i = 0; i < 15; i++) {
            // 创建六边形粒子
            const geometry = new THREE.CircleGeometry(0.04, 6); // 六边形
            const material = new THREE.MeshBasicMaterial({ 
                color: color, 
                transparent: true,
                opacity: 0.8
            });
            const particle = new THREE.Mesh(geometry, material);

            particle.position.copy(position);
            particle.velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 0.15,
                (Math.random() - 0.5) * 0.15,
                (Math.random() - 0.5) * 0.15
            );
            particle.rotation.z = Math.random() * Math.PI * 2;
            this.particles.push(particle);
            this.scene.add(particle);
        }
    }

    update() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            particle.position.add(particle.velocity);
            particle.rotation.z += 0.05;
            particle.material.opacity -= 0.015;

            if (particle.material.opacity <= 0) {
                this.scene.remove(particle);
                this.particles.splice(i, 1);
            }
        }
    }
}