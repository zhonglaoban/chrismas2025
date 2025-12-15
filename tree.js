import * as THREE from 'https://cdn.jsdelivr.net/npm/three/build/three.module.js';

let scene, sceneCamera, renderer, tree;
let snowfall, particleSystem;

export function initThreeJS(treeCanvas, treeState) {
    try {
        scene = new THREE.Scene();
        sceneCamera = new THREE.PerspectiveCamera(75, treeCanvas.width / treeCanvas.height, 0.1, 1000);
        
        const threeCanvas = document.createElement('canvas');
        threeCanvas.width = treeCanvas.width;
        threeCanvas.height = treeCanvas.height;
        threeCanvas.style.position = 'absolute';
        threeCanvas.style.top = treeCanvas.offsetTop + 'px';
        threeCanvas.style.left = treeCanvas.offsetLeft + 'px';
        threeCanvas.style.width = treeCanvas.offsetWidth + 'px';
        threeCanvas.style.height = treeCanvas.offsetHeight + 'px';
        treeCanvas.parentNode.insertBefore(threeCanvas, treeCanvas);
        
        renderer = new THREE.WebGLRenderer({ 
            canvas: threeCanvas, 
            alpha: true,
            antialias: true
        });
        renderer.setSize(threeCanvas.width, threeCanvas.height);
        renderer.setPixelRatio(window.devicePixelRatio);
        renderer.setClearColor(0x0a2e38, 1);

        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        scene.add(ambientLight);
        const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
        directionalLight.position.set(5, 10, 7.5);
        scene.add(directionalLight);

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

function create3DTree(treeState) {
    tree = new THREE.Group();

    const trunkGeometry = new THREE.CylinderGeometry(0.5, 0.5, 2, 8);
    const trunkMaterial = new THREE.MeshToonMaterial({ color: 0x4a2e1a });
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
    trunk.position.y = -3;
    tree.add(trunk);

    const coneMaterial = new THREE.MeshToonMaterial({ color: 0x2a7e3a });
    const cone1 = new THREE.Mesh(new THREE.ConeGeometry(2.5, 4, 8), coneMaterial);
    cone1.position.y = 0;
    tree.add(cone1);

    const cone2 = new THREE.Mesh(new THREE.ConeGeometry(2, 3, 8), coneMaterial);
    cone2.position.y = 1.5;
    tree.add(cone2);

    const cone3 = new THREE.Mesh(new THREE.ConeGeometry(1.5, 2, 8), coneMaterial);
    cone3.position.y = 3;
    tree.add(cone3);
    
    const starShape = new THREE.Shape();
    const outerRadius = 0.8;
    const innerRadius = 0.4;
    const spikes = 5;
    starShape.moveTo(0, outerRadius);
    for (let i = 0; i < spikes; i++) {
        let rot = (i / spikes) * Math.PI * 2;
        let x = Math.sin(rot) * outerRadius;
        let y = Math.cos(rot) * outerRadius;
        starShape.lineTo(x, y);
        rot += (1 / (spikes * 2)) * Math.PI * 2;
        x = Math.sin(rot) * innerRadius;
        y = Math.cos(rot) * innerRadius;
        starShape.lineTo(x, y);
    }
    const extrudeSettings = { depth: 0.2, bevelEnabled: false };
    const starGeometry = new THREE.ExtrudeGeometry(starShape, extrudeSettings);
    const starMaterial = new THREE.MeshToonMaterial({ color: 0xffd700 });
    const star = new THREE.Mesh(starGeometry, starMaterial);
    star.position.set(0, 4.5, -0.1);
    tree.add(star);

    tree.position.set(0, 0, 0);
    tree.scale.set(0.8, 0.8, 0.8);
    
    scene.add(tree);

    const lightsGroup = new THREE.Group();
    const lightCount = 50;
    const cones = [cone1, cone2, cone3];

    for (let i = 0; i < lightCount; i++) {
        const light = new THREE.PointLight(new THREE.Color(`hsl(${Math.random() * 360}, 100%, 75%)`), 1, 2);
        const lightSphere = new THREE.Mesh(
            new THREE.SphereGeometry(0.08, 8, 8),
            new THREE.MeshBasicMaterial({ color: light.color })
        );
        light.add(lightSphere);

        const coneIndex = Math.floor(Math.random() * 3);
        const cone = cones[coneIndex];
        const y = (Math.random() - 0.5) * cone.geometry.parameters.height + cone.position.y;
        const radiusAtY = (cone.geometry.parameters.height / 2 - (y - cone.position.y)) / (cone.geometry.parameters.height / 2) * cone.geometry.parameters.radius;
        const angle = Math.random() * Math.PI * 2;
        const x = Math.cos(angle) * radiusAtY;
        const z = Math.sin(angle) * radiusAtY;

        light.position.set(x, y, z);
        lightsGroup.add(light);
        treeState.lights.push(light);
    }
    tree.add(lightsGroup);

    const ornamentGroup = new THREE.Group();
    const ornamentCount = 20;

    for (let i = 0; i < ornamentCount; i++) {
        const geometry = new THREE.SphereGeometry(0.2, 16, 16);
        const material = new THREE.MeshToonMaterial({ 
            color: new THREE.Color().setHSL(Math.random(), 1, 0.5) 
        });
        const ornament = new THREE.Mesh(geometry, material);

        const coneIndex = Math.floor(Math.random() * 3);
        const cone = cones[coneIndex];
        const y = (Math.random() - 0.5) * cone.geometry.parameters.height + cone.position.y;
        const radiusAtY = (cone.geometry.parameters.height / 2 - (y - cone.position.y)) / (cone.geometry.parameters.height / 2) * cone.geometry.parameters.radius;
        const angle = Math.random() * Math.PI * 2;
        const x = Math.cos(angle) * radiusAtY;
        const z = Math.sin(angle) * radiusAtY;

        ornament.position.set(x, y, z);
        ornamentGroup.add(ornament);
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
        const snowflakeCount = 500;
        
        const snowflakeGeometry = new THREE.BufferGeometry();
        const positions = [];
        const sizes = [];

        for (let i = 0; i < snowflakeCount; i++) {
            positions.push(
                (Math.random() - 0.5) * 20,
                Math.random() * 15,
                (Math.random() - 0.5) * 20
            );
            sizes.push(Math.random() * 0.1 + 0.05);
        }
        snowflakeGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        snowflakeGeometry.setAttribute('size', new THREE.Float32BufferAttribute(sizes, 1));

        const snowflakeMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 0.1,
            transparent: true,
            opacity: 0.8,
            sizeAttenuation: true
        });

        this.snowflakeParticles = new THREE.Points(snowflakeGeometry, snowflakeMaterial);
        this.scene.add(this.snowflakeParticles);
    }

    update() {
        const positions = this.snowflakeParticles.geometry.attributes.position.array;
        for (let i = 1; i < positions.length; i += 3) {
            positions[i] -= 0.02;
            if (positions[i] < -5) {
                positions[i] = 10;
            }
        }
        this.snowflakeParticles.geometry.attributes.position.needsUpdate = true;
    }
}

class ParticleSystem {
    constructor(scene) {
        this.scene = scene;
        this.particles = [];
    }

    createParticles(position, color) {
        for (let i = 0; i < 20; i++) {
            const material = new THREE.MeshBasicMaterial({ color: color, transparent: true });
            const geometry = new THREE.CircleGeometry(0.05, 6);
            const particle = new THREE.Mesh(geometry, material);

            particle.position.copy(position);
            particle.velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 0.2,
                (Math.random() - 0.5) * 0.2,
                (Math.random() - 0.5) * 0.2
            );
            this.particles.push(particle);
            this.scene.add(particle);
        }
    }

    update() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            particle.position.add(particle.velocity);
            particle.material.opacity -= 0.02;

            if (particle.material.opacity <= 0) {
                this.scene.remove(particle);
                this.particles.splice(i, 1);
            }
        }
    }
}

export function animate(treeState) {
    if (renderer && scene && sceneCamera) {
        renderer.render(scene, sceneCamera);
        tree.rotation.y += 0.005;

        if (treeState.lightsOn) {
            treeState.lights.forEach(light => {
                light.intensity = (Math.sin(Date.now() * 0.002 + light.position.x) + 1) / 2 * 1.5 + 0.5;
                light.children[0].material.color.set(light.color);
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