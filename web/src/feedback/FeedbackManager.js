/**
 * Handles Audio and Vibration feedback for Web
 */
export class FeedbackManager {
    constructor() {
        this.audioCtx = null;
        this.isHapticsEnabled = 'vibrate' in navigator;
    }

    _initAudio() {
        if (!this.audioCtx) {
            this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
    }

    playDropSound(color) {
        this._initAudio();
        // Simple synth for experimental feedback
        // Map hex color to frequency
        const freq = parseInt(color.replace('#', ''), 16) % 1000 + 200;
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();

        osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);
        gain.gain.setValueAtTime(0.1, this.audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.5);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.start();
        osc.stop(this.audioCtx.currentTime + 0.5);
    }

    vibrate(pattern = 50) {
        if (this.isHapticsEnabled) {
            try {
                navigator.vibrate(pattern);
            } catch (e) {
                // Ignore vibration errors (likely due to user activation policy)
            }
        }
    }

    onPickup() {
        this.vibrate(30);
    }

    onSuccess() {
        this.vibrate([50, 30, 50]);
    }

    onError() {
        this.vibrate([100, 50, 100]);
    }

    onVictory() {
        this.vibrate([200, 100, 200, 100, 500]);
    }
}

export const instance = new FeedbackManager();
