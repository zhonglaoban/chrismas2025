import 'https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js';
import 'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js';

let hands, mediaPipeCamera;
window.isCameraOn = false;

export function initHandDetection(videoElement, onHandResults) {
    hands = new window.Hands({
        locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
        }
    });
    
    hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
    });
    
    hands.onResults(onHandResults);

    mediaPipeCamera = new window.Camera(videoElement, {
        onFrame: async () => {
            await hands.send({ image: videoElement });
        },
        width: 640,
        height: 480
    });
}

export function startCamera(startCameraBtn) {
    if (window.isCameraOn) return;

    if (!hands) {
        console.error("手部检测尚未初始化。");
        return;
    }

    mediaPipeCamera.start().then(() => {
        window.isCameraOn = true;
        startCameraBtn.innerHTML = '<span class="icon">📷</span> 关闭摄像头';
        startCameraBtn.disabled = false;
    }).catch(err => {
        console.error("无法启动摄像头:", err);
        startCameraBtn.disabled = false;
    });
    startCameraBtn.disabled = true;
}

export function stopCamera(cameraCtx, cameraCanvas, startCameraBtn, gestureState, updateStatus) {
    if (!window.isCameraOn || !mediaPipeCamera) return;
    mediaPipeCamera.stop();
    window.isCameraOn = false;
    cameraCtx.clearRect(0, 0, cameraCanvas.width, cameraCanvas.height);
    startCameraBtn.innerHTML = '<span class="icon">📷</span> 开启摄像头';
    gestureState.currentGesture = "等待识别...";
    updateStatus();
}

export function detectGesture(landmarks) {
    if (!landmarks || landmarks.length < 21) {
        return "未知手势";
    }
    
    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];
    const middleTip = landmarks[12];
    const ringTip = landmarks[16];
    const pinkyTip = landmarks[20];
    const wrist = landmarks[0];
    
    if (!thumbTip || !indexTip || !middleTip || !ringTip || !pinkyTip || !wrist) {
        return "未知手势";
    }
    
    const thumbDist = distance(thumbTip, wrist);
    const indexDist = distance(indexTip, wrist);
    const middleDist = distance(middleTip, wrist);
    const ringDist = distance(ringTip, wrist);
    const pinkyDist = distance(pinkyTip, wrist);
    
    const thumbIndexDist = distance(thumbTip, indexTip);
    if (thumbIndexDist < 0.05) {
        return "捏合手势";
    }
    
    if (indexDist > 0.25 && middleDist > 0.25 && ringDist > 0.25 && pinkyDist > 0.25) {
        return "👋 挥手";
    }
    
    if (indexDist > 0.3 && middleDist > 0.3 && 
        thumbDist < 0.25 && ringDist < 0.25 && pinkyDist < 0.25) {
        return "✌️ 剪刀手";
    }
    
    if (thumbDist > 0.3 && 
        indexDist < 0.25 && middleDist < 0.25 && ringDist < 0.25 && pinkyDist < 0.25) {
        return "竖大拇指";
    }
    
    if (indexDist > 0.3 && 
        thumbDist < 0.25 && middleDist < 0.25 && ringDist < 0.25 && pinkyDist < 0.25) {
        return "伸出一根手指";
    }
    
    return "未知手势";
}

function distance(point1, point2) {
    return Math.sqrt(
        Math.pow(point1.x - point2.x, 2) + 
        Math.pow(point1.y - point2.y, 2) + 
        Math.pow(point1.z - point2.z, 2)
    );
}