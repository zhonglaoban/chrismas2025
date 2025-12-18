import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.module.js';

export class Snowfall {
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

export class ParticleSystem {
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