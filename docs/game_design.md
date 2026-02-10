# AR Color Sort Game - Game Design Document

## Core Game Concept

An Augmented Reality puzzle game where players use hand gestures to sort colored balls into transparent containers in physical space, requiring strategic thinking and spatial awareness.

---

## Game Mechanics Breakdown

### 1. Container System
- **Appearance**: Transparent cylindrical/rectangular containers with glass-like material
- **Capacity**: Fixed number of ball slots (typically 4-5 balls per container)
- **Placement**: Anchored to detected horizontal surfaces (tables, floors) in AR space
- **Stacking**: Balls stack vertically from bottom to top
- **States**:
  - Empty (no balls)
  - Partial (mixed colors or incomplete)
  - Complete (all same color, full or partial)
  - Available (can receive balls)
  - Unavailable (full or incompatible color)

### 2. Ball Mechanics
- **Properties**:
  - Single solid color (Red, Blue, Green, Yellow, Purple, Orange, Pink, etc.)
  - Physics-enabled with soft bounce on landing
  - Glossy material with slight emission for visibility
- **Behavior**:
  - Only top ball in a container is interactable
  - Picked balls float above containers during drag
  - Balls snap smoothly into position when dropped
  - Trail particles follow ball during movement

### 3. Core Gameplay Loop

```
1. Observe → Identify containers and current ball arrangement
2. Plan → Decide which ball to move and where
3. Pinch → Grab top ball from source container
4. Drag → Move ball through AR space to destination
5. Release → Drop ball into target container
6. Validate → System checks if move is valid
   ├─ Valid → Ball stacks, containers update
   └─ Invalid → Ball returns, error feedback shown
7. Check Win → All containers monochromatic?
   ├─ No → Repeat from step 1
   └─ Yes → Level complete, show victory screen
```

---

## Gesture-to-Action Mapping

| Gesture | Detection Method | Action | Visual Feedback |
|---------|-----------------|--------|----------------|
| **Pinch** (Thumb + Index) | Distance < 2cm between tips | Pick up top ball | Ball grows, glows, lifts from container |
| **Hold Pinch** | Continuous pinch maintained | Hold ball in air | Ball follows hand position smoothly |
| **Drag** | Pinch + hand movement | Move ball in 3D space | Trail particles, target containers highlight |
| **Release** | Distance > 3cm between tips | Drop ball | Ball falls with physics, snap animation |
| **Hover over Container** | Hand position within container bounds | Preview drop | Container glows green (valid) or red (invalid) |
| **Two-Finger Tap** | Index + middle finger extended, quick tap | Request hint | Highlighted optimal move shown for 3 seconds |
| **Palm Open** | All fingers extended | Cancel current action | Ball returns to original container |

### Gesture State Machine

```
IDLE
  └─> [Pinch detected over ball] → PICKING
       └─> [Pinch held] → DRAGGING
            ├─> [Released over valid container] → DROPPING → IDLE
            ├─> [Released over invalid container] → REJECTING → IDLE
            └─> [Palm open] → CANCELLING → IDLE
```

---

## Game Rules & Constraints

### Move Validation Rules

1. **Source Container Rules**:
   - Must contain at least one ball
   - Can only pick the topmost ball

2. **Destination Container Rules**:
   - Can accept ball if EMPTY, OR
   - Top ball color MATCHES the incoming ball color
   - Must have available space (not at capacity)

3. **Invalid Move Consequences**:
   - Ball returns to original container with bounce animation
   - Container flashes red
   - Error sound plays
   - Short haptic burst
   - Move doesn't count toward stats

### Win Condition

Level is complete when ALL containers satisfy ONE of:
- Contains balls of only ONE color (any quantity)
- Is completely empty

### Failure/Deadlock Detection

- No automatic failure state
- Optional deadlock detection: If no valid moves remain and win condition not met
  - Offer hint
  - Suggest undo
  - Provide "Add Container" assist option

---

## Difficulty Progression Formula

### Parameters that Scale with Level

| Parameter | Level 1-5 | Level 6-10 | Level 11-20 | Level 20+ |
|-----------|-----------|------------|-------------|-----------|
| **Number of Colors** | 2-3 | 3-4 | 4-5 | 5-6 |
| **Total Containers** | 4-5 | 5-6 | 6-7 | 7-9 |
| **Empty Containers** | 2 | 1-2 | 1 | 0-1 |
| **Container Capacity** | 4 | 4-5 | 5 | 5-6 |
| **Initial Mixing** | Low (1-2 swaps) | Medium (3-5 swaps) | High (6-8 swaps) | Very High (8-10 swaps) |
| **Time Limit (Optional)** | None | 5 min | 3 min | 2 min |
| **Move Limit (Optional)** | None | None | 50 moves | 30 moves |

### Difficulty Calculation

```
Difficulty Score = (NumColors × 2) + (TotalContainers × 1.5) - (EmptyContainers × 3) + (Capacity × 0.5)

Easy: 0-10
Medium: 11-20
Hard: 21-30
Expert: 31+
```

---

## Special Modes

### 1. **Classic Mode** (Default)
- No time limit
- No move limit
- Unlimited hints (with cooldown)
- Undo available

### 2. **Timed Challenge**
- 3-minute countdown per level
- Bonus points for time remaining
- Fewer hints available
- Undo costs time penalty (-10 seconds)

### 3. **Limited Moves**
- Optimal moves + 20% buffer
- Each move counts
- Hints cost moves
- Undo costs an additional move
- Star rating based on efficiency

### 4. **Zen Mode**
- Endless procedurally generated puzzles
- Difficulty gradually increases
- No failure state
- Focus on relaxation and flow

---

## Scoring System

```
Base Score = 1000 points

Move Efficiency Multiplier:
- Optimal moves: 2.0x
- <120% optimal: 1.5x
- <150% optimal: 1.0x
- >150% optimal: 0.5x

Time Bonus (if applicable):
+ (Remaining Seconds × 5) points

Penalties:
- Each hint used: -50 points
- Each assist used: -100 points
- Each undo: -10 points

Final Score = Base Score × Multiplier + Time Bonus - Penalties

Star Rating:
★★★ : Score > 1500
★★☆ : Score > 1000
★☆☆ : Score > 500
```

---

## Assist Features

### 1. **Undo**
- Reverses last move
- Stack of up to 10 moves
- Visual: Ball rewinds with reverse trail
- Small score penalty

### 2. **Hint System**
- Highlights next optimal move
- Algorithm: BFS to find shortest solution path
- Cooldown: 30 seconds between hints
- Limited uses per level (3-5)

### 3. **Add Container**
- Spawns one additional empty container
- Can be used once per level
- Significant score penalty (-200 points)
- Spawns next to existing container grid

### 4. **Auto-Complete**
- Only available after 10+ minutes on same level
- Completes remaining obvious moves automatically
- No score awarded for auto-completed levels

---

## Accessibility Features

- **Gesture Sensitivity**: Adjustable pinch distance threshold
- **Colorblind Mode**: Patterns/symbols on balls in addition to colors
- **Audio Cues**: Distinct sounds for each color
- **Haptic Strength**: Adjustable vibration intensity
- **One-Handed Mode**: UI buttons for pick/drop in addition to gestures
- **Tutorial**: Interactive step-by-step guide for first-time players

---

## Level Design Principles

1. **Introduce Gradually**: Each level adds one new complexity element
2. **Solvable Guarantee**: All generated puzzles must have at least one solution path
3. **Logical Progression**: Avoid difficulty spikes
4. **Visual Clarity**: Container arrangement should be easily scannable in AR
5. **Spatial Awareness**: Leverage 3D space for intuitive container grouping

### Example Level Progression

**Level 1**: 3 containers (2 colors, 2 balls each, 1 empty) - Tutorial
**Level 5**: 4 containers (3 colors, 3 balls each, 1 empty)  
**Level 10**: 5 containers (4 colors, 4 balls each, 1 empty)  
**Level 15**: 6 containers (4 colors, 5 balls each, 1 empty)  
**Level 20**: 7 containers (5 colors, 5 balls each, 0 empty) - Boss level  
**Level 25+**: Procedurally generated with increasing complexity
