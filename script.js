// Scene, Camera, Renderer setup
const scene = new THREE.Scene();
// Orthographic camera with zoom factor
let zoomFactor = 50; // Initial zoom level

const camera = new THREE.OrthographicCamera(
    window.innerWidth / -zoomFactor,  // left
    window.innerWidth / zoomFactor,   // right
    window.innerHeight / zoomFactor,  // top
    window.innerHeight / -zoomFactor, // bottom
    0.1,                              // near
    1000                              // far
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x000000, 1); // Black background
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// Manual camera controls with arrow keys - calculated to match initial position (-17, 5.0, -5)
let cameraRotationY = -1.848; // Initial rotation around Y axis (calculated for x=-17, z=-5)
let cameraRotationX = 0.146; // Initial tilt (keep original)
let cameraDistance = 17.9; // Distance from center (keep original)
const cameraCenter = new THREE.Vector3(0, -3, 0); // Look at lower point to show plane lower on screen

function updateCameraPosition() {
    const oldPosition = {x: camera.position.x, y: camera.position.y, z: camera.position.z};
    
    camera.position.x = Math.sin(cameraRotationY) * Math.cos(cameraRotationX) * cameraDistance;
    camera.position.y = Math.sin(cameraRotationX) * cameraDistance;
    camera.position.z = Math.cos(cameraRotationY) * Math.cos(cameraRotationX) * cameraDistance;
    camera.lookAt(cameraCenter);
    
    // Log camera position when it changes significantly
    const deltaX = Math.abs(camera.position.x - oldPosition.x);
    const deltaY = Math.abs(camera.position.y - oldPosition.y);
    const deltaZ = Math.abs(camera.position.z - oldPosition.z);
    
    if (deltaX > 0.01 || deltaY > 0.01 || deltaZ > 0.01) {
        console.log("Camera position:", 
            `x: ${camera.position.x.toFixed(2)}, ` +
            `y: ${camera.position.y.toFixed(2)}, ` +
            `z: ${camera.position.z.toFixed(2)}`);
    }
}

function updateCameraZoom() {
    camera.left = window.innerWidth / -zoomFactor;
    camera.right = window.innerWidth / zoomFactor;
    camera.top = window.innerHeight / zoomFactor;
    camera.bottom = window.innerHeight / -zoomFactor;
    camera.updateProjectionMatrix();
    
    // Play click sound for zoom (scaled by current gravity)
    playClickSound(gravityStrength);
    
    console.log("Camera zoom changed, zoom factor:", zoomFactor.toFixed(1));
}

// Set initial camera position to specified coordinates
camera.position.set(-17, 5.0, -5);
camera.lookAt(0, -3, 0);

// Log initial camera position
console.log("=== INITIAL CAMERA POSITION ===");
console.log("Camera position:", 
    `x: ${camera.position.x.toFixed(2)}, ` +
    `y: ${camera.position.y.toFixed(2)}, ` +
    `z: ${camera.position.z.toFixed(2)}`);
console.log("===============================");

// Lighting setup for black and white theme
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6); // Bright ambient light
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 0.4);
directionalLight.position.set(20, 20, 10);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.width = 2048;
directionalLight.shadow.mapSize.height = 2048;
directionalLight.shadow.camera.near = 0.5;
directionalLight.shadow.camera.far = 100;
directionalLight.shadow.camera.left = -20;
directionalLight.shadow.camera.right = 20;
directionalLight.shadow.camera.top = 60;
directionalLight.shadow.camera.bottom = -60;
scene.add(directionalLight);

// Add axes helper for debugging (Red=X, Green=Y, Blue=Z)
const axesHelper = new THREE.AxesHelper(5);
scene.add(axesHelper);

// Create draggable gravity ball
const ballGeometry = new THREE.SphereGeometry(0.8, 16, 16);
const ballMaterial = new THREE.MeshLambertMaterial({ 
    color: 0xffffff,
    transparent: true,
    opacity: 0.8
});
const gravityBall = new THREE.Mesh(ballGeometry, ballMaterial);
gravityBall.position.set(0, 7.5, 0); // Start higher above the cubes
gravityBall.castShadow = true;
scene.add(gravityBall);

// Ball wireframe for visibility
const ballWireframeGeometry = new THREE.EdgesGeometry(ballGeometry);
const ballWireframeMaterial = new THREE.LineBasicMaterial({ color: 0x000000 });
const ballWireframe = new THREE.LineSegments(ballWireframeGeometry, ballWireframeMaterial);
ballWireframe.position.copy(gravityBall.position);
scene.add(ballWireframe);

// Log initial ball position
console.log("=== INITIAL BALL POSITION ===");
console.log("Ball position:", 
    `x: ${gravityBall.position.x.toFixed(2)}, ` +
    `y: ${gravityBall.position.y.toFixed(2)}, ` +
    `z: ${gravityBall.position.z.toFixed(2)}`);
console.log("==============================");

// Cube geometry and materials
const cubeGeometry = new THREE.BoxGeometry(1, 1, 1);
const cubeMaterial = new THREE.MeshLambertMaterial({ 
    color: 0x000000,
    transparent: true,
    opacity: 0.8
});
const wireframeMaterial = new THREE.LineBasicMaterial({ 
    color: 0xffffff,
    transparent: true,
    opacity: 1.0
});

// Create plane of cubes
const cubeSize = 1;
const spacing = 1.1;
const gridWidth = 10; // Width (X direction) - half the original
const gridLength = 40; // Length (Z direction) - twice as long

const cubes = [];

for (let x = 0; x < gridWidth; x++) {
    for (let z = 0; z < gridLength; z++) {
        // Create cube with black transparent fill
        const cube = new THREE.Mesh(cubeGeometry, cubeMaterial);
        
        // Create wireframe outline (edges only, no cross-sectional lines)
        const edgesGeometry = new THREE.EdgesGeometry(cubeGeometry);
        const wireframe = new THREE.LineSegments(edgesGeometry, wireframeMaterial);
        
        // Position both cubes in grid
        const posX = (x - gridWidth / 2) * spacing;
        const posZ = (z - gridLength / 2) * spacing;
        
        cube.position.x = posX;
        cube.position.y = cubeSize / 2; // Half cube height above ground
        cube.position.z = posZ;
        
        wireframe.position.x = posX;
        wireframe.position.y = cubeSize / 2;
        wireframe.position.z = posZ;
        
        // Enable shadows
        cube.castShadow = true;
        cube.receiveShadow = true;
        wireframe.castShadow = false; // Don't cast shadows for wireframe
        
        scene.add(cube);
        scene.add(wireframe);
        cubes.push({ solid: cube, wireframe: wireframe });
    }
}

// Ground plane for shadows (adjusted for rectangular layout + extended ball range)
const groundGeometry = new THREE.PlaneGeometry(30, 100);
const groundMaterial = new THREE.MeshLambertMaterial({ color: 0x000000 });
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.position.y = 0;
ground.receiveShadow = true;
scene.add(ground);

// Animation variables
let time = 0;

// Hand tracking variables
let handTrackingEnabled = false;
let lastHandX = null;
let gravityStrength = 0.0; // Smooth value from 0 (open) to 1 (closed)
let ballVelocityZ = 0.0; // Ball momentum along Z-axis
let targetBallZ = 0.0; // Target Z position from hand tracking

// Audio context for click sounds
let audioContext;
let lastBallZ = 0.0;

// Mouse interaction variables
const mouse = new THREE.Vector2();
const raycaster = new THREE.Raycaster();
let isDragging = false;
let dragPlane = new THREE.Plane();
let dragPoint = new THREE.Vector3();
let dragOffset = new THREE.Vector3();

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    
    time += 0.01;
    
            // Rougher, less smooth wave motion with noise and quantization + gravity ball effect
        cubes.forEach((cubeGroup, index) => {
            const x = cubeGroup.solid.position.x;
            const z = cubeGroup.solid.position.z;
            
                    // Create rougher wave motion with SHORTER WAVELENGTHS (higher frequency)
        const wave1 = Math.sin(time * 0.8 + x * 0.4 + z * 0.3) * 0.25;
        const wave2 = Math.sin(time * 1.3 + x * 0.5 - z * 0.45) * 0.15;
        
        // Add stepped/quantized motion for chunkiness - SHORTER WAVELENGTHS
        const steppedWave = Math.floor(Math.sin(time * 0.5 + x * 0.25) * 8) / 8 * 0.18;
        
        // Add some noise/randomness based on position - SHORTER WAVELENGTHS
        const noise = (Math.sin(x * 4.2 + z * 5.1 + time * 0.3) * 
                      Math.cos(x * 3.8 - z * 4.7 + time * 0.7)) * 0.12;
        
        // Sharp triangular wave for more abrupt changes - SHORTER WAVELENGTHS
        const triangleWave = (2 / Math.PI) * Math.asin(Math.sin(time * 1.1 + x * 0.3 + z * 0.2)) * 0.15;
            
            // Calculate gravitational pull from the ball
            const ballDistance = Math.sqrt(
                Math.pow(x - gravityBall.position.x, 2) + 
                Math.pow(z - gravityBall.position.z, 2)
            );
            
            // Inverse square law with falloff (stronger when closer) - STRONGER but SMALLER RADIUS
            const maxDistance = 8; // Decreased effective distance for more focused effect
            const baseForce = ballDistance < maxDistance ? (1 - (ballDistance / maxDistance)) * 6.5 : 0; // Increased force
            const gravitationalForce = isDragging ? baseForce : baseForce * gravityStrength; // Smooth transition based on hand state
            
            const floatOffset = wave1 + wave2 + steppedWave + noise + triangleWave + gravitationalForce;
            const baseY = cubeSize / 2;
            
            cubeGroup.solid.position.y = baseY + floatOffset;
            cubeGroup.wireframe.position.y = baseY + floatOffset;
        });
    
        // Update ball wireframe position
        ballWireframe.position.copy(gravityBall.position);
    
    // Handle ball physics with momentum and bouncing
    updateBallPhysics();
    
    // Handle camera controls
    handleCameraControls();
    
    // Update technical display
    updateTechnicalDisplay();
    
    // Render the scene
    renderer.render(scene, camera);
}

function updateBallPhysics() {
    if (!isDragging) { // Only apply physics when not manually dragging
        const oldPosition = {x: gravityBall.position.x, y: gravityBall.position.y, z: gravityBall.position.z};
        
        if (lastHandX !== null) {
            // Hand is detected - move toward target position
            const forceToTarget = (targetBallZ - gravityBall.position.z) * 0.15;
            ballVelocityZ += forceToTarget;
            ballVelocityZ *= 0.85; // Air resistance
        } else {
            // No hand detected - decelerate and bounce at edges
            ballVelocityZ *= 0.92; // Deceleration
            
            // Bounce at edges (extended boundaries)
            const leftBoundary = -35;
            const rightBoundary = 35;
            
            if (gravityBall.position.z < leftBoundary) {
                gravityBall.position.z = leftBoundary;
                ballVelocityZ = Math.abs(ballVelocityZ) * 0.6; // Bounce back with damping
                console.log("Ball bounced at left boundary, new velocity:", ballVelocityZ.toFixed(3));
            }
            if (gravityBall.position.z > rightBoundary) {
                gravityBall.position.z = rightBoundary;
                ballVelocityZ = -Math.abs(ballVelocityZ) * 0.6; // Bounce back with damping
                console.log("Ball bounced at right boundary, new velocity:", ballVelocityZ.toFixed(3));
            }
        }
        
        // Apply velocity to position
        gravityBall.position.z += ballVelocityZ;
        
        // Keep ball at reasonable height and centered on X
        gravityBall.position.y = Math.max(gravityBall.position.y, 7.5);
        gravityBall.position.x = 0;
        
        // Play click sound when ball moves significantly (scaled by gravity)
        const deltaZ = Math.abs(gravityBall.position.z - lastBallZ);
        if (deltaZ > 0.3 && Math.abs(ballVelocityZ) > 0.1) {
            playClickSound(gravityStrength);
            lastBallZ = gravityBall.position.z;
        }
        
        // Log ball position when it changes significantly
        const deltaX = Math.abs(gravityBall.position.x - oldPosition.x);
        const deltaY = Math.abs(gravityBall.position.y - oldPosition.y);
        const deltaZLog = Math.abs(gravityBall.position.z - oldPosition.z);
        
        if (deltaZLog > 0.05) { // Only log significant Z movement since that's the main axis
            console.log("Ball position:", 
                `x: ${gravityBall.position.x.toFixed(2)}, ` +
                `y: ${gravityBall.position.y.toFixed(2)}, ` +
                `z: ${gravityBall.position.z.toFixed(2)}, ` +
                `velocity: ${ballVelocityZ.toFixed(3)}`);
        }
    }
}

// Keyboard controls for camera
const keys = {
    left: false,
    right: false,
    up: false,
    down: false,
    zoomIn: false,
    zoomOut: false
};

function onKeyDown(event) {
    switch(event.code) {
        case 'ArrowLeft':
            if (!event.shiftKey) keys.left = true;
            break;
        case 'ArrowRight':
            if (!event.shiftKey) keys.right = true;
            break;
        case 'ArrowUp':
            if (event.shiftKey) {
                keys.zoomIn = true;
            } else {
                keys.up = true;
            }
            break;
        case 'ArrowDown':
            if (!event.shiftKey) keys.down = true;
            break;
        case 'Minus':
            if (event.shiftKey) {
                keys.zoomOut = true;
            }
            break;
        case 'KeyZ':
            keys.zoomIn = true;
            break;
        case 'KeyX':
            keys.zoomOut = true;
            break;
    }
}

function onKeyUp(event) {
    switch(event.code) {
        case 'ArrowLeft':
            keys.left = false;
            break;
        case 'ArrowRight':
            keys.right = false;
            break;
        case 'ArrowUp':
            keys.up = false;
            keys.zoomIn = false; // Reset zoom in case shift was released
            break;
        case 'ArrowDown':
            keys.down = false;
            break;
        case 'Minus':
            keys.zoomOut = false;
            break;
        case 'KeyZ':
            keys.zoomIn = false;
            break;
        case 'KeyX':
            keys.zoomOut = false;
            break;
    }
}

function handleCameraControls() {
    const rotationSpeed = 0.02;
    const zoomSpeed = 2; // Increased for more noticeable zoom effect
    
    if (keys.left) cameraRotationY -= rotationSpeed;
    if (keys.right) cameraRotationY += rotationSpeed;
    if (keys.up) cameraRotationX = Math.max(-Math.PI/2 + 0.1, cameraRotationX - rotationSpeed);
    if (keys.down) cameraRotationX = Math.min(Math.PI/2 - 0.1, cameraRotationX + rotationSpeed);
    
    if (keys.zoomIn) {
        const oldZoom = zoomFactor;
        zoomFactor = Math.max(20, zoomFactor - zoomSpeed); // Higher zoomFactor = more zoomed in
        if (oldZoom !== zoomFactor) {
            console.log("Zooming in, zoom factor:", zoomFactor);
            updateCameraZoom();
        }
    }
    if (keys.zoomOut) {
        const oldZoom = zoomFactor;
        zoomFactor = Math.min(100, zoomFactor + zoomSpeed); // Lower zoomFactor = more zoomed out
        if (oldZoom !== zoomFactor) {
            console.log("Zooming out, zoom factor:", zoomFactor);
            updateCameraZoom();
        }
    }
    
    updateCameraPosition();
}

// Mouse event handlers for dragging the ball (simplified)
function onMouseMove(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    
    if (isDragging) {
        const oldPosition = {x: gravityBall.position.x, y: gravityBall.position.y, z: gravityBall.position.z};
        
        // Project mouse position onto drag plane
        raycaster.setFromCamera(mouse, camera);
        raycaster.ray.intersectPlane(dragPlane, dragPoint);
        
        // Update ball position
        gravityBall.position.copy(dragPoint.sub(dragOffset));
        // Keep ball above ground
        gravityBall.position.y = Math.max(gravityBall.position.y, 7.5);
        
        // Log ball position when manually dragging
        const deltaX = Math.abs(gravityBall.position.x - oldPosition.x);
        const deltaY = Math.abs(gravityBall.position.y - oldPosition.y);
        const deltaZ = Math.abs(gravityBall.position.z - oldPosition.z);
        
        if (deltaX > 0.1 || deltaY > 0.1 || deltaZ > 0.1) {
            console.log("Ball dragged to:", 
                `x: ${gravityBall.position.x.toFixed(2)}, ` +
                `y: ${gravityBall.position.y.toFixed(2)}, ` +
                `z: ${gravityBall.position.z.toFixed(2)}`);
        }
    }
}

function onMouseDown(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObject(gravityBall);
    
    if (intersects.length > 0) {
        isDragging = true;
        ballVelocityZ = 0; // Reset momentum when manually dragging
        
        // Set up drag plane perpendicular to camera direction
        dragPlane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(dragPlane.normal), gravityBall.position);
        
        // Calculate offset from ball center to intersection point
        dragOffset.subVectors(intersects[0].point, gravityBall.position);
        
        // Change ball appearance when dragging
        ballMaterial.opacity = 1.0;
        ballWireframeMaterial.color.setHex(0xffffff);
    }
}

function onMouseUp() {
    isDragging = false;
    
    // Simple white-to-red color transition (mouse released)
    const minOpacity = 0.6;
    const maxOpacity = 1.0;
    ballMaterial.opacity = minOpacity + (maxOpacity - minOpacity) * gravityStrength;
    
    const redComponent = 255;
    const greenComponent = Math.floor(255 * (1 - gravityStrength));
    const blueComponent = Math.floor(255 * (1 - gravityStrength));
    const color = (redComponent << 16) | (greenComponent << 8) | blueComponent;
    ballWireframeMaterial.color.setHex(color);
}

// Add event listeners
window.addEventListener('keydown', onKeyDown);
window.addEventListener('keyup', onKeyUp);
window.addEventListener('mousemove', onMouseMove);
window.addEventListener('mousedown', onMouseDown);
window.addEventListener('mouseup', onMouseUp);

// Handle window resize
window.addEventListener('resize', () => {
    camera.left = window.innerWidth / -zoomFactor;
    camera.right = window.innerWidth / zoomFactor;
    camera.top = window.innerHeight / zoomFactor;
    camera.bottom = window.innerHeight / -zoomFactor;
    camera.updateProjectionMatrix();
    
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// MediaPipe Hand Tracking Setup
function initializeHandTracking() {
    const videoElement = document.getElementById('webcam');
    
    // Initialize MediaPipe Hands
    const hands = new Hands({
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
    
    // Setup camera
    const camera = new Camera(videoElement, {
        onFrame: async () => {
            await hands.send({image: videoElement});
        },
        width: 640,
        height: 480
    });
    
    camera.start().then(() => {
        handTrackingEnabled = true;
        console.log('Hand tracking initialized successfully');
    }).catch(err => {
        console.log('Hand tracking failed to initialize:', err);
    });
}

function getPalmCloseness(landmarks) {
    // Calculate how "closed" the palm is as a smooth value from 0 to 1
    // Hand landmark indices: https://developers.google.com/mediapipe/solutions/vision/hand_landmarker
    
    let totalCloseness = 0;
    
    // Thumb: Compare tip (4) with IP joint (3) - more sensitive
    const thumbCloseness = Math.max(0, Math.min(1, (landmarks[4].y - landmarks[3].y) * 15));
    totalCloseness += thumbCloseness;
    
    // Index finger: Compare tip (8) with PIP joint (6) - more sensitive
    const indexCloseness = Math.max(0, Math.min(1, (landmarks[8].y - landmarks[6].y) * 12));
    totalCloseness += indexCloseness;
    
    // Middle finger: Compare tip (12) with PIP joint (10) - more sensitive
    const middleCloseness = Math.max(0, Math.min(1, (landmarks[12].y - landmarks[10].y) * 12));
    totalCloseness += middleCloseness;
    
    // Ring finger: Compare tip (16) with PIP joint (14) - more sensitive
    const ringCloseness = Math.max(0, Math.min(1, (landmarks[16].y - landmarks[14].y) * 12));
    totalCloseness += ringCloseness;
    
    // Pinky finger: Compare tip (20) with PIP joint (18) - more sensitive
    const pinkyCloseness = Math.max(0, Math.min(1, (landmarks[20].y - landmarks[18].y) * 12));
    totalCloseness += pinkyCloseness;
    
    // Average closeness of all fingers (0 = fully open, 1 = fully closed)
    const rawCloseness = totalCloseness / 5;
    
    // Apply curve to make it easier to reach full gravity
    return Math.pow(rawCloseness, 0.7); // Makes values closer to 1 easier to achieve
}

function onHandResults(results) {
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const landmarks = results.multiHandLandmarks[0];
        
        // Get smooth palm closeness (0 = open, 1 = closed)
        const targetCloseness = getPalmCloseness(landmarks);
        
        // Smooth transition to target closeness
        const transitionSpeed = 0.15;
        gravityStrength += (targetCloseness - gravityStrength) * transitionSpeed;
        gravityStrength = Math.max(0, Math.min(1, gravityStrength)); // Clamp to 0-1
        
        // Debug: Log gravity strength when it gets high
        if (gravityStrength > 0.8) {
            console.log("High gravity strength:", gravityStrength.toFixed(2));
        }
        
        // Simple white-to-red color transition
        const minOpacity = 0.6;
        const maxOpacity = 1.0;
        ballMaterial.opacity = minOpacity + (maxOpacity - minOpacity) * gravityStrength;
        
        // Simple color: White (255,255,255) → Red (255,0,0)
        const redComponent = 255;
        const greenComponent = Math.floor(255 * (1 - gravityStrength));
        const blueComponent = Math.floor(255 * (1 - gravityStrength));
        const color = (redComponent << 16) | (greenComponent << 8) | blueComponent;
        ballWireframeMaterial.color.setHex(color);
        
        // Get the center of the palm (landmark 9 is middle finger MCP)
        const palmCenter = landmarks[9];
        
        if (palmCenter && !isDragging) { // Don't interfere with manual dragging
            // Map hand X position (0-1) to ball Z position - EXTENDED RANGE
            // Hand X: 0 = left side of camera, 1 = right side of camera
            // Ball Z: -30 to +30 (extended beyond cube grid)
            const handX = 1 - palmCenter.x; // Flip because camera is mirrored
            targetBallZ = (handX - 0.5) * 60; // Map 0-1 to -30 to +30 (extended range)
            
            lastHandX = handX;
        }
    } else {
        // No hand detected - smooth transition to gravity off
        const transitionSpeed = 0.1;
        gravityStrength += (0 - gravityStrength) * transitionSpeed;
        lastHandX = null;
        
        // Simple white-to-red color transition (no hand detected)
        const minOpacity = 0.6;
        const maxOpacity = 1.0;
        ballMaterial.opacity = minOpacity + (maxOpacity - minOpacity) * gravityStrength;
        
        const redComponent = 255;
        const greenComponent = Math.floor(255 * (1 - gravityStrength));
        const blueComponent = Math.floor(255 * (1 - gravityStrength));
        const color = (redComponent << 16) | (greenComponent << 8) | blueComponent;
        ballWireframeMaterial.color.setHex(color);
    }
}

// Initialize hand tracking when page loads
window.addEventListener('load', () => {
    // Small delay to ensure MediaPipe libraries are loaded
    setTimeout(initializeHandTracking, 1000);
});

// Audio functions for click sounds
function initializeAudio() {
    try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
        console.log('Web Audio API is not supported in this browser');
    }
}

function playClickSound(gravityLevel = 1.0) {
    if (!audioContext) return;
    
    // Silent below gravity threshold of 0.4
    const gravityThreshold = 0.4;
    if (gravityLevel < gravityThreshold) return;
    
    const now = audioContext.currentTime;
    const duration = 0.15; // 150ms total duration
    
    // Scale volume based on gravity strength above threshold
    const normalizedGravity = (gravityLevel - gravityThreshold) / (1.0 - gravityThreshold);
    const volumeScale = 0.3 + (normalizedGravity * 0.7); // 0.3 to 1.0 range
    
    // === SOFT THUD/SHUFFLE SOUND (low-mid emphasis) ===
    const mainOsc = audioContext.createOscillator();
    const mainGain = audioContext.createGain();
    const softFilter = audioContext.createBiquadFilter();
    
    mainOsc.connect(softFilter);
    softFilter.connect(mainGain);
    
    // Very low, muffled frequency for soft thud (200-400Hz)
    const thudFreq = 200 + Math.random() * 200; // 200-400Hz
    mainOsc.frequency.setValueAtTime(thudFreq, now);
    mainOsc.frequency.exponentialRampToValueAtTime(thudFreq * 0.7, now + 0.08);
    mainOsc.type = 'sine'; // Pure, soft tone
    
    // Heavy low-pass for muffled quality
    softFilter.type = 'lowpass';
    softFilter.frequency.setValueAtTime(600, now);
    softFilter.Q.setValueAtTime(0.3, now); // Very gentle, no resonance
    
    // Gradual attack for soft impact, longer decay
    mainGain.gain.setValueAtTime(0, now);
    mainGain.gain.linearRampToValueAtTime(0.03, now + 0.025); // 25ms gradual attack
    mainGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15); // 150ms decay
    
    // === SOFT RUMBLE LAYER (deep body) ===
    const bodyOsc = audioContext.createOscillator();
    const bodyGain = audioContext.createGain();
    const rumbleFilter = audioContext.createBiquadFilter();
    
    bodyOsc.connect(rumbleFilter);
    rumbleFilter.connect(bodyGain);
    
    // Deep rumble frequency (80-150Hz)
    const rumbleFreq = 80 + Math.random() * 70; // 80-150Hz
    bodyOsc.frequency.setValueAtTime(rumbleFreq, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(rumbleFreq * 0.8, now + 0.1);
    bodyOsc.type = 'sine'; // Pure, smooth rumble
    
    // Gentle low-pass for soft rumble
    rumbleFilter.type = 'lowpass';
    rumbleFilter.frequency.setValueAtTime(200, now);
    rumbleFilter.Q.setValueAtTime(0.2, now); // Very soft
    
    // Slow attack for natural rumble
    bodyGain.gain.setValueAtTime(0, now);
    bodyGain.gain.linearRampToValueAtTime(0.04, now + 0.035); // 35ms slow attack
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18); // 180ms long decay
    
    // === SHUFFLE LAYER (fabric-like texture) ===
    const tapOsc = audioContext.createOscillator();
    const tapGain = audioContext.createGain();
    const shuffleFilter = audioContext.createBiquadFilter();
    
    tapOsc.connect(shuffleFilter);
    shuffleFilter.connect(tapGain);
    
    // === MASTER MIX AND HIGH FREQUENCY ROLL-OFF ===
    const masterMix = audioContext.createGain();
    const hfRolloff = audioContext.createBiquadFilter();
    
    // Connect all sources to master mix
    mainGain.connect(masterMix);
    bodyGain.connect(masterMix);
    tapGain.connect(masterMix);
    
    // Master mix through high-frequency rolloff to output
    masterMix.connect(hfRolloff);
    hfRolloff.connect(audioContext.destination);
    
    // Much quieter master mix level for subtle sound
    masterMix.gain.setValueAtTime(0.4 * volumeScale, now);
    
    // Aggressive low-pass for very muffled quality
    hfRolloff.type = 'lowpass';
    hfRolloff.frequency.setValueAtTime(800, now);
    hfRolloff.Q.setValueAtTime(0.3, now); // Very gentle roll-off
    
    // Mid-frequency for subtle texture (150-250Hz)
    const shuffleFreq = 150 + Math.random() * 100; // 150-250Hz
    tapOsc.frequency.setValueAtTime(shuffleFreq, now);
    tapOsc.frequency.exponentialRampToValueAtTime(shuffleFreq * 0.9, now + 0.12);
    tapOsc.type = 'triangle'; // Soft, organic texture
    
    // Heavy filtering for fabric-like quality
    shuffleFilter.type = 'lowpass';
    shuffleFilter.frequency.setValueAtTime(300, now);
    shuffleFilter.Q.setValueAtTime(0.1, now); // Very soft
    
    // Very gradual, subtle shuffle
    tapGain.gain.setValueAtTime(0, now);
    tapGain.gain.linearRampToValueAtTime(0.02, now + 0.04); // 40ms very slow attack
    tapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2); // 200ms long decay
    
    // Start all oscillators
    mainOsc.start(now);
    bodyOsc.start(now);
    tapOsc.start(now);
    
    // Stop all oscillators
    mainOsc.stop(now + duration);
    bodyOsc.stop(now + duration);
    tapOsc.stop(now + duration);
}

// Update technical display
function updateTechnicalDisplay() {
    document.getElementById('gravity-value').textContent = gravityStrength.toFixed(3);
    document.getElementById('pos-x').textContent = gravityBall.position.x.toFixed(2);
    document.getElementById('pos-y').textContent = gravityBall.position.y.toFixed(2);
    document.getElementById('pos-z').textContent = gravityBall.position.z.toFixed(2);
    document.getElementById('velocity').textContent = Math.abs(ballVelocityZ).toFixed(3);
    document.getElementById('cam-zoom').textContent = zoomFactor.toFixed(1);
}

// Initialize audio and start animation
window.addEventListener('load', () => {
    // Initialize audio context on first user interaction
    document.addEventListener('click', () => {
        if (!audioContext) initializeAudio();
    }, { once: true });
    
    document.addEventListener('keydown', () => {
        if (!audioContext) initializeAudio();
    }, { once: true });
});

// Start animation
animate();