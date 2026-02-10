import * as THREE from 'three';
import { ARButton } from 'three/addons/webxr/ARButton.js';
import { instance as GameManager } from './logic/GameManager.js';
import { instance as LevelLoader } from './logic/LevelLoader.js';
import { instance as HandTracker } from './input/HandTracker.js';
import { instance as GestureRecognizer } from './input/GestureRecognizer.js';
import { InteractionManager } from './InteractionManager.js';
import { PlacementManager } from './ar/PlacementManager.js';
import { Container } from './logic/Container.js';
import { Ball } from './logic/Ball.js';
import { instance as Feedback } from './feedback/FeedbackManager.js';
import { ParticleManager } from './feedback/ParticleManager.js';
// LevelGenerator removed as we are using predefined levels

class App {
    constructor() {
        this.container = document.getElementById('container');
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0f172a);

        // Load predefined levels
        LevelLoader.load();

        this.camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 100);
        this.camera.position.set(0, 0.5, 1.5);
        this.camera.lookAt(0, 0, 0);

        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.xr.enabled = true;
        this.container.appendChild(this.renderer.domElement);

        this.scene.add(new THREE.AmbientLight(0xffffff, 0.8));
        const sunlight = new THREE.DirectionalLight(0xffffff, 1.2);
        sunlight.position.set(5, 10, 5);
        this.scene.add(sunlight);

        this.interaction = new InteractionManager(this.scene, this.camera);
        this.placement = new PlacementManager(this.renderer, this.scene);
        this.particles = new ParticleManager(this.scene);
        this._tmpPos = new THREE.Vector3();

        this.reticle = document.getElementById('reticle');

        this.gameGroup = new THREE.Group();
        this.scene.add(this.gameGroup);
        this.balls = [];
        this.isHandMode = false;

        this._initEvents();
        this._setupAR();
        this._initGameCallbacks();

        this.renderer.setAnimationLoop(this.render.bind(this));

        // Start Activation immediately to omit landing pages
        setTimeout(() => this.handleEnterAR(), 100);

        // Preload levels
        LevelLoader.load();

        console.log("App: Ready");
    }

    _initEvents() {
        window.addEventListener('resize', this.onWindowResize.bind(this), false);

        document.getElementById('start-ar-btn').addEventListener('click', () => this.handleEnterAR());
        document.getElementById('place-btn').addEventListener('click', () => this.placeGame());

        // HUD Buttons
        document.getElementById('undo-btn').addEventListener('click', () => GameManager.undo());
        document.getElementById('restart-btn').addEventListener('click', () => GameManager.resetLevel());
        document.getElementById('hint-btn').addEventListener('click', () => this.showHint());

        // Victory Screen
        document.getElementById('next-level-btn').addEventListener('click', () => {
            console.log("App: Loading next level", GameManager.currentLevel + 1);
            GameManager.startLevel(GameManager.currentLevel + 1);
        });

        // Gesture mapping
        GestureRecognizer.onPinchStart = (pt) => this.interaction.onPinchStart(pt);
        GestureRecognizer.onPinchHold = (pt) => this.interaction.onPinchHold(pt);
        GestureRecognizer.onPinchRelease = () => this.interaction.onPinchRelease();

        GestureRecognizer.onPointStart = (pt) => this._onPoint(pt, true);
        GestureRecognizer.onPointHold = (pt) => this._onPoint(pt, false);
        GestureRecognizer.onPointRelease = () => { if (this.reticle) this.reticle.style.display = 'none'; };

        // Mouse Fallback
        this.renderer.domElement.addEventListener('mousedown', (e) => this._onInput(e.clientX, e.clientY, 'start'));
        this.renderer.domElement.addEventListener('mousemove', (e) => this._onInput(e.clientX, e.clientY, 'hold'));
        this.renderer.domElement.addEventListener('mouseup', () => this._onInput(0, 0, 'release'));
    }

    _onInput(x, y, type) {
        if (!this.renderer.xr.isPresenting && !this.isHandMode) {
            const pt = { x: x / window.innerWidth, y: y / window.innerHeight };
            if (type === 'start') this.interaction.onPinchStart(pt);
            else if (type === 'hold') this.interaction.onPinchHold(pt);
            else this.interaction.onPinchRelease();
        }
    }

    _onPoint(pt, isStart) {
        if (!this.reticle) {
            this.reticle = document.createElement('div');
            this.reticle.id = 'reticle';
            document.body.appendChild(this.reticle);
        }

        this.reticle.style.display = 'block';
        this.reticle.style.left = `${pt.x * 100}%`;
        this.reticle.style.top = `${pt.y * 100}%`;

        // Interaction Logic: Click the element under the reticle if it's a HUD button
        const x = pt.x * window.innerWidth;
        const y = pt.y * window.innerHeight;

        // Remove hover from all buttons first
        document.querySelectorAll('.btn').forEach(btn => btn.classList.remove('hover'));

        const element = document.elementFromPoint(x, y);
        if (element && (element.classList.contains('btn') || element.closest('.btn'))) {
            const btn = element.classList.contains('btn') ? element : element.closest('.btn');
            btn.classList.add('hover');

            if (isStart) {
                console.log("App: Point-Clicking", btn.id);
                btn.click();
                Feedback.onPickup();
            }
        }
    }

    async handleEnterAR() {
        if (this.isHandMode && HandTracker.isActive) return;
        console.log("App: Activation sequence...");

        // PC Flow
        const startBtn = document.getElementById('start-ar-btn');
        if (startBtn) {
            startBtn.innerText = "INITIALIZING...";
            startBtn.disabled = true;
        }

        try {
            await HandTracker.start();
            this.isHandMode = true;

            // Show webcam PiP on PC
            const webcam = document.getElementById('webcam');
            if (webcam) {
                webcam.removeAttribute('hidden');
                webcam.style.display = 'block';
            }

            // OMIT instructions, go straight to placement/game
            this.placeGame();

        } catch (e) {
            console.error(e);
            if (startBtn) {
                startBtn.innerText = "ENTER AR";
                startBtn.disabled = false;
            }
        }
    }

    showScreen(screenId) {
        console.log("App: Showing screen", screenId);
        document.querySelectorAll('.screen').forEach(s => {
            s.classList.remove('active');
            s.style.display = 'none';
        });
        const target = document.getElementById(screenId);
        if (target) {
            target.classList.add('active');
            target.style.display = 'flex';
        }
    }

    _initGameCallbacks() {
        GameManager.onVictory = (moves, time) => {
            this.showScreen('victory-screen');
            document.getElementById('final-moves').innerText = moves;
            document.getElementById('final-time').innerText = `${Math.floor(time / 60)}:${(time % 60).toString().padStart(2, '0')}`;
            Feedback.onVictory();
        };
        GameManager.onLevelStart = (levelNum) => {
            this.createLevel(levelNum);
        };
        GameManager.onMoveMade = (count, lastMove) => {
            document.getElementById('moves-display').innerText = count;
            if (lastMove && lastMove.target) {
                lastMove.target.group.getWorldPosition(this._tmpPos);
                this.particles.createExplosion(this._tmpPos, lastMove.ball.color);
            }
        };
    }

    _setupAR() {
        if (navigator.xr) {
            const arButton = ARButton.createButton(this.renderer, {
                requiredFeatures: ['hit-test'],
                optionalFeatures: ['dom-overlay'],
                domOverlay: { root: document.getElementById('ui-overlay') }
            });
            document.body.appendChild(arButton);

            navigator.xr.isSessionSupported('immersive-ar').then(s => {
                if (!s) arButton.style.display = 'none';
            });

            this.renderer.xr.addEventListener('sessionstart', () => {
                this.scene.background = null;
                // Go straight to placement even in native AR if possible
                this.placeGame();
            });
            this.renderer.xr.addEventListener('sessionend', () => {
                this.scene.background = new THREE.Color(0x0f172a);
                this.showScreen('main-menu');
            });
        }
    }

    placeGame() {
        if (this.renderer.xr.isPresenting) {
            const pose = this.placement.getPlacementPose();
            if (pose) {
                this.gameGroup.position.copy(pose.position);
                this.gameGroup.rotation.copy(pose.rotation);
            }
        } else {
            this.gameGroup.position.set(0, -0.2, 0);
        }

        GameManager.startLevel(1);
        this.showScreen('game-hud');
    }

    createLevel(levelNum) {
        console.log("App: Creating level", levelNum);
        this.gameGroup.clear();
        this.balls = [];

        // PREDEFINED LEVELS
        let levelData;
        try {
            levelData = LevelLoader.getLevel(levelNum);
            console.log("App: Loaded level data", levelData);
        } catch (e) {
            console.error("App: Level loading failed", e);
            // Fallback to minimal data to avoid total crash
            levelData = { level: levelNum, containers: [] };
        }

        if (!levelData || !levelData.containers) {
            console.error("App: Level data invalid!");
            return;
        }

        const containers = [];

        levelData.containers.forEach((cData, i) => {
            const container = new Container(i, cData.capacity);
            // Tightened spacing from 0.4 to 0.25 for better framing
            container.group.position.set((i - (levelData.containers.length - 1) / 2) * 0.25, 0.3, 0);
            this.gameGroup.add(container.group);
            containers.push(container);

            cData.balls.forEach((color, j) => {
                const ball = new Ball(`${i}_${j}`, color);
                this.gameGroup.add(ball.mesh);
                container.pushBall(ball);
                // Immediate placement to ensure they are "evenly placed" from start
                ball.mesh.position.copy(ball.targetPosition);
                this.balls.push(ball);
            });
        });

        GameManager.containers = containers;

        document.getElementById('level-display').innerText = levelNum;
        this.showScreen('game-hud');
    }

    showHint() {
        const hint = GameManager.getHint();
        if (hint) {
            hint.source.setHighlight(0x3b82f6, true);
            hint.target.setHighlight(0xffff00, true);
            setTimeout(() => {
                hint.source.setHighlight(0, false);
                hint.target.setHighlight(0, false);
            }, 2000);
        }
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    render(timestamp, frame) {
        if (this.renderer.xr.isPresenting) {
            this.placement.update(timestamp, frame);
        }

        // Ensure UI overlay doesn't block hand interaction if needed
        // (Usually handled in CSS, but let's be safe)
        const ui = document.getElementById('ui-overlay');
        if (ui && this.isHandMode) {
            ui.style.pointerEvents = 'none';
        }
        // But buttons must be clickable
        document.querySelectorAll('.btn').forEach(b => b.style.pointerEvents = 'auto');

        GestureRecognizer.update();
        this.balls.forEach(ball => ball.update(0.016));
        this.particles.update(0.016);
        this.renderer.render(this.scene, this.camera);
    }
}

new App();
