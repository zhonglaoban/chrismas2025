import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.module.js';

export function createGradientBackground(scene) {
    // 创建球形背景 - 更真实的星空效果
    const geometry = new THREE.SphereGeometry(500, 32, 32); // 使用球形几何体
    
    // 创建星空材质
    const material = new THREE.ShaderMaterial({
        uniforms: {
            time: { value: 0 }
        },
        vertexShader: `
            varying vec3 vPosition;
            void main() {
                vPosition = position;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `,
        fragmentShader: `
            uniform float time;
            varying vec3 vPosition;
            
            void main() {
                // 创建深蓝色夜空背景
                vec3 baseColor = vec3(0.05, 0.1, 0.2); // 深蓝色
                
                // 添加渐变效果 - 从深蓝到更深的蓝色
                float gradient = smoothstep(-500.0, 500.0, vPosition.y);
                baseColor = mix(baseColor, vec3(0.02, 0.05, 0.1), gradient);
                
                // 添加真实的星星效果
                float stars = 0.0;
                
                // 大星星 - 更亮更明显
                for (int i = 0; i < 50; i++) {
                    vec3 starPos = vec3(
                        mod(float(i) * 123.456, 1000.0) - 500.0,
                        mod(float(i) * 321.654, 1000.0) - 500.0,
                        mod(float(i) * 456.789, 1000.0) - 500.0
                    );
                    float dist = distance(vPosition, starPos);
                    if (dist < 10.0) {
                        float brightness = 1.0 - dist / 10.0;
                        stars += brightness * (0.8 + 0.2 * sin(time * 2.0 + float(i) * 10.0));
                    }
                }
                
                // 小星星 - 更多但更暗
                for (int i = 0; i < 200; i++) {
                    vec3 starPos = vec3(
                        mod(float(i) * 654.321, 1000.0) - 500.0,
                        mod(float(i) * 987.654, 1000.0) - 500.0,
                        mod(float(i) * 321.987, 1000.0) - 500.0
                    );
                    float dist = distance(vPosition, starPos);
                    if (dist < 5.0) {
                        float brightness = 1.0 - dist / 5.0;
                        stars += brightness * 0.3 * (0.6 + 0.4 * sin(time * 3.0 + float(i) * 15.0));
                    }
                }
                
                vec3 finalColor = baseColor + vec3(stars * 0.8);
                gl_FragColor = vec4(finalColor, 1.0);
            }
        `,
        side: THREE.BackSide
    });
    
    const background = new THREE.Mesh(geometry, material);
    scene.add(background);
    
    return background;
}

export function createGrassGround(scene) {
    // 创建更真实的草地几何体 - 使用细分平面
    const geometry = new THREE.PlaneGeometry(100, 100, 50, 50); // 增加细分
    
    // 创建草地材质 - 使用纹理和法线贴图效果
    const material = new THREE.MeshStandardMaterial({
        color: 0x2d5a27, // 深绿色草地
        roughness: 0.9,
        metalness: 0.05,
        transparent: true,
        opacity: 0.95
    });
    
    const ground = new THREE.Mesh(geometry, material);
    ground.rotation.x = -Math.PI / 2; // 水平放置
    ground.position.y = -5; // 放在场景底部
    ground.receiveShadow = true;
    
    scene.add(ground);
    
    // 创建更真实的草叶系统
    const grassGroup = new THREE.Group();
    
    // 创建多种草叶类型
    const grassTypes = [
        { width: 0.08, height: 0.6, color: 0x3a7d34 }, // 高草
        { width: 0.12, height: 0.4, color: 0x458b45 }, // 中草
        { width: 0.06, height: 0.3, color: 0x4caf50 }  // 矮草
    ];
    
    // 创建300个草叶，增加密度
    for (let i = 0; i < 300; i++) {
        const type = grassTypes[Math.floor(Math.random() * grassTypes.length)];
        const grassGeometry = new THREE.PlaneGeometry(type.width, type.height);
        
        // 创建更真实的草叶材质
        const grassMaterial = new THREE.MeshBasicMaterial({
            color: type.color,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.7 + Math.random() * 0.3, // 随机透明度
            alphaTest: 0.1
        });
        
        const grass = new THREE.Mesh(grassGeometry, grassMaterial);
        
        // 更自然的分布
        const x = (Math.random() - 0.5) * 90;
        const z = (Math.random() - 0.5) * 90;
        const y = -4.8 + Math.random() * 0.2; // 轻微高度变化
        
        grass.position.set(x, y, z);
        
        // 更自然的旋转和弯曲
        grass.rotation.x = Math.random() * 0.3 - 0.15; // 轻微前后倾斜
        grass.rotation.z = Math.random() * Math.PI * 2; // 随机朝向
        
        // 添加轻微缩放变化
        const scale = 0.8 + Math.random() * 0.4;
        grass.scale.set(scale, scale, scale);
        
        grassGroup.add(grass);
    }
    
    // 添加一些草堆效果
    for (let i = 0; i < 20; i++) {
        const clusterGroup = new THREE.Group();
        const clusterX = (Math.random() - 0.5) * 80;
        const clusterZ = (Math.random() - 0.5) * 80;
        
        // 每个草堆包含5-8个草叶
        const clusterSize = 5 + Math.floor(Math.random() * 4);
        for (let j = 0; j < clusterSize; j++) {
            const type = grassTypes[Math.floor(Math.random() * grassTypes.length)];
            const grassGeometry = new THREE.PlaneGeometry(type.width, type.height);
            const grassMaterial = new THREE.MeshBasicMaterial({
                color: type.color,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.8
            });
            
            const grass = new THREE.Mesh(grassGeometry, grassMaterial);
            
            // 在草堆内随机分布
            const offsetX = (Math.random() - 0.5) * 1.5;
            const offsetZ = (Math.random() - 0.5) * 1.5;
            const y = -4.8 + Math.random() * 0.3;
            
            grass.position.set(clusterX + offsetX, y, clusterZ + offsetZ);
            grass.rotation.x = Math.random() * 0.2 - 0.1;
            grass.rotation.z = Math.random() * Math.PI * 2;
            
            const scale = 0.9 + Math.random() * 0.3;
            grass.scale.set(scale, scale, scale);
            
            clusterGroup.add(grass);
        }
        
        grassGroup.add(clusterGroup);
    }
    
    scene.add(grassGroup);
    
    return { ground, grassGroup };
}

export function updateBackground(background, time) {
    if (background && background.material && background.material.uniforms) {
        background.material.uniforms.time.value = time;
    }
}