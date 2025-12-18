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
    // 创建草地几何体
    const geometry = new THREE.PlaneGeometry(100, 100, 20, 20);
    
    // 创建草地材质
    const material = new THREE.MeshStandardMaterial({
        color: 0x2d5a27, // 深绿色草地
        roughness: 0.8,
        metalness: 0.1
    });
    
    const ground = new THREE.Mesh(geometry, material);
    ground.rotation.x = -Math.PI / 2; // 水平放置
    ground.position.y = -5; // 放在场景底部
    ground.receiveShadow = true;
    
    scene.add(ground);
    
    // 添加一些草叶
    const grassGroup = new THREE.Group();
    for (let i = 0; i < 100; i++) {
        const grassGeometry = new THREE.PlaneGeometry(0.1, 0.5);
        const grassMaterial = new THREE.MeshBasicMaterial({
            color: 0x3a7d34,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.8
        });
        
        const grass = new THREE.Mesh(grassGeometry, grassMaterial);
        grass.position.set(
            (Math.random() - 0.5) * 80,
            -4.8,
            (Math.random() - 0.5) * 80
        );
        grass.rotation.x = Math.random() * 0.2 - 0.1;
        grass.rotation.z = Math.random() * Math.PI * 2;
        
        grassGroup.add(grass);
    }
    scene.add(grassGroup);
    
    return { ground, grassGroup };
}

export function updateBackground(background, time) {
    if (background && background.material && background.material.uniforms) {
        background.material.uniforms.time.value = time;
    }
}