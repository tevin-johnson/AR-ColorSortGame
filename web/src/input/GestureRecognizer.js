import { instance as HandTracker } from './HandTracker.js';

export class GestureRecognizer {
    constructor() {
        // Pointing Detection
        this.isPointing = false;
        this.pointThreshold = 0.15; // Vertical distance between index tip and next finger tip

        // Callbacks
        this.onPinchStart = null;
        this.onPinchHold = null;
        this.onPinchRelease = null;

        this.onPointStart = null;
        this.onPointHold = null;
        this.onPointRelease = null;
    }

    update() {
        const landmarks = HandTracker.getLandmarks();
        if (!landmarks || landmarks.length < 21) {
            if (this.isPinching) this._release();
            if (this.isPointing) this._releasePoint();
            window.currentGesture = 'None';
            return;
        }

        const thumbTip = landmarks[4];
        const indexTip = landmarks[8];
        const middleTip = landmarks[12];
        const ringTip = landmarks[16];
        const pinkyTip = landmarks[20];

        // 1. HAND SIZE NORMALIZATION
        const getDist2D = (p1, p2) => Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
        const getDist3D = (p1, p2) => Math.sqrt(
            Math.pow(p1.x - p2.x, 2) +
            Math.pow(p1.y - p2.y, 2) +
            Math.pow((p1.z || 0) - (p2.z || 0), 2)
        );

        // Palm size as reference for normalization
        const palmSize = getDist2D(landmarks[0], landmarks[5]);
        if (palmSize < 0.05) return;

        const pinchRatio = getDist2D(thumbTip, indexTip) / palmSize;
        const indexRatio = getDist3D(indexTip, landmarks[5]) / palmSize;
        const middleRatio = getDist3D(middleTip, landmarks[9]) / palmSize;

        // Tighter thresholds to prevent "stuck in grab"
        const pinchStart = 0.28;
        const pinchKeep = 0.35; // Reduced from 0.5
        const pointThresh = 0.8;
        const foldThresh = 0.6;

        window.pinchDistance = pinchRatio;
        window.pointingDebug = { indexRatio, pinchRatio };

        const interactionPoint = {
            x: 1 - indexTip.x,
            y: indexTip.y
        };

        // 2. GESTURE DECISION LOGIC
        // Priority 1: POINTING (Index extended, others folded)
        const activePinchThresh = this.isPinching ? pinchKeep : pinchStart;
        const pointing = indexRatio > pointThresh && middleRatio < foldThresh && pinchRatio > 0.6;

        if (pointing) {
            window.currentGesture = 'Point';
            if (this.isPinching) this._release();
            if (!this.isPointing) {
                this.isPointing = true;
                if (this.onPointStart) this.onPointStart(interactionPoint);
            } else {
                if (this.onPointHold) this.onPointHold(interactionPoint);
            }
            return;
        } else if (this.isPointing) {
            this._releasePoint();
        }

        // Priority 2: GRABBING
        if (pinchRatio < activePinchThresh) {
            window.currentGesture = 'Grab';
            const midPoint = { x: 1 - ((thumbTip.x + indexTip.x) / 2), y: (thumbTip.y + indexTip.y) / 2 };
            if (!this.isPinching) this._start(midPoint);
            else this._hold(midPoint);
        } else if (this.isPinching) {
            this._release();
            window.currentGesture = 'Move';
        } else {
            window.currentGesture = 'Move';
        }
    }

    _start(point) {
        this.isPinching = true;
        if (this.onPinchStart) this.onPinchStart(point);
    }

    _hold(point) {
        if (this.onPinchHold) this.onPinchHold(point);
    }

    _release() {
        this.isPinching = false;
        if (this.onPinchRelease) this.onPinchRelease();
    }

    _releasePoint() {
        this.isPointing = false;
        if (this.onPointRelease) this.onPointRelease();
    }
}

export const instance = new GestureRecognizer();
