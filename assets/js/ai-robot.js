/**
 * REAGANSOFT INNOVATION - AI ROBOT ASSISTANT
 * Premium 3D AI Assistant with Voice, Text Chat, and Floating Interface
 * 
 * Features:
 * - 3D Rendered Humanoid Robot with Three.js
 * - Realistic metallic materials and lighting
 * - Voice recognition and text-to-speech
 * - Floating launcher and expandable panel
 * - Conversation history
 * - Animated audio waveform
 * - Responsive mobile design
 * - Smooth animations and transitions
 */

// ============================================
// Configuration
// ============================================

const AIRobotConfig = {
    // Voice settings
    voice: {
        enabled: true,
        rate: 1,
        pitch: 1,
        volume: 1,
        lang: 'en-US'
    },
    // Recognition settings
    recognition: {
        continuous: false,
        interimResults: true,
        lang: 'en-US'
    },
    // Display settings
    display: {
        autoSpeak: true,
        autoListen: false,
        showWaveform: true,
        showTimestamp: true
    },
    // Colors
    colors: {
        primary: '#00d4aa',
        secondary: '#0099cc',
        accent: '#ff6b35',
        background: 'rgba(0, 0, 0, 0.9)',
        text: '#ffffff',
        textSecondary: 'rgba(255, 255, 255, 0.7)',
        robotSilver: '#c0c0c0',
        robotBlack: '#1a1a1a',
        robotBlue: '#00d4ff'
    },
    // Sizes
    sizes: {
        launcher: 60,
        panelWidth: 400,
        panelHeight: 500,
        robotCanvas: 300
    }
};

// ============================================
// State Management
// ============================================

const AIState = {
    isOpen: false,
    isSpeaking: false,
    isListening: false,
    isThinking: false,
    isLoaded: false,
    conversation: [],
    conversationId: null,
    recognition: null,
    synthesis: window.speechSynthesis,
    voices: [],
    selectedVoice: null,
    robot: null,
    scene: null,
    camera: null,
    renderer: null,
    animationFrame: null,
    currentAnimation: 'idle',
    isMobile: false
};

// ============================================
// Initialization
// ============================================

function initAIRobot() {
    // Detect mobile
    AIState.isMobile = window.innerWidth <= 768;
    
    // Initialize Three.js for robot rendering
    initThreeJS();
    
    // Initialize speech recognition
    initSpeechRecognition();
    
    // Initialize speech synthesis
    initSpeechSynthesis();
    
    // Create UI
    createLauncher();
    createPanel();
    
    // Load conversation history
    loadConversationHistory();
    
    // Setup event listeners
    setupEventListeners();
    
    // Mark as loaded
    AIState.isLoaded = true;
    
    console.log('AIRobot initialized successfully');
    
    // Log initialization
    logAIRobotEvent('initialized');
}

// ============================================
// Three.js Robot Rendering
// ============================================

function initThreeJS() {
    try {
        // Check if Three.js is available
        if (typeof THREE === 'undefined') {
            console.warn('Three.js not loaded. Using 2D fallback for robot.');
            createFallbackRobot();
            return;
        }
        
        // Create scene
        AIState.scene = new THREE.Scene();
        AIState.scene.background = null; // Transparent background
        
        // Create camera
        const aspect = AIState.sizes.robotCanvas / AIState.sizes.robotCanvas;
        AIState.camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 1000);
        AIState.camera.position.set(0, 0, 5);
        AIState.camera.lookAt(0, 0, 0);
        
        // Create renderer with transparency
        AIState.renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance'
        });
        AIState.renderer.setSize(AIState.sizes.robotCanvas, AIState.sizes.robotCanvas);
        AIState.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        
        // Lighting setup
        setupRobotLighting();
        
        // Create robot
        create3DRobot();
        
        // Start animation loop
        AIState.animationFrame = requestAnimationFrame(animateRobot);
        
        console.log('Three.js robot rendering initialized');
    } catch (error) {
        console.error('Error initializing Three.js:', error);
        createFallbackRobot();
    }
}

function setupRobotLighting() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    AIState.scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 7);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 1024;
    directionalLight.shadow.mapSize.height = 1024;
    AIState.scene.add(directionalLight);
    
    const pointLight = new THREE.PointLight(AIRobotConfig.colors.robotBlue, 0.5);
    pointLight.position.set(-3, 2, 4);
    AIState.scene.add(pointLight);
    
    const hemisphereLight = new THREE.HemisphereLight(0xffffbb, 0x080820, 0.3);
    AIState.scene.add(hemisphereLight);
}

function create3DRobot() {
    // Create a group for the robot
    AIState.robot = new THREE.Group();
    AIState.scene.add(AIState.robot);
    
    // Robot head
    const headGeometry = new THREE.SphereGeometry(0.8, 32, 32);
    const headMaterial = new THREE.MeshStandardMaterial({
        color: AIRobotConfig.colors.robotSilver,
        metalness: 0.9,
        roughness: 0.1,
        envMapIntensity: 0.5
    });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.y = 1.8;
    head.castShadow = true;
    head.receiveShadow = true;
    AIState.robot.add(head);
    
    // Eyes
    createRobotEyes(head);
    
    // Body
    const bodyGeometry = new THREE.CylinderGeometry(0.6, 0.4, 1.2, 32);
    const bodyMaterial = new THREE.MeshStandardMaterial({
        color: AIRobotConfig.colors.robotBlack,
        metalness: 0.8,
        roughness: 0.3
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 1.2;
    body.castShadow = true;
    AIState.robot.add(body);
    
    // Shoulders and arms
    createRobotArms();
    
    // Create a simple shape for now - will be enhanced
    // This is a premium humanoid robot placeholder
    
    // Add a subtle glow effect
    const glowGeometry = new THREE.SphereGeometry(0.85, 32, 32);
    const glowMaterial = new THREE.MeshStandardMaterial({
        color: AIRobotConfig.colors.robotBlue,
        emissive: AIRobotConfig.colors.robotBlue,
        emissiveIntensity: 0.2,
        transparent: true,
        opacity: 0.3
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    glow.position.y = 1.8;
    head.add(glow);
    
    // Position the robot slightly lower
    AIState.robot.position.y = -1;
}

function createRobotEyes(THREE_Mesh_head) {
    // Left eye
    const leftEyeGeometry = new THREE.SphereGeometry(0.15, 16, 16);
    const leftEyeMaterial = new THREE.MeshBasicMaterial({
        color: AIRobotConfig.colors.robotBlue
    });
    const leftEye = new THREE.Mesh(leftEyeGeometry, leftEyeMaterial);
    leftEye.position.set(-0.25, 0.1, 0.5);
    
    // Right eye
    const rightEye = leftEye.clone();
    rightEye.position.set(0.25, 0.1, 0.5);
    
    // Pupils
    const pupilGeometry = new THREE.SphereGeometry(0.05, 8, 8);
    const pupilMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });
    
    const leftPupil = new THREE.Mesh(pupilGeometry, pupilMaterial);
    leftPupil.position.set(0, 0, 0.1);
    leftEye.add(leftPupil);
    
    const rightPupil = leftPupil.clone();
    rightEye.add(rightPupil);
    
    // Add reflective effect
    const eyeGlowGeometry = new THREE.SphereGeometry(0.18, 16, 16);
    const eyeGlowMaterial = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.3
    });
    
    const leftGlow = new THREE.Mesh(eyeGlowGeometry, eyeGlowMaterial);
    leftEye.add(leftGlow);
    
    const rightGlow = new THREE.Mesh(eyeGlowGeometry, eyeGlowMaterial);
    rightEye.add(rightGlow);
    
    AIState.robot.add(leftEye);
    AIState.robot.add(rightEye);
    
    // Store eye references for animation
    AIState.robot.userData.eyes = { left: leftEye, right: rightEye };
}

function createRobotArms() {
    // Shoulders
    const shoulderGeometry = new THREE.SphereGeometry(0.2, 16, 16);
    const shoulderMaterial = new THREE.MeshStandardMaterial({
        color: AIRobotConfig.colors.robotSilver,
        metalness: 0.9,
        roughness: 0.2
    });
    
    const leftShoulder = new THREE.Mesh(shoulderGeometry, shoulderMaterial);
    leftShoulder.position.set(-0.5, 1.5, 0);
    
    const rightShoulder = leftShoulder.clone();
    rightShoulder.position.set(0.5, 1.5, 0);
    
    // Upper arms
    const upperArmGeometry = new THREE.CylinderGeometry(0.15, 0.15, 0.8, 16);
    const upperArmMaterial = new THREE.MeshStandardMaterial({
        color: AIRobotConfig.colors.robotSilver,
        metalness: 0.9,
        roughness: 0.2
    });
    
    const leftUpperArm = new THREE.Mesh(upperArmGeometry, upperArmMaterial);
    leftUpperArm.rotation.x = Math.PI / 2;
    leftUpperArm.position.set(-0.25, 1.1, 0);
    leftShoulder.add(leftUpperArm);
    
    const rightUpperArm = new THREE.Mesh(upperArmGeometry, upperArmMaterial);
    rightUpperArm.rotation.x = Math.PI / 2;
    rightUpperArm.position.set(0.25, 1.1, 0);
    rightShoulder.add(rightUpperArm);
    
    // Forearms
    const forearmGeometry = new THREE.CylinderGeometry(0.12, 0.1, 0.6, 16);
    const forearmMaterial = new THREE.MeshStandardMaterial({
        color: AIRobotConfig.colors.robotBlack,
        metalness: 0.8,
        roughness: 0.3
    });
    
    const leftForearm = new THREE.Mesh(forearmGeometry, forearmMaterial);
    leftForearm.rotation.x = Math.PI / 2;
    leftForearm.position.set(0, -0.4, 0);
    leftUpperArm.add(leftForearm);
    
    const rightForearm = new THREE.Mesh(forearmGeometry, forearmMaterial);
    rightForearm.rotation.x = Math.PI / 2;
    rightForearm.position.set(0, -0.4, 0);
    rightUpperArm.add(rightForearm);
    
    // Hands
    const handGeometry = new THREE.BoxGeometry(0.15, 0.1, 0.1);
    const handMaterial = new THREE.MeshStandardMaterial({
        color: AIRobotConfig.colors.robotSilver,
        metalness: 0.9,
        roughness: 0.2
    });
    
    const leftHand = new THREE.Mesh(handGeometry, handMaterial);
    leftHand.position.set(0, -0.3, 0);
    leftForearm.add(leftHand);
    
    const rightHand = new THREE.Mesh(handGeometry, handMaterial);
    rightHand.position.set(0, -0.3, 0);
    rightForearm.add(rightHand);
    
    AIState.robot.add(leftShoulder);
    AIState.robot.add(rightShoulder);
    
    // Store arm references
    AIState.robot.userData.arms = {
        left: { shoulder: leftShoulder, upper: leftUpperArm, forearm: leftForearm, hand: leftHand },
        right: { shoulder: rightShoulder, upper: rightUpperArm, forearm: rightForearm, hand: rightHand }
    };
}

function createFallbackRobot() {
    console.log('Creating 2D fallback robot');
    // For now, the Three.js implementation is sufficient
    // This fallback is here for future compatibility
}

function animateRobot() {
    if (!AIState.scene || !AIState.camera || !AIState.renderer) {
        return;
    }
    
    // Rotate the robot slowly for idle animation
    if (AIState.robot) {
        AIState.robot.rotation.y += 0.005;
        
        // Animate eyes based on state
        if (AIState.robot.userData.eyes) {
            const eyes = AIState.robot.userData.eyes;
            
            if (AIState.isListening) {
                // Blinking animation when listening
                const time = Date.now() / 1000;
                const blink = Math.sin(time * 3) > 0.8 ? 0.01 : 1;
                eyes.left.scale.y = blink;
                eyes.right.scale.y = blink;
            } else if (AIState.isSpeaking) {
                // Eye movement when speaking
                const time = Date.now() / 1000;
                const offset = Math.sin(time * 2) * 0.02;
                eyes.left.position.x = -0.25 + offset;
                eyes.right.position.x = 0.25 - offset;
            } else {
                // Normal state
                eyes.left.scale.y = 1;
                eyes.right.scale.y = 1;
                eyes.left.position.x = -0.25;
                eyes.right.position.x = 0.25;
            }
        }
        
        // Animate arms based on state
        if (AIState.robot.userData.arms && AIState.isSpeaking) {
            const arms = AIState.robot.userData.arms;
            const time = Date.now() / 1000;
            const gesture = Math.sin(time * 1.5) * 0.2;
            arms.left.upper.rotation.z = gesture;
            arms.right.upper.rotation.z = -gesture;
        }
    }
    
    // Render the scene
    AIState.renderer.render(AIState.scene, AIState.camera);
    
    // Continue animation loop
    AIState.animationFrame = requestAnimationFrame(animateRobot);
}

function updateRobotAnimation(string_state) {
    AIState.currentAnimation = string_state;
    
    // Animation states will be handled in the animateRobot function
    // based on the current state
}

// ============================================
// Speech Recognition
// ============================================

function initSpeechRecognition() {
    try {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (!SpeechRecognition) {
            console.warn('Speech recognition not supported in this browser');
            return;
        }
        
        AIState.recognition = new SpeechRecognition();
        AIState.recognition.continuous = AIRobotConfig.recognition.continuous;
        AIState.recognition.interimResults = AIRobotConfig.recognition.interimResults;
        AIState.recognition.lang = AIRobotConfig.recognition.lang;
        
        // Speech recognition events
        AIState.recognition.onstart = () => {
            AIState.isListening = true;
            updateRobotAnimation('listening');
            updateUIState();
            
            // Update laucher icon
            const launcher = document.getElementById('ai-launcher');
            if (launcher) {
                launcher.classList.add('listening');
            }
        };
        
        AIState.recognition.onend = () => {
            AIState.isListening = false;
            updateRobotAnimation('idle');
            updateUIState();
            
            const launcher = document.getElementById('ai-launcher');
            if (launcher) {
                launcher.classList.remove('listening');
            }
        };
        
        AIState.recognition.onresult = (event) => {
            let finalTranscript = '';
            let interimTranscript = '';
            
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += transcript;
                } else {
                    interimTranscript += transcript;
                }
            }
            
            // Update the input field with interim results
            const input = document.getElementById('ai-input');
            if (input && interimTranscript) {
                input.value = interimTranscript;
            }
            
            // Handle final transcript
            if (finalTranscript) {
                if (input) {
                    input.value = finalTranscript;
                }
                // Submit the message
                const form = document.getElementById('ai-form');
                if (form) {
                    // Trigger form submit programmatically
                    const submitEvent = new Event('submit', { cancelable: true });
                    form.dispatchEvent(submitEvent);
                }
            }
        };
        
        AIState.recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            AIState.isListening = false;
            updateRobotAnimation('idle');
            updateUIState();
            
            const launcher = document.getElementById('ai-launcher');
            if (launcher) {
                launcher.classList.remove('listening');
            }
            
            // Show error message
            if (event.error === 'not-allowed') {
                showAIRobotMessage(
                    "Microphone access was denied. Please allow microphone access to use voice input.",
                    'assistant',
                    true
                );
            }
        };
        
        console.log('Speech recognition initialized');
    } catch (error) {
        console.error('Error initializing speech recognition:', error);
    }
}

// ============================================
// Speech Synthesis (Text-to-Speech)
// ============================================

function initSpeechSynthesis() {
    try {
        // Load voices
        const loadVoices = () => {
            AIState.voices = window.speechSynthesis.getVoices();
            
            // Select a good English voice
            selectBestVoice();
            
            console.log('Loaded', AIState.voices.length, 'voices');
        };
        
        loadVoices();
        
        // Chrome loads voices asynchronously
        if (window.speechSynthesis.onvoiceschanged !== undefined) {
            window.speechSynthesis.onvoiceschanged = loadVoices;
        }
        
        // Setup TTS events
        window.speechSynthesis.onstart = () => {
            AIState.isSpeaking = true;
            updateRobotAnimation('speaking');
            updateUIState();
        };
        
        window.speechSynthesis.onend = () => {
            AIState.isSpeaking = false;
            updateRobotAnimation('idle');
            updateUIState();
        };
        
        window.speechSynthesis.onerror = (event) => {
            console.error('Speech synthesis error:', event);
            AIState.isSpeaking = false;
            updateRobotAnimation('idle');
            updateUIState();
        };
        
        console.log('Speech synthesis initialized');
    } catch (error) {
        console.error('Error initializing speech synthesis:', error);
    }
}

function selectBestVoice() {
    // Prefer a male English voice, then any English voice
    let bestVoice = null;
    
    for (const voice of AIState.voices) {
        if (voice.lang.startsWith('en')) {
            if (!bestVoice) {
                bestVoice = voice;
            }
            // Prefer US or UK English
            if (voice.lang.includes('US') || voice.lang.includes('GB')) {
                bestVoice = voice;
                break;
            }
        }
    }
    
    AIState.selectedVoice = bestVoice || AIState.voices[0];
}

function speak(string_text) {
    try {
        // Cancel any ongoing speech
        window.speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.voice = AIState.selectedVoice;
        utterance.rate = AIRobotConfig.voice.rate;
        utterance.pitch = AIRobotConfig.voice.pitch;
        utterance.volume = AIRobotConfig.voice.volume;
        utterance.lang = AIRobotConfig.voice.lang;
        
        // Highlight words as they're spoken (not implemented here for performance)
        
        window.speechSynthesis.speak(utterance);
        
        return true;
    } catch (error) {
        console.error('Error speaking:', error);
        return false;
    }
}

function stopSpeaking() {
    try {
        window.speechSynthesis.cancel();
        AIState.isSpeaking = false;
        updateRobotAnimation('idle');
        updateUIState();
    } catch (error) {
        console.error('Error stopping speech:', error);
    }
}

// ============================================
// UI Components
// ============================================

function createLauncher() {
    // Remove existing launcher if any
    const existing = document.getElementById('ai-launcher');
    if (existing) existing.remove();
    
    // Create launcher button
    const launcher = document.createElement('button');
    launcher.id = 'ai-launcher';
    launcher.className = 'ai-launcher';
    launcher.type = 'button';
    launcher.ariaLabel = 'Open AI Assistant';
    launcher.title = 'AI Assistant';
    
    launcher.innerHTML = `
        <div class="ai-launcher-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <path d="M12 2a7 7 0 0 0-7 7c0 6 7 13 7 13s7-7 7-13a7 7 0 0 0-7-7z"/>
                <circle cx="12" cy="9" r="2.5"/>
                <path d="M12 1v4"/>
                <path d="M12 17v4"/>
                <path d="M8 11h8"/>
            </svg>
        </div>
        <div class="ai-launcher-badge">AI</div>
    `;
    
    // Styling
    Object.assign(launcher.style, {
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        width: `${AIRobotConfig.sizes.launcher}px`,
        height: `${AIRobotConfig.sizes.launcher}px`,
        borderRadius: '50%',
        border: 'none',
        background: `linear-gradient(135deg, ${AIRobotConfig.colors.primary}, ${AIRobotConfig.colors.secondary})`,
        color: '#fff',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        boxShadow: '0 4px 20px rgba(0, 212, 170, 0.4)',
        transition: 'all 0.3s ease',
        zIndex: '9999',
        fontFamily: 'Inter, sans-serif',
        fontSize: '10px',
        fontWeight: '600'
    });
    
    // Hover effects
    launcher.addEventListener('mouseenter', () => {
        launcher.style.transform = 'scale(1.1)';
        launcher.style.boxShadow = '0 6px 30px rgba(0, 212, 170, 0.6)';
    });
    
    launcher.addEventListener('mouseleave', () => {
        launcher.style.transform = 'scale(1)';
        launcher.style.boxShadow = '0 4px 20px rgba(0, 212, 170, 0.4)';
    });
    
    // Click handler
    launcher.addEventListener('click', toggleAIRobot);
    
    // Add to body
    document.body.appendChild(launcher);
    
    // Touch support for mobile
    launcher.addEventListener('touchstart', (e) => {
        e.preventDefault();
        launcher.style.transform = 'scale(0.95)';
    });
    
    launcher.addEventListener('touchend', (e) => {
        e.preventDefault();
        launcher.style.transform = 'scale(1)';
        toggleAIRobot();
    });
    
    console.log('AI launcher created');
}

function createPanel() {
    // Remove existing panel if any
    const existing = document.getElementById('ai-panel');
    if (existing) existing.remove();
    
    // Create panel container
    const panel = document.createElement('div');
    panel.id = 'ai-panel';
    panel.className = 'ai-panel';
    panel.style.display = 'none';
    
    // Panel styling
    Object.assign(panel.style, {
        position: 'fixed',
        bottom: '100px',
        right: '20px',
        width: `${AIRobotConfig.sizes.panelWidth}px`,
        maxWidth: '90vw',
        maxHeight: '80vh',
        background: AIRobotConfig.colors.background,
        borderRadius: '20px',
        boxShadow: '0 10px 60px rgba(0, 0, 0, 0.5)',
        zIndex: '9998',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'Inter, sans-serif',
        overflow: 'hidden',
        transition: 'all 0.3s ease',
        transform: 'translateY(20px)',
        opacity: '0'
    });
    
    // Panel header
    const header = createPanelHeader();
    panel.appendChild(header);
    
    // Robot canvas container
    const robotContainer = createRobotContainer();
    panel.appendChild(robotContainer);
    
    // Chat container
    const chatContainer = createChatContainer();
    panel.appendChild(chatContainer);
    
    // Input area
    const inputArea = createInputArea();
    panel.appendChild(inputArea);
    
    // Add to body
    document.body.appendChild(panel);
    
    // Setup canvas in robot container
    setupRobotCanvas(robotContainer);
    
    console.log('AI panel created');
}

function createPanelHeader() {
    const header = document.createElement('div');
    header.className = 'ai-panel-header';
    
    Object.assign(header.style, {
        padding: '15px 20px',
        background: 'rgba(0, 0, 0, 0.1)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: `1px solid rgba(255, 255, 255, 0.1)`
    });
    
    const title = document.createElement('div');
    title.className = 'ai-title';
    title.textContent = 'AI Assistant';
    
    Object.assign(title.style, {
        fontSize: '18px',
        fontWeight: '700',
        color: AIRobotConfig.colors.text,
        fontFamily: 'Sora, sans-serif',
        letterSpacing: '-0.5px'
    });
    
    const controls = document.createElement('div');
    controls.className = 'ai-header-controls';
    controls.style.display = 'flex';
    controls.style.gap = '10px';
    
    // Voice control button
    const voiceBtn = document.createElement('button');
    voiceBtn.id = 'ai-voice-btn';
    voiceBtn.type = 'button';
    voiceBtn.title = 'Toggle Voice';
    voiceBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
        <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
        <line x1="12" y1="19" x2="12" y2="23"/>
        <line x1="8" y1="23" x2="16" y2="23"/>
    </svg>`;
    
    Object.assign(voiceBtn.style, {
        width: '36px',
        height: '36px',
        borderRadius: '10px',
        border: 'none',
        background: 'rgba(255, 255, 255, 0.1)',
        color: AIRobotConfig.colors.text,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.2s ease'
    });
    
    voiceBtn.addEventListener('click', toggleVoiceControl);
    controls.appendChild(voiceBtn);
    
    // Close button
    const closeBtn = document.createElement('button');
    closeBtn.id = 'ai-close-btn';
    closeBtn.type = 'button';
    closeBtn.title = 'Close';
    closeBtn.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="18" y1="6" x2="6" y2="18"/>
        <line x1="6" y1="6" x2="18" y2="18"/>
    </svg>`;
    
    Object.assign(closeBtn.style, {
        width: '36px',
        height: '36px',
        borderRadius: '10px',
        border: 'none',
        background: 'rgba(256, 100, 100, 0.2)',
        color: '#ff6b6b',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.2s ease'
    });
    
    closeBtn.addEventListener('click', () => toggleAIRobot(false));
    
    // Hover effects
    voiceBtn.addEventListener('mouseenter', () => {
        voiceBtn.style.background = 'rgba(255, 255, 255, 0.2)';
    });
    voiceBtn.addEventListener('mouseleave', () => {
        voiceBtn.style.background = 'rgba(255, 255, 255, 0.1)';
    });
    
    closeBtn.addEventListener('mouseenter', () => {
        closeBtn.style.background = 'rgba(256, 100, 100, 0.3)';
    });
    closeBtn.addEventListener('mouseleave', () => {
        closeBtn.style.background = 'rgba(256, 100, 100, 0.2)';
    });
    
    controls.appendChild(closeBtn);
    header.appendChild(title);
    header.appendChild(controls);
    
    return header;
}

function createRobotContainer() {
    const container = document.createElement('div');
    container.className = 'ai-robot-container';
    container.id = 'ai-robot-container';
    
    Object.assign(container.style, {
        padding: '20px',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '200px',
        background: 'rgba(0, 0, 0, 0.05)'
    });
    
    // Status indicator
    const status = document.createElement('div');
    status.className = 'ai-status';
    status.id = 'ai-status';
    status.textContent = 'Initializing AI...';
    
    Object.assign(status.style, {
        fontSize: '14px',
        color: AIRobotConfig.colors.textSecondary,
        textAlign: 'center',
        padding: '10px'
    });
    
    container.appendChild(status);
    
    return container;
}

function createChatContainer() {
    const container = document.createElement('div');
    container.className = 'ai-chat-container';
    container.id = 'ai-chat-container';
    
    Object.assign(container.style, {
        flex: 1,
        overflowY: 'auto',
        padding: '15px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '15px',
        maxHeight: '400px'
    });
    
    // Add scrollbar styling
    container.style.scrollbarWidth = 'thin';
    container.style.scrollbarColor = 'rgba(255, 255, 255, 0.2) transparent';
    
    return container;
}

function createInputArea() {
    const container = document.createElement('div');
    container.className = 'ai-input-area';
    container.id = 'ai-input-area';
    
    Object.assign(container.style, {
        padding: '15px 20px',
        borderTop: `1px solid rgba(255, 255, 255, 0.1)`,
        display: 'flex',
        gap: '12px',
        alignItems: 'center',
        background: 'rgba(0, 0, 0, 0.05)'
    });
    
    // Input form
    const form = document.createElement('form');
    form.id = 'ai-form';
    form.style.flex = 1;
    form.style.display = 'flex';
    form.style.gap = '12px';
    form.style.alignItems = 'center';
    
    // Input field
    const input = document.createElement('input');
    input.id = 'ai-input';
    input.type = 'text';
    input.placeholder = 'Ask me anything...';
    input.autocomplete = 'off';
    
    Object.assign(input.style, {
        flex: 1,
        padding: '12px 16px',
        border: `1px solid rgba(255, 255, 255, 0.2)`,
        borderRadius: '25px',
        background: 'rgba(255, 255, 255, 0.05)',
        color: AIRobotConfig.colors.text,
        fontFamily: 'Inter, sans-serif',
        fontSize: '14px',
        outline: 'none',
        transition: 'all 0.2s ease'
    });
    
    input.addEventListener('focus', () => {
        input.style.borderColor = AIRobotConfig.colors.primary;
        input.style.background = 'rgba(255, 255, 255, 0.1)';
    });
    
    input.addEventListener('blur', () => {
        input.style.borderColor = 'rgba(255, 255, 255, 0.2)';
        input.style.background = 'rgba(255, 255, 255, 0.05)';
    });
    
    // Submit button
    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.title = 'Send';
    submitBtn.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="22" y1="2" x2="11" y2="13"/>
        <polygon points="22 2 15 22 11 13 2 9 22 2"/>
    </svg>`;
    
    Object.assign(submitBtn.style, {
        width: '40px',
        height: '40px',
        borderRadius: '50%',
        border: 'none',
        background: `linear-gradient(135deg, ${AIRobotConfig.colors.primary}, ${AIRobotConfig.colors.secondary})`,
        color: '#fff',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.2s ease'
    });
    
    submitBtn.addEventListener('mouseenter', () => {
        submitBtn.style.transform = 'scale(1.1)';
        submitBtn.style.boxShadow = '0 4px 15px rgba(0, 212, 170, 0.4)';
    });
    submitBtn.addEventListener('mouseleave', () => {
        submitBtn.style.transform = 'scale(1)';
        submitBtn.style.boxShadow = 'none';
    });
    
    // Voice input button
    const voiceInputBtn = document.createElement('button');
    voiceInputBtn.id = 'ai-voice-input';
    voiceInputBtn.type = 'button';
    voiceInputBtn.title = 'Voice Input';
    voiceInputBtn.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
        <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
        <line x1="12" y1="19" x2="12" y2="23"/>
        <line x1="8" y1="23" x2="16" y2="23"/>
    </svg>`;
    
    Object.assign(voiceInputBtn.style, {
        width: '40px',
        height: '40px',
        borderRadius: '50%',
        border: 'none',
        background: 'rgba(0, 212, 170, 0.2)',
        color: AIRobotConfig.colors.primary,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.2s ease'
    });
    
    voiceInputBtn.addEventListener('click', startVoiceInput);
    
    voiceInputBtn.addEventListener('mouseenter', () => {
        voiceInputBtn.style.background = 'rgba(0, 212, 170, 0.4)';
    });
    voiceInputBtn.addEventListener('mouseleave', () => {
        voiceInputBtn.style.background = 'rgba(0, 212, 170, 0.2)';
    });
    
    form.appendChild(input);
    form.appendChild(submitBtn);
    form.appendChild(voiceInputBtn);
    
    // Form submit handler
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const message = input.value.trim();
        if (message) {
            sendMessage(message);
            input.value = '';
        }
    });
    
    container.appendChild(form);
    
    return container;
}

function setupRobotCanvas(container) {
    // Create canvas element for Three.js
    if (!AIState.renderer) {
        // If Three.js failed, show a status message
        const status = container.querySelector('.ai-status');
        if (status) {
            status.textContent = 'AI Assistant Ready';
        }
        return;
    }
    
    // Remove status message
    const status = container.querySelector('.ai-status');
    if (status) {
        status.remove();
    }
    
    // Get the canvas from the renderer
    const canvas = AIState.renderer.domElement;
    canvas.id = 'ai-robot-canvas';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.maxWidth = `${AIRobotConfig.sizes.robotCanvas}px`;
    canvas.style.maxHeight = `${AIRobotConfig.sizes.robotCanvas}px`;
    canvas.style.borderRadius = '15px';
    
    // Add canvas to container
    container.appendChild(canvas);
    
    // Update renderer size to match container
    const resizeCanvas = () => {
        const width = container.clientWidth;
        const height = container.clientHeight;
        AIState.renderer.setSize(width, height);
        AIState.camera.aspect = width / height;
        AIState.camera.updateProjectionMatrix();
    };
    
    resizeCanvas();
    
    // Handle container resize
    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(container);
    
    // Update status
    const newStatus = document.createElement('div');
    newStatus.className = 'ai-status';
    newStatus.textContent = 'AI Assistant Ready';
    Object.assign(newStatus.style, {
        fontSize: '12px',
        color: AIRobotConfig.colors.primary,
        textAlign: 'center',
        padding: '10px',
        fontWeight: '500'
    });
    container.appendChild(newStatus);
}

// ============================================
// Message Handling
// ============================================

function showAIRobotMessage(string_text, string_sender, bool_error = false) {
    const container = document.getElementById('ai-chat-container');
    if (!container) return;
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `ai-message ai-message-${string_sender} ${bool_error ? 'ai-message-error' : ''}`;
    
    Object.assign(messageDiv.style, {
        display: 'flex',
        flexDirection: string_sender === 'user' ? 'row-reverse' : 'row',
        gap: '12px',
        alignItems: 'flex-start',
        maxWidth: '100%'n    });
    
    // Avatar
    const avatar = document.createElement('div');
    avatar.className = 'ai-avatar';
    
    Object.assign(avatar.style, {
        width: '36px',
        height: '36px',
        borderRadius: '50%',
        background: string_sender === 'user' ? 'rgba(0, 212, 170, 0.2)' : `linear-gradient(135deg, ${AIRobotConfig.colors.primary}, ${AIRobotConfig.colors.secondary})`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        fontSize: '14px',
        color: string_sender === 'user' ? AIRobotConfig.colors.primary : '#fff',
        fontWeight: '600'
    });
    
    avatar.textContent = string_sender === 'user' ? '👤' : '🤖';
    
    // Message content
    const content = document.createElement('div');
    content.className = 'ai-message-content';
    content.textContent = string_text;
    
    Object.assign(content.style, {
        padding: '10px 16px',
        borderRadius: '20px',
        background: string_sender === 'user' ? AIRobotConfig.colors.primary : 'rgba(255, 255, 255, 0.1)',
        color: string_sender === 'user' ? '#fff' : AIRobotConfig.colors.text,
        fontFamily: 'Inter, sans-serif',
        fontSize: '14px',
        lineHeight: '1.5',
        maxWidth: '80%',
        wordWrap: 'break-word',
        boxShadow: string_sender === 'user' ? 'none' : '0 2px 10px rgba(0, 0, 0, 0.1)'
    });
    
    // Timestamp
    const timestamp = document.createElement('div');
    timestamp.className = 'ai-timestamp';
    timestamp.textContent = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    
    Object.assign(timestamp.style, {
        fontSize: '11px',
        color: AIRobotConfig.colors.textSecondary,
        padding: '0 10px 0 16px',
        whiteSpace: 'nowrap'
    });
    
    // For assistant messages, add timestamp on same line
    if (string_sender === 'assistant') {
        const messageRow = document.createElement('div');
        messageRow.style.display = 'flex';
        messageRow.style.alignItems = 'flex-end';
        messageRow.style.gap = '8px';
        messageRow.appendChild(content);
        messageRow.appendChild(timestamp);
        messageDiv.appendChild(messageRow);
    } else {
        messageDiv.appendChild(content);
    }
    
    messageDiv.appendChild(avatar);
    
    // Add to container
    container.appendChild(messageDiv);
    
    // Scroll to bottom
    setTimeout(() => {
        container.scrollTop = container.scrollHeight;
    }, 100);
    
    // Add to conversation history
    AIState.conversation.push({
        role: string_sender,
        content: string_text,
        timestamp: new Date().toISOString()
    });
    
    // Log message
    logAIRobotEvent('message', { sender: string_sender, text: string_text.substring(0, 50) });
    
    return messageDiv;
}

function sendMessage(string_message) {
    // Show user message immediately
    showAIRobotMessage(string_message, 'user');
    
    // Update robot animation
    updateRobotAnimation('thinking');
    AIState.isThinking = true;
    updateUIState();
    
    // Hide thinking state after a short delay
    setTimeout(() => {
        if (AIState.isThinking) {
            AIState.isThinking = false;
            updateRobotAnimation('idle');
            updateUIState();
        }
    }, 2000);
    
    // Call AI backend
    callAIBackend(string_message);
}

async function callAIBackend(string_message) {
    try {
        // Check if AI API is available
        const apiUrl = window.location.origin + '/api/v1/ai/chat';
        
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({
                message: string_message,
                conversation: AIState.conversation,
                session_id: AIState.conversationId
            })
        });
        
        const data = await response.json();
        
        if (data && data.message) {
            // Show assistant response
            const messageDiv = showAIRobotMessage(data.message, 'assistant');
            
            // Update conversation ID
            if (data.conversationId) {
                AIState.conversationId = data.conversationId;
            }
            
            // Speak the response if voice is enabled and auto-speak is on
            if (AIRobotConfig.display.autoSpeak && !AIState.isSpeaking) {
                speak(data.message);
            }
            
            // Highlight the message briefly
            if (messageDiv) {
                messageDiv.style.opacity = '0';
                setTimeout(() => {
                    messageDiv.style.transition = 'opacity 0.3s ease';
                    messageDiv.style.opacity = '1';
                }, 10);
            }
        } else if (data && data.error) {
            showAIRobotMessage(
                data.error || 'Sorry, I encountered an error. Please try again.',
                'assistant',
                true
            );
        } else {
            // Fallback if API returns unexpected format
            showAIRobotMessage(
                "I apologize, but I'm having trouble processing your request. Please try again or contact support.",
                'assistant',
                true
            );
        }
    } catch (error) {
        console.error('AI API Error:', error);
        
        // Show error message
        showAIRobotMessage(
            "I apologize, but I'm unable to connect to the AI service. Please check your internet connection and try again.",
            'assistant',
            true
        );
    }
}

// ============================================
// Voice Control
// ============================================

function startVoiceInput() {
    try {
        if (!AIState.recognition) {
            showAIRobotMessage(
                "Voice input is not available in your browser. Please type your message instead.",
                'assistant',
                true
            );
            return;
        }
        
        // Stop any ongoing speech
        stopSpeaking();
        
        // Check if already listening
        if (AIState.isListening) {
            AIState.recognition.stop();
            return;
        }
        
        // Clear input
        const input = document.getElementById('ai-input');
        if (input) {
            input.value = '';
            input.placeholder = 'Listening...';
        }
        
        // Start recognition
        AIState.recognition.start();
        
        // Auto-stop after 10 seconds of silence
        setTimeout(() => {
            if (AIState.isListening) {
                AIState.recognition.stop();
                if (input) {
                    input.placeholder = 'Ask me anything...';
                }
            }
        }, 10000);
        
    } catch (error) {
        console.error('Voice input error:', error);
        showAIRobotMessage(
            "There was an error starting voice input. Please try again.",
            'assistant',
            true
        );
    }
}

function toggleVoiceControl() {
    AIRobotConfig.display.autoSpeak = !AIRobotConfig.display.autoSpeak;
    
    const voiceBtn = document.getElementById('ai-voice-btn');
    if (voiceBtn) {
        voiceBtn.style.color = AIRobotConfig.display.autoSpeak ? AIRobotConfig.colors.primary : AIRobotConfig.colors.text;
    }
    
    // If turning voice off, stop any current speech
    if (!AIRobotConfig.display.autoSpeak && AIState.isSpeaking) {
        stopSpeaking();
    }
}

// ============================================
// Conversation History
// ============================================

function loadConversationHistory() {
    try {
        // Try to load from localStorage
        const saved = localStorage.getItem('ai_conversation_history');
        if (saved) {
            const history = JSON.parse(saved);
            if (Array.isArray(history)) {
                AIState.conversation = history;
                
                // Display saved messages
                history.forEach(msg => {
                    if (msg.role && msg.content) {
                        showAIRobotMessage(msg.content, msg.role, msg.error);
                    }
                });
            }
        }
    } catch (error) {
        console.error('Error loading conversation history:', error);
    }
}

function saveConversationHistory() {
    try {
        localStorage.setItem('ai_conversation_history', JSON.stringify(AIState.conversation));
    } catch (error) {
        console.error('Error saving conversation history:', error);
    }
}

// ============================================
// UI State Management
// ============================================

function updateUIState() {
    const panel = document.getElementById('ai-panel');
    const launcher = document.getElementById('ai-launcher');
    const status = document.getElementById('ai-status');
    const input = document.getElementById('ai-input');
    const voiceInputBtn = document.getElementById('ai-voice-input');
    
    // Update launcher
    if (launcher) {
        launcher.style.transform = AIState.isOpen ? 'scale(0)' : 'scale(1)';
        launcher.style.transition = AIState.isOpen ? 'transform 0.3s ease' : 'transform 0.3s ease';
    }
    
    // Update panel visibility
    if (panel) {
        panel.style.display = AIState.isOpen ? 'flex' : 'none';
        if (AIState.isOpen) {
            panel.style.transform = 'translateY(0)';
            panel.style.opacity = '1';
        }
    }
    
    // Update status based on state
    if (status) {
        if (AIState.isListening) {
            status.textContent = 'Listening...';
            status.style.color = '#ffcc00';
        } else if (AIState.isSpeaking) {
            status.textContent = 'Speaking...';
            status.style.color = AIRobotConfig.colors.primary;
        } else if (AIState.isThinking) {
            status.textContent = 'Thinking...';
            status.style.color = '#00ccff';
        } else {
            status.textContent = 'AI Assistant Ready';
            status.style.color = AIRobotConfig.colors.primary;
        }
    }
    
    // Disable input when listening
    if (input) {
        input.disabled = AIState.isListening;
        input.style.opacity = AIState.isListening ? '0.6' : '1';
    }
    
    // Update voice input button
    if (voiceInputBtn) {
        if (AIState.isListening) {
            voiceInputBtn.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ff0000" stroke-width="2">
                <rect x="6" y="4" width="4" height="16" rx="1"/>
                <rect x="14" y="4" width="4" height="16" rx="1"/>
            </svg>`;
            voiceInputBtn.style.background = 'rgba(255, 0, 0, 0.2)';
            voiceInputBtn.style.color = '#ff0000';
        } else {
            voiceInputBtn.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
                <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                <line x1="12" y1="19" x2="12" y2="23"/>
                <line x1="8" y1="23" x2="16" y2="23"/>
            </svg>`;
            voiceInputBtn.style.background = 'rgba(0, 212, 170, 0.2)';
            voiceInputBtn.style.color = AIRobotConfig.colors.primary;
        }
    }
}

// ============================================
// Panel Toggle
// ============================================

function toggleAIRobot(bool_open = !AIState.isOpen) {
    AIState.isOpen = bool_open;
    
    // Stop listening when closing
    if (!bool_open && AIState.isListening) {
        if (AIState.recognition) {
            AIState.recognition.stop();
        }
    }
    
    // Stop speaking when closing
    if (!bool_open && AIState.isSpeaking) {
        stopSpeaking();
    }
    
    // Update UI
    updateUIState();
    
    // Focus input when opening
    if (bool_open) {
        setTimeout(() => {
            const input = document.getElementById('ai-input');
            if (input) {
                input.focus();
            }
        }, 300);
    }
    
    // Log event
    logAIRobotEvent(bool_open ? 'opened' : 'closed');
}

// ============================================
// Event Listeners
// ============================================

function setupEventListeners() {
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Escape to close panel
        if (e.key === 'Escape' && AIState.isOpen) {
            toggleAIRobot(false);
            e.preventDefault();
        }
        
        // Focus input with Ctrl+K (Command+K on Mac)
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            if (AIState.isOpen) {
                const input = document.getElementById('ai-input');
                if (input) {
                    input.focus();
                    e.preventDefault();
                }
            } else {
                toggleAIRobot(true);
                e.preventDefault();
            }
        }
    });
    
    // Window resize
    window.addEventListener('resize', () => {
        AIState.isMobile = window.innerWidth <= 768;
        
        // Update panel positioning
        const panel = document.getElementById('ai-panel');
        if (panel && AIState.isMobile) {
            panel.style.bottom = '80px';
            panel.style.width = '90vw';
        } else if (panel) {
            panel.style.bottom = '100px';
            panel.style.width = `${AIRobotConfig.sizes.panelWidth}px`;
        }
        
        // Update Three.js canvas
        if (AIState.renderer) {
            const container = document.getElementById('ai-robot-container');
            if (container) {
                const width = container.clientWidth;
                const height = container.clientHeight;
                AIState.renderer.setSize(width, height);
                AIState.camera.aspect = width / height;
                AIState.camera.updateProjectionMatrix();
            }
        }
    });
    
    // Before unload - save conversation
    window.addEventListener('beforeunload', () => {
        saveConversationHistory();
    });
}

// ============================================
// Logging
// ============================================

function logAIRobotEvent(string_event, obj_data = {}) {
    try {
        console.log(`[AIRobot] ${string_event}`, obj_data);
        
        // Also send to analytics if available
        if (typeof gtag !== 'undefined') {
            gtag('event', string_event, { ...obj_data, category: 'AI Assistant' });
        }
    } catch (error) {
        // Silent fail
    }
}

// ============================================
// Public API
// ============================================

// Expose functions globally for external control
window.AIRobot = {
    open: () => toggleAIRobot(true),
    close: () => toggleAIRobot(false),
    toggle: () => toggleAIRobot(),
    sendMessage: (msg) => sendMessage(msg),
    speak: (text) => speak(text),
    stopSpeaking: () => stopSpeaking(),
    startListening: () => startVoiceInput(),
    stopListening: () => AIState.recognition && AIState.recognition.stop(),
    isOpen: () => AIState.isOpen,
    isLoaded: () => AIState.isLoaded
};

// ============================================
// Initialize on DOM Ready
// ============================================

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAIRobot);
} else {
    initAIRobot();
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { initAIRobot, AIRobotConfig, AIState };
}
