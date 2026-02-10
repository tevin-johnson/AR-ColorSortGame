/**
 * HandTracker uses MediaPipe Hands (JS)
 */
export class HandTracker {
    constructor() {
        this.video = null;
        this.canvas = null;
        this.ctx = null;

        this.hands = null;
        this.isInitialized = false;
        this.isActive = false;
        this.results = null;

        this.fps = 0;
        this.lastTime = performance.now();
        this.pointHistory = [];
        this.maxHistory = 15;

        // Start initialization immediately
        this._loadMediaPipe();
    }

    async _loadMediaPipe() {
        if (typeof window.Hands === 'undefined') {
            await new Promise(r => setTimeout(r, 500));
            return this._loadMediaPipe();
        }

        try {
            this.hands = new window.Hands({
                locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
            });

            this.hands.setOptions({
                maxNumHands: 1,
                modelComplexity: 1,
                minDetectionConfidence: 0.6,
                minTrackingConfidence: 0.5
            });

            this.hands.onResults((results) => {
                this.results = results;
                this.draw();
            });

            this.isInitialized = true;
            console.log("HandTracker: MediaPipe Ready");
        } catch (e) {
            console.error("HandTracker: MediaPipe Load Error", e);
        }
    }

    async start() {
        // Late bind elements
        this.video = document.getElementById('webcam');
        this.canvas = document.getElementById('hand-overlay');

        if (!this.video || !this.canvas) {
            throw new Error("HandTracker: Required DOM elements missing");
        }

        this.ctx = this.canvas.getContext('2d');
        this.resize();
        window.addEventListener('resize', () => this.resize());

        if (this.isActive) return;

        console.log("HandTracker: Starting camera...");
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' }
            });
            this.video.srcObject = stream;

            await new Promise((resolve) => {
                this.video.onloadedmetadata = () => {
                    this.video.play();
                    resolve();
                };
            });

            this.isActive = true;
            this._runLoop();
            console.log("HandTracker: Active");
        } catch (e) {
            console.error("HandTracker: Camera Error", e);
            throw e;
        }
    }

    resize() {
        if (this.canvas) {
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
        }
    }

    async _runLoop() {
        if (!this.isActive) return;

        if (this.isInitialized && this.hands && !this.video.paused) {
            try {
                await this.hands.send({ image: this.video });
            } catch (e) {
                console.warn("HandTracker: Send Error", e);
            }
        }

        requestAnimationFrame(() => this._runLoop());
    }

    draw() {
        if (!this.ctx || !this.canvas || !this.results) return;

        const now = performance.now();
        this.fps = Math.round(1000 / (now - this.lastTime));
        this.lastTime = now;

        this.ctx.save();
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Match webcam mirroring
        this.ctx.translate(this.canvas.width, 0);
        this.ctx.scale(-1, 1);

        if (this.results.multiHandLandmarks?.length > 0) {
            const landmarks = this.results.multiHandLandmarks[0];

            // Draw Skeleton
            if (window.drawConnectors) {
                window.drawConnectors(this.ctx, landmarks, window.HAND_CONNECTIONS, {
                    color: '#00FF00', lineWidth: 4
                });
            }
            if (window.drawLandmarks) {
                window.drawLandmarks(this.ctx, landmarks, {
                    color: '#FFFFFF', radius: 3
                });
            }

            // Trails
            const tip = landmarks[8];
            this.pointHistory.push({ x: tip.x, y: tip.y });
            if (this.pointHistory.length > this.maxHistory) this.pointHistory.shift();

            this.pointHistory.forEach((p, i) => {
                const alpha = i / this.pointHistory.length;
                this.ctx.beginPath();
                this.ctx.arc(p.x * this.canvas.width, p.y * this.canvas.height, 5 * alpha, 0, Math.PI * 2);
                this.ctx.fillStyle = `rgba(0, 255, 0, ${alpha})`;
                this.ctx.fill();
            });
        }

        this.ctx.restore();

        // UI Info
        this.ctx.fillStyle = '#00FF00';
        this.ctx.font = 'bold 20px monospace';
        this.ctx.fillText(`FPS: ${this.fps}`, 30, 50);
        this.ctx.fillText(`GESTURE: ${window.currentGesture || 'None'}`, 30, 80);
        this.ctx.fillText(`PINCH: ${window.pinchDistance ? window.pinchDistance.toFixed(3) : '0'}`, 30, 110);
        if (window.pointingDebug && window.pointingDebug.indexRatio !== undefined) {
            this.ctx.fillText(`IDX RATIO: ${window.pointingDebug.indexRatio.toFixed(3)}`, 30, 140);
        }
    }

    getLandmarks() {
        if (!this.results?.multiHandLandmarks?.length) return null;
        return this.results.multiHandLandmarks[0];
    }
}

export const instance = new HandTracker();
