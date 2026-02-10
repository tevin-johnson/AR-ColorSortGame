# AR Color Sort - Core Logic Pseudocode

Detailed algorithmic implementations for game logic, validation, and AI systems.

---

## 1. Container Data Structure

```pseudocode
class Container {
    properties:
        int id                          // Unique identifier
        int capacity                    // Maximum balls (e.g., 5)
        List<Ball> stack                // Stack of balls (bottom to top)
        Vector3 worldPosition           // AR world position
        bool isLocked                   // Can't interact when animating
    
    methods:
        function GetTopBall() -> Ball:
            if stack.isEmpty():
                return null
            return stack.last()
        
        function GetTopColor() -> Color:
            topBall = GetTopBall()
            if topBall == null:
                return null
            return topBall.color
        
        function IsFull() -> bool:
            return stack.count >= capacity
        
        function IsEmpty() -> bool:
            return stack.count == 0
        
        function IsComplete() -> bool:
            if IsEmpty():
                return true
            if stack.count < capacity:
                return false
            firstColor = stack[0].color
            for ball in stack:
                if ball.color != firstColor:
                    return false
            return true
        
        function IsMonochromatic() -> bool:
            if IsEmpty():
                return true
            firstColor = stack[0].color
            for ball in stack:
                if ball.color != firstColor:
                    return false
            return true
        
        function CanAcceptBall(ball: Ball) -> bool:
            if IsFull():
                return false
            if IsEmpty():
                return true
            topColor = GetTopColor()
            return topColor == ball.color
        
        function AddBall(ball: Ball):
            if CanAcceptBall(ball):
                stack.add(ball)
                ball.containerIndex = this.id
                return true
            return false
        
        function RemoveBall() -> Ball:
            if IsEmpty():
                return null
            ball = stack.removeLast()
            return ball
        
        function CountOfColor(color: Color) -> int:
            count = 0
            for ball in stack:
                if ball.color == color:
                    count++
            return count
        
        function GetStackHeight() -> int:
            return stack.count
}
```

---

## 2. Ball Data Structure

```pseudocode
class Ball {
    properties:
        Color color                     // RGBA color
        int id                          // Unique identifier
        int containerIndex              // Current container ID
        GameObject visualObject         // Unity game object reference
        bool isBeingDragged             // Current drag state
    
    methods:
        function PickUp(handPosition: Vector3):
            isBeingDragged = true
            visualObject.SetParent(handPosition)
            PlayPickupAnimation()
        
        function Drop(targetPosition: Vector3):
            isBeingDragged = false
            visualObject.SetParent(null)
            PlayDropAnimation(targetPosition)
        
        function ReturnToSource(sourcePosition: Vector3):
            PlayArcAnimation(sourcePosition)
            isBeingDragged = false
}
```

---

## 3. Move Validation

```pseudocode
class MoveValidator {
    
    function ValidateMove(
        sourceCon: Container, 
        targetCon: Container
    ) -> MoveResult:
        
        // Check source container
        if sourceCon.IsEmpty():
            return MoveResult.INVALID_SOURCE_EMPTY
        
        // Check if containers are the same
        if sourceCon.id == targetCon.id:
            return MoveResult.INVALID_SAME_CONTAINER
        
        // Check target capacity
        if targetCon.IsFull():
            return MoveResult.INVALID_TARGET_FULL
        
        // Get ball to move
        ball = sourceCon.GetTopBall()
        
        // Check color compatibility
        if !targetCon.IsEmpty():
            if ball.color != targetCon.GetTopColor():
                return MoveResult.INVALID_COLOR_MISMATCH
        
        // Check if move is redundant (same color, would just move and back)
        if sourceCon.GetStackHeight() > 1:
            if sourceCon.stack[sourceCon.stack.count - 2].color == ball.color:
                // Moving top ball when underneath is same color = pointless
                if targetCon.IsEmpty() or targetCon.GetTopColor() == ball.color:
                    return MoveResult.REDUNDANT_MOVE
        
        return MoveResult.VALID
    
    function ExecuteMove(
        sourceCon: Container,
        targetCon: Container
    ) -> bool:
        
        result = ValidateMove(sourceCon, targetCon)
        
        if result != MoveResult.VALID:
            return false
        
        ball = sourceCon.RemoveBall()
        targetCon.AddBall(ball)
        
        // Record move for undo system
        RecordMove(sourceCon.id, targetCon.id, ball.id)
        
        return true
}

enum MoveResult {
    VALID,
    INVALID_SOURCE_EMPTY,
    INVALID_TARGET_FULL,
    INVALID_COLOR_MISMATCH,
    INVALID_SAME_CONTAINER,
    REDUNDANT_MOVE
}
```

---

## 4. Win Condition Check

```pseudocode
class WinConditionChecker {
    
    function CheckWin(containers: List<Container>) -> bool:
        for container in containers:
            if !container.IsComplete():
                return false
        return true
    
    // Alternative: relaxed win condition
    function CheckWinRelaxed(containers: List<Container>) -> bool:
        for container in containers:
            if !container.IsMonochromatic():
                return false
        return true
    
    // Get completion percentage
    function GetCompletionPercentage(containers: List<Container>) -> float:
        completeCount = 0
        for container in containers:
            if container.IsMonochromatic():
                completeCount++
        return (completeCount / containers.count) * 100.0
}
```

---

## 5. Hint System (BFS Solver)

```pseudocode
class HintSystem {
    
    struct GameState {
        List<Container> containers
        List<Move> movesFromStart
    }
    
    struct Move {
        int sourceId
        int targetId
    }
    
    function GenerateHint(currentContainers: List<Container>) -> Move:
        solution = SolvePuzzle(currentContainers)
        if solution.isEmpty():
            return null  // No solution exists (deadlock)
        return solution[0]  // Return first move of optimal solution
    
    function SolvePuzzle(initialContainers: List<Container>) -> List<Move>:
        // BFS to find shortest solution
        queue = new Queue<GameState>()
        visited = new Set<string>()
        
        initialState = new GameState(initialContainers, [])
        queue.enqueue(initialState)
        visited.add(StateHash(initialState))
        
        while !queue.isEmpty():
            currentState = queue.dequeue()
            
            // Check win condition
            if CheckWin(currentState.containers):
                return currentState.movesFromStart
            
            // Generate all possible moves
            possibleMoves = GeneratePossibleMoves(currentState.containers)
            
            for move in possibleMoves:
                newState = ApplyMove(currentState, move)
                stateHash = StateHash(newState)
                
                if !visited.contains(stateHash):
                    visited.add(stateHash)
                    queue.enqueue(newState)
        
        return []  // No solution found
    
    function GeneratePossibleMoves(containers: List<Container>) -> List<Move>:
        moves = []
        
        for i from 0 to containers.count - 1:
            for j from 0 to containers.count - 1:
                if i == j:
                    continue
                
                sourceCon = containers[i]
                targetCon = containers[j]
                
                if ValidateMove(sourceCon, targetCon) == MoveResult.VALID:
                    moves.add(new Move(i, j))
        
        return moves
    
    function StateHash(state: GameState) -> string:
        // Create unique hash for game state
        hash = ""
        for container in state.containers:
            hash += container.id + ":"
            for ball in container.stack:
                hash += ball.color.ToString() + ","
            hash += "|"
        return hash
    
    function ApplyMove(state: GameState, move: Move) -> GameState:
        // Deep copy containers
        newContainers = DeepCopy(state.containers)
        
        // Execute move on copied state
        ball = newContainers[move.sourceId].RemoveBall()
        newContainers[move.targetId].AddBall(ball)
        
        // Record move history
        newMoves = state.movesFromStart.copy()
        newMoves.add(move)
        
        return new GameState(newContainers, newMoves)
}
```

---

## 6. Undo System

```pseudocode
class UndoSystem {
    
    struct MoveRecord {
        int sourceContainerId
        int targetContainerId
        int ballId
        long timestamp
    }
    
    properties:
        Stack<MoveRecord> undoStack      // Max size: 10
        Stack<MoveRecord> redoStack
    
    methods:
        function RecordMove(sourceId: int, targetId: int, ballId: int):
            record = new MoveRecord(sourceId, targetId, ballId, currentTime())
            undoStack.push(record)
            redoStack.clear()  // Clear redo when new move made
            
            // Limit stack size
            if undoStack.count > 10:
                undoStack.removeFirst()
        
        function Undo(containers: List<Container>) -> bool:
            if undoStack.isEmpty():
                return false
            
            record = undoStack.pop()
            
            // Reverse the move
            ball = containers[record.targetContainerId].RemoveBall()
            containers[record.sourceContainerId].AddBall(ball)
            
            // Add to redo stack
            redoStack.push(record)
            
            return true
        
        function Redo(containers: List<Container>) -> bool:
            if redoStack.isEmpty():
                return false
            
            record = redoStack.pop()
            
            // Re-execute the move
            ball = containers[record.sourceContainerId].RemoveBall()
            containers[record.targetContainerId].AddBall(ball)
            
            // Add back to undo stack
            undoStack.push(record)
            
            return true
        
        function Clear():
            undoStack.clear()
            redoStack.clear()
        
        function CanUndo() -> bool:
            return !undoStack.isEmpty()
        
        function CanRedo() -> bool:
            return !redoStack.isEmpty()
}
```

---

## 7. Level Generator

```pseudocode
class LevelGenerator {
    
    function GenerateLevel(
        numColors: int,
        numContainers: int,
        containerCapacity: int,
        emptyContainers: int
    ) -> List<Container>:
        
        // Create empty containers
        containers = []
        for i from 0 to numContainers - 1:
            container = new Container(i, containerCapacity)
            containers.add(container)
        
        // Calculate total balls needed
        filledContainers = numContainers - emptyContainers
        ballsPerColor = containerCapacity
        
        // Create balls
        balls = []
        colorIndex = 0
        for i from 0 to numColors - 1:
            color = GetColorByIndex(i)
            for j from 0 to ballsPerColor - 1:
                ball = new Ball(color, colorIndex++)
                balls.add(ball)
        
        // Fill containers with their designated color (solved state)
        ballIndex = 0
        for i from 0 to filledContainers - 1:
            for j from 0 to containerCapacity - 1:
                containers[i].AddBall(balls[ballIndex++])
        
        // Shuffle to create puzzle
        ShuffleContainers(containers, emptyContainers)
        
        // Verify solvability
        if !IsSolvable(containers):
            return GenerateLevel(numColors, numContainers, containerCapacity, emptyContainers)
        
        return containers
    
    function ShuffleContainers(
        containers: List<Container>,
        emptyCount: int
    ):
        // Perform random valid moves to shuffle
        numShuffles = 50 + Random(0, 50)  // 50-100 random moves
        
        for i from 0 to numShuffles:
            // Pick random non-empty source
            sourceIndex = Random(0, containers.count - emptyCount - 1)
            
            // Pick random target
            targetIndex = Random(0, containers.count - 1)
            
            if sourceIndex != targetIndex:
                if ValidateMove(containers[sourceIndex], containers[targetIndex]) == VALID:
                    ExecuteMove(containers[sourceIndex], containers[targetIndex])
    
    function IsSolvable(containers: List<Container>) -> bool:
        // Use BFS solver to check if puzzle has solution
        hintSystem = new HintSystem()
        solution = hintSystem.SolvePuzzle(containers)
        return !solution.isEmpty()
}
```

---

## 8. Difficulty Scaler

```pseudocode
class DifficultyScaler {
    
    function GetLevelParameters(levelNumber: int) -> LevelParams:
        params = new LevelParams()
        
        // Progressive difficulty curve
        if levelNumber <= 5:
            params.numColors = 2 + (levelNumber / 2)
            params.numContainers = 4 + (levelNumber / 3)
            params.emptyContainers = 2
            params.containerCapacity = 4
        else if levelNumber <= 10:
            params.numColors = 3 + ((levelNumber - 5) / 2)
            params.numContainers = 5 + ((levelNumber - 5) / 2)
            params.emptyContainers = 1
            params.containerCapacity = 4
        else if levelNumber <= 20:
            params.numColors = 4 + ((levelNumber - 10) / 3)
            params.numContainers = 6 + ((levelNumber - 10) / 5)
            params.emptyContainers = 1
            params.containerCapacity = 5
        else:
            params.numColors = min(6, 5 + ((levelNumber - 20) / 5))
            params.numContainers = min(9, 7 + ((levelNumber - 20) / 4))
            params.emptyContainers = Random(0, 1)
            params.containerCapacity = 5 + ((levelNumber - 20) / 10)
        
        return params
    
    function CalculateDifficultyScore(params: LevelParams) -> float:
        score = 0.0
        score += params.numColors * 2.0
        score += params.numContainers * 1.5
        score -= params.emptyContainers * 3.0
        score += params.containerCapacity * 0.5
        return score
}

struct LevelParams {
    int numColors
    int numContainers
    int emptyContainers
    int containerCapacity
}
```

---

## 9. Game State Manager

```pseudocode
class GameManager {
    
    properties:
        List<Container> containers
        UndoSystem undoSystem
        int currentLevel
        int moveCount
        float elapsedTime
        GameState state
    
    enum GameState {
        MENU,
        PLACING_AR,
        PLAYING,
        PAUSED,
        VICTORY,
        GAME_OVER
    }
    
    methods:
        function InitializeLevel(levelNumber: int):
            state = GameState.PLAYING
            currentLevel = levelNumber
            moveCount = 0
            elapsedTime = 0
            
            // Generate level
            params = DifficultyScaler.GetLevelParameters(levelNumber)
            containers = LevelGenerator.GenerateLevel(
                params.numColors,
                params.numContainers,
                params.containerCapacity,
                params.emptyContainers
            )
            
            undoSystem.Clear()
        
        function Update(deltaTime: float):
            if state == GameState.PLAYING:
                elapsedTime += deltaTime
                
                // Check win condition
                if WinConditionChecker.CheckWin(containers):
                    OnLevelComplete()
        
        function AttemptMove(sourceId: int, targetId: int) -> bool:
            if state != GameState.PLAYING:
                return false
            
            sourceCon = containers[sourceId]
            targetCon = containers[targetId]
            
            result = MoveValidator.ValidateMove(sourceCon, targetCon)
            
            if result == MoveResult.VALID:
                MoveValidator.ExecuteMove(sourceCon, targetCon)
                moveCount++
                return true
            else:
                HandleInvalidMove(result)
                return false
        
        function OnLevelComplete():
            state = GameState.VICTORY
            score = CalculateScore(moveCount, elapsedTime)
            stars = CalculateStars(score)
            SaveLevelProgress(currentLevel, score, stars)
        
        function CalculateScore(moves: int, time: float) -> int:
            baseScore = 1000
            
            // Get optimal moves (from BFS solver)
            optimalMoves = HintSystem.SolvePuzzle(containers).count
            
            // Efficiency multiplier
            efficiency = moves / optimalMoves
            if efficiency <= 1.0:
                multiplier = 2.0
            else if efficiency <= 1.2:
                multiplier = 1.5
            else if efficiency <= 1.5:
                multiplier = 1.0
            else:
                multiplier = 0.5
            
            finalScore = baseScore * multiplier
            
            // Penalties
            finalScore -= (undoSystem.undoStack.count * 10)
            
            return max(0, floor(finalScore))
        
        function CalculateStars(score: int) -> int:
            if score > 1500:
                return 3
            else if score > 1000:
                return 2
            else if score > 500:
                return 1
            else:
                return 0
}
```

---

## 10. Deadlock Detection

```pseudocode
class DeadlockDetector {
    
    function IsDeadlocked(containers: List<Container>) -> bool:
        // Check if any valid move exists
        possibleMoves = GeneratePossibleMoves(containers)
        
        if possibleMoves.isEmpty():
            return true  // No moves possible
        
        // Advanced check: circular dependency
        // (more complex, requires graph analysis)
        return IsCircularDependency(containers)
    
    function IsCircularDependency(containers: List<Container>) -> bool:
        // Build dependency graph
        // Container A depends on Container B if A's top ball needs to go to B
        // but B is full or incompatible
        
        // Simplified: if no move leads to progress, it's deadlocked
        // This would require running a limited-depth BFS
        
        hintSystem = new HintSystem()
        solution = hintSystem.SolvePuzzle(containers)
        return solution.isEmpty()
}
```

---

## 11. Optimal Move Calculator

```pseudocode
class OptimalMoveCalculator {
    
    function CalculateOptimalMoves(containers: List<Container>) -> int:
        hintSystem = new HintSystem()
        solution = hintSystem.SolvePuzzle(containers)
        return solution.count
    
    function GetMoveEfficiency(actualMoves: int, containers: List<Container>) -> float:
        optimalMoves = CalculateOptimalMoves(containers)
        if optimalMoves == 0:
            return 1.0
        return actualMoves / float(optimalMoves)
}
```

---

## Summary

This pseudocode provides the foundational logic for:
- Container and ball management
- Move validation with comprehensive rule checking
- Win condition detection (strict and relaxed)
- BFS-based hint generation and puzzle solving
- Undo/redo system with move history
- Procedural level generation with solvability guarantee
- Difficulty scaling based on level progression
- Game state management and scoring
- Deadlock detection and optimal move calculation

All algorithms are optimized for real-time performance in an AR environment with minimal computational overhead.
