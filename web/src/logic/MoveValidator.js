/**
 * MoveValidator logic ported from C#
 */
export const MoveResult = {
    VALID: 'valid',
    INVALID_SOURCE_EMPTY: 'source_empty',
    INVALID_TARGET_FULL: 'target_full',
    INVALID_COLOR_MISMATCH: 'color_mismatch',
    INVALID_SAME_CONTAINER: 'same_container'
};

export class MoveValidator {
    /**
     * Validates if a move from source to target is legal
     */
    static validateMove(source, target) {
        if (!source || !target) return MoveResult.INVALID_SAME_CONTAINER;
        if (source === target) return MoveResult.INVALID_SAME_CONTAINER;

        const sourceBalls = source.getBalls();
        if (sourceBalls.length === 0) return MoveResult.INVALID_SOURCE_EMPTY;

        const ballToMove = source.getTopBall();
        return this.validateDrop(ballToMove, target);
    }

    /**
     * Validates if a specific ball can be dropped into a target container
     * @param {Ball} ball 
     * @param {Container} target 
     * @returns {string}
     */
    static validateDrop(ball, target) {
        if (!ball || !target) return MoveResult.INVALID_SAME_CONTAINER;

        const targetBalls = target.getBalls();
        if (targetBalls.length >= target.capacity) return MoveResult.INVALID_TARGET_FULL;

        // If target is empty, any ball can be placed
        if (targetBalls.length === 0) return MoveResult.VALID;

        // If target is not empty, colors must match
        const targetTopBall = target.getTopBall();
        if (ball.color !== targetTopBall.color) {
            return MoveResult.INVALID_COLOR_MISMATCH;
        }

        return MoveResult.VALID;
    }

    /**
     * Checks if a level is solved
     * @param {Array<Container>} containers 
     * @returns {boolean}
     */
    static checkWinCondition(containers) {
        for (const container of containers) {
            if (!container.isMonochromaticOrEmpty()) {
                return false;
            }
        }
        return true;
    }
}
