import { initThreeJS, animate } from './tree.js';
import { initHandDetection, startCamera, stopCamera, detectGesture } from './hand-gesture.js';

const treeCanvas = document.getElementById('treeCanvas');
const cameraCanvas = document.getElementById('cameraCanvas');
const cameraCtx = cameraCanvas.getContext('2d');

const treeStatus = document.getElementById('treeStatus');
const currentGestureElement = document.getElementById('currentGesture');

const startCameraBtn = document.getElementById('startCamera');
const toggleLightsBtn = document.getElementById('toggleLights');
const changeOrnamentBtn = document.getElementById('changeOrnament');
const toggleSnowBtn = document.getElementById('toggleSnow');

const videoElement = document.getElementById('video');

let treeState = {
    lightsOn: true,
    ornamentType: 1,
    snowEnabled: true,
    scale: 1.0,
    ornaments: [],
    lights: [],
    particles: []
};

let gestureState = {
    currentGesture: "等待识别...",
    lastGestureTime: 0,
    lastPinchDistance: 0,
    handDetected: false
};

function onHandResults(results) {
    cameraCtx.save();
    cameraCtx.clearRect(0, 0, cameraCanvas.width, cameraCanvas.height);
    cameraCtx.drawImage(results.image, 0, 0, cameraCanvas.width, cameraCanvas.height);

    if (results.multiHandLandmarks) {
        for (const landmarks of results.multiHandLandmarks) {
            drawConnectors(cameraCtx, landmarks, HAND_CONNECTIONS, {color: '#00FF00', lineWidth: 5});
            drawLandmarks(cameraCtx, landmarks, {color: '#FF0000', lineWidth: 2});
        }
        
        gestureState.handDetected = true;
        const handLandmarks = results.multiHandLandmarks[0];

        const currentTime = Date.now();
        if (currentTime - gestureState.lastGestureTime > 1000) {
            const newGesture = detectGesture(handLandmarks);
            if (newGesture !== "未知手势") {
                gestureState.currentGesture = newGesture;
                handleGesture(newGesture);
                gestureState.lastGestureTime = currentTime;
            }
        }
    } else {
        gestureState.handDetected = false;
        gestureState.currentGesture = "等待识别...";
    }
    
    cameraCtx.restore();
    updateStatus();
}

function handleGesture(gesture) {
    const now = Date.now();
    
    if (now - gestureState.lastGestureTime < 1000) {
        return;
    }
    
    switch(gesture) {
        case "👋 挥手":
            treeState.lightsOn = !treeState.lightsOn;
            if (treeState.lightsOn) {
                const light = treeState.lights[Math.floor(Math.random() * treeState.lights.length)];
                if(light) {
                    const worldPosition = new THREE.Vector3();
                    light.getWorldPosition(worldPosition);
                    particleSystem.createParticles(worldPosition, light.color);
                }
            }
            gestureState.lastGestureTime = now;
            break;
        case "✌️ 剪刀手":
            treeState.ornamentType = (treeState.ornamentType % 3) + 1;
            gestureState.lastGestureTime = now;
            break;
        case "竖大拇指":
            treeState.snowEnabled = !treeState.snowEnabled;
            gestureState.lastGestureTime = now;
            break;
        case "伸出一根手指":
            addOrnament();
            gestureState.lastGestureTime = now;
            break;
        case "捏合手势":
            adjustScale();
            break;
    }
    
    updateStatus();
}

function addOrnament() {
    const x = 100 + Math.random() * 300;
    const y = 200 + Math.random() * 300;
    treeState.ornaments.push({
        x: x,
        y: y,
        type: treeState.ornamentType
    });
    
    if (treeState.ornaments.length > 20) {
        treeState.ornaments.shift();
    }
}

function adjustScale() {
    treeState.scale = 0.8 + Math.random() * 0.4;
}

function updateStatus() {
    const lightsStatus = treeState.lightsOn ? 
        '<span class="lights-on">灯光开启</span>' : 
        '<span class="lights-off">灯光关闭</span>';
        
    const snowStatus = treeState.snowEnabled ? 
        '<span class="lights-on">雪花开启</span>' : 
        '<span class="lights-off">雪花关闭</span>';
        
    treeStatus.innerHTML = `圣诞树状态: ${lightsStatus} | ${snowStatus} | 手势: <span id="currentGesture">${gestureState.currentGesture}</span>`;
}

startCameraBtn.addEventListener('click', () => {
    if (isCameraOn) {
        stopCamera(cameraCtx, cameraCanvas, startCameraBtn, gestureState, updateStatus);
    } else {
        startCamera(startCameraBtn);
    }
});

toggleLightsBtn.addEventListener('click', () => {
    treeState.lightsOn = !treeState.lightsOn;
});

toggleSnowBtn.addEventListener('click', () => {
    treeState.snowEnabled = !treeState.snowEnabled;
    updateStatus();
});

initThreeJS(treeCanvas, treeState);
initHandDetection(videoElement, onHandResults);
animate(treeState);