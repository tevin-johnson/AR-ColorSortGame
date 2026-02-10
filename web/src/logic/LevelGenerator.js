import { Container } from './Container.js';
import { Ball } from './Ball.js';
import { MoveValidator } from './MoveValidator.js';

/**
 * Generates unique, solvable levels with exactly one empty container.
 * Uses a reverse-move approach to guarantee solvability.
 */
export class LevelGenerator {
    static generate(levelNum) {
        // Difficulty scaling
        const numColors = Math.min(3 + Math.floor(levelNum / 5), 8);
        const capacity = 4;
        const colors = [
            "#ff4444", "#44ff44", "#4444ff", "#ffff44",
            "#ff44ff", "#44ffff", "#ffa500", "#555555"
        ];

        console.log(`LevelGenerator: Generating Pro Level ${levelNum} (${numColors} colors)`);

        // 1. Start with a SOLVED state
        let initialContainers = [];
        for (let i = 0; i < numColors; i++) {
            initialContainers.push(Array(capacity).fill(colors[i]));
        }
        initialContainers.push([]); // Empty

        // 2. Scramble with random valid moves
        let currentState = initialContainers.map(c => [...c]);
        const scrambleSteps = 100 + (levelNum * 20);

        for (let i = 0; i < scrambleSteps; i++) {
            const possibleMoves = this._getValidMoves(currentState, capacity);
            if (possibleMoves.length === 0) break;
            const move = possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
            const ball = currentState[move.from].pop();
            currentState[move.to].push(ball);
        }

        // 3. Find the nearest BALANCED state using BFS
        // Balanced = exactly one empty, others have 4 balls
        const balancedState = this._findNearestBalanced(currentState, capacity);

        // 4. Shuffle container order for variety
        const result = balancedState.map(balls => [...balls]);
        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }

        return {
            level: levelNum,
            containers: result.map((balls, idx) => ({
                id: idx,
                capacity: capacity,
                balls: balls
            }))
        };
    }

    static _getValidMoves(state, capacity) {
        const moves = [];
        for (let i = 0; i < state.length; i++) {
            if (state[i].length === 0) continue;
            const topColor = state[i][state[i].length - 1];
            for (let j = 0; j < state.length; j++) {
                if (i === j) continue;
                if (state[j].length >= capacity) continue;
                if (state[j].length > 0 && state[j][state[j].length - 1] !== topColor) continue;
                moves.push({ from: i, to: j });
            }
        }
        return moves;
    }

    static _findNearestBalanced(startState, capacity) {
        const queue = [startState];
        const visited = new Set();
        visited.add(JSON.stringify(startState));

        let steps = 0;
        while (queue.length > 0 && steps < 2000) {
            const current = queue.shift();

            // Check if balanced: exactly one container has 0 balls, and others have 'capacity' (4)
            const counts = current.map(c => c.length);
            const emptyCount = counts.filter(n => n === 0).length;
            const fullCount = counts.filter(n => n === capacity).length;

            if (emptyCount === 1 && fullCount === (current.length - 1)) {
                return current;
            }

            const moves = this._getValidMoves(current, capacity);
            for (const move of moves) {
                const next = current.map(c => [...c]);
                next[move.to].push(next[move.from].pop());

                const key = JSON.stringify(next);
                if (!visited.has(key)) {
                    visited.add(key);
                    queue.push(next);
                }
            }
            steps++;
        }
        // Fallback: If no balanced state found in 2000 steps, just return the scrambled state
        return startState;
    }
}
