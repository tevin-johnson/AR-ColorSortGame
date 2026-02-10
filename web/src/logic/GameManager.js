import { MoveValidator } from './MoveValidator.js';

export class GameManager {
    constructor() {
        this.gameState = 'MENU';
        this.currentLevel = 1;
        this.moveCount = 0;
        this.startTime = 0;
        this.elapsedTime = 0;
        this.containers = [];
        this.history = [];

        // Settings
        this.isARMode = false;

        // Callbacks for UI updates
        this.onStateChange = null;
        this.onLevelStart = null;
        this.onMoveMade = null;
        this.onVictory = null;
    }

    setGameState(newState) {
        this.gameState = newState;
        if (this.onStateChange) this.onStateChange(newState);
        console.log(`Game State changed to: ${newState}`);
    }

    startLevel(levelNumber) {
        this.currentLevel = levelNumber;
        this.moveCount = 0;
        this.startTime = Date.now();
        this.elapsedTime = 0;
        this.history = [];

        if (this.onLevelStart) this.onLevelStart(this.currentLevel);
        this.setGameState('PLAYING');
    }

    executeMove(source, target, draggedBall = null) {
        // If we don't have a pre-popped ball, valdiate- [x] Implement gesture interaction for 3D buttons
        // [x] Final performance optimization and UI polish
        // [/] Dynamic Level Generator (Solvable, 1 empty container)
        // [ ] Pointing Gesture detection (Index Tip)
        // [ ] Implement Point-to-HUD interaction (Undo, Restart, Hint, Next)
        // [ ] Remove 3D Spatial UI buttons
        const validation = draggedBall
            ? MoveValidator.validateDrop(draggedBall, target)
            : MoveValidator.validateMove(source, target);

        if (validation === 'valid') {
            const ball = draggedBall || source.popBall();
            target.pushBall(ball);

            this.moveCount++;
            const moveInfo = { source, target, ball };
            this.history.push(moveInfo);

            if (this.onMoveMade) this.onMoveMade(this.moveCount, moveInfo);

            // Check win condition
            if (MoveValidator.checkWinCondition(this.containers)) {
                this.victory();
            }

            return true;
        }

        return false;
    }

    getHint() {
        // Simple AIA: Find the first legal move
        for (let i = 0; i < this.containers.length; i++) {
            const source = this.containers[i];
            if (source.balls.length === 0) continue;

            for (let j = 0; j < this.containers.length; j++) {
                if (i === j) continue;
                const target = this.containers[j];

                if (MoveValidator.validateMove(source, target) === 'valid') {
                    return { source, target };
                }
            }
        }
        return null;
    }

    resetLevel() {
        if (this.onLevelStart) this.onLevelStart(this.currentLevel);
    }

    undo() {
        if (this.history.length === 0) return false;

        const lastMove = this.history.pop();
        const ball = lastMove.target.popBall();
        lastMove.source.pushBall(ball);

        this.moveCount++; // Or decrease? Usually puzzles count undo as a move or just backtrack
        if (this.onMoveMade) this.onMoveMade(this.moveCount);

        return true;
    }

    victory() {
        this.elapsedTime = Math.floor((Date.now() - this.startTime) / 1000);
        this.setGameState('VICTORY');
        if (this.onVictory) this.onVictory(this.moveCount, this.elapsedTime);
    }
}

export const instance = new GameManager();
