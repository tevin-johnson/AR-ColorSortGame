# AR Color Sort - Interaction Flow & AR Pipeline

This document details the technical flow of AR interactions, hand tracking pipeline, and user interaction sequences.

---

## Hand Tracking Pipeline

```mermaid
graph TD
    A[Camera Feed] --> B[Hand Detection Model]
    B --> C{Hands Detected?}
    C -->|No| D[Idle State]
    C -->|Yes| E[Extract Hand Landmarks]
    E --> F[Calculate 21 3D Keypoints per Hand]
    F --> G[Compute Hand Features]
    G --> H[Pinch Distance]
    G --> I[Hand Velocity]
    G --> J[Hand Orientation]
    G --> K[Finger States]
    H --> L{Gesture Recognition}
    I --> L
    J --> L
    K --> L
    L --> M[Output Gesture Events]
    M --> N[Game Logic Processing]
```

### Hand Landmark Indices (MediaPipe)

```
0:  Wrist
1-4:  Thumb (CMC, MCP, IP, TIP)
5-8:  Index (MCP, PIP, DIP, TIP)
9-12: Middle (MCP, PIP, DIP, TIP)
13-16: Ring (MCP, PIP, DIP, TIP)
17-20: Pinky (MCP, PIP, DIP, TIP)
```

### Key Measurements for Gestures

| Gesture | Calculation | Threshold |
|---------|-------------|-----------|
| **Pinch** | `distance(landmark[4], landmark[8])` | < 2cm (world space) |
| **Pinch Strength** | `1.0 - (pinch_distance / max_pinch_distance)` | 0.0 to 1.0 |
| **Open Palm** | All fingers extended: `distance(fingertip, palm_center) > threshold` | 5 fingers extended |
| **Two-Finger Tap** | Index & middle extended, others closed, rapid downward motion | dY > 5cm in <0.2s |
| **Hand Velocity** | `magnitude(hand_position - previous_hand_position) / deltaTime` | Used for drag smoothness |

---

## Gesture Recognition State Machine

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Hovering: Hand near container
    Hovering --> Idle: Hand moved away
    Hovering --> Pinching: Pinch detected over ball
    Pinching --> Dragging: Pinch held, hand moves
    Dragging --> Dragging: Continue dragging
    Dragging --> ValidDrop: Released over valid container
    Dragging --> InvalidDrop: Released over invalid container
    Dragging --> Cancelled: Palm opened
    ValidDrop --> Idle: Ball placed
    InvalidDrop --> Idle: Ball returned
    Cancelled --> Idle: Ball returned
    Idle --> HintRequest: Two-finger tap
    HintRequest --> Idle: Hint shown
```

### State Details

#### **Idle State**
- **Conditions**: No active interaction
- **Actions**:
  - Track hand position continuously
  - Perform raycasts to detect hover targets
  - Reset visual feedback
- **Transitions**: Hand proximity to interactable objects

#### **Hovering State**
- **Conditions**: Hand position within 10cm of container
- **Actions**:
  - Highlight container with subtle glow
  - Show distance-based opacity
  - Prepare for potential pickup
- **Visual**: Soft white rim on container
- **Transitions**: Pinch gesture or hand moves away

#### **Pinching State**
- **Conditions**: Pinch strength > 0.7
- **Actions**:
  - Raycast from hand to find top ball
  - Attach ball to hand position
  - Enable ball glow and scale up (1.2x)
  - Play pickup sound & haptic
- **Duration**: 0.2 seconds for pickup animation
- **Transitions**: Auto-transition to Dragging

#### **Dragging State**
- **Conditions**: Pinch maintained, hand moving
- **Actions**:
  - Ball follows hand position with smooth interpolation
  - Continuous raycast to detect hover targets
  - Update target container highlighting
  - Spawn trail particles
  - Calculate valid drop zones
- **Visual Feedback**:
  - Valid container: Green glow + capacity indicator
  - Invalid container: Red glow + X icon
  - Current ball: Trail particles, glow effect
- **Transitions**: Release gesture or cancel gesture

#### **ValidDrop State**
- **Conditions**: Released over compatible container
- **Actions**:
  - Animate ball to snap position
  - Update container stack
  - Play drop sound (pitch based on color)
  - Trigger haptic success pattern
  - Particle burst on landing
  - Increment move counter
  - Check win condition
- **Duration**: 0.3 seconds for drop animation
- **Transitions**: Return to Idle after completion

#### **InvalidDrop State**
- **Conditions**: Released over incompatible container or empty space
- **Actions**:
  - Ball returns to source container with arc motion
  - Target container flashes red
  - Play error sound
  - Trigger haptic error pattern (double buzz)
  - Show error message briefly
- **Duration**: 0.5 seconds for return animation
- **Transitions**: Return to Idle after error display

#### **Cancelled State**
- **Conditions**: Palm opened during drag
- **Actions**:
  - Ball smoothly returns to source
  - Fade out trail particles
  - Play cancel sound (soft)
  - No haptic feedback
- **Duration**: 0.3 seconds
- **Transitions**: Return to Idle

#### **HintRequest State**
- **Conditions**: Two-finger tap detected
- **Actions**:
  - Run hint algorithm (BFS pathfinding)
  - Highlight source ball (pulsing yellow)
  - Highlight target container (pulsing green)
  - Draw arrow between source and target
  - Play hint sound
  - Decrement hint count
  - Start 30-second cooldown timer
- **Duration**: 3 seconds display
- **Transitions**: Return to Idle after timeout

---

## Ball Pickup → Drag → Drop Sequence

### Detailed Frame-by-Frame Flow

```mermaid
sequenceDiagram
    participant Hand
    participant GestureRecognizer
    participant BallInteractor
    participant Ball
    participant Container
    participant FeedbackManager

    Hand->>GestureRecognizer: Pinch detected (strength 0.8)
    GestureRecognizer->>BallInteractor: OnPinchStart(handPosition)
    BallInteractor->>Ball: Raycast hit test
    Ball-->>BallInteractor: Ball reference
    BallInteractor->>Container: CanPickup(ball)?
    Container-->>BallInteractor: True (top ball)
    
    BallInteractor->>Ball: Pickup()
    Ball->>Ball: Disable physics
    Ball->>Ball: Set parent to hand anchor
    Ball->>Ball: Animate scale 1.0 → 1.2
    BallInteractor->>FeedbackManager: TriggerPickupFeedback(ball)
    FeedbackManager->>FeedbackManager: Play pickup sound
    FeedbackManager->>FeedbackManager: Haptic pulse
    
    loop Every frame while pinching
        Hand->>GestureRecognizer: Update hand position
        GestureRecognizer->>BallInteractor: OnDrag(handPosition)
        BallInteractor->>Ball: UpdatePosition(handPosition)
        Ball->>Ball: Smooth follow (Lerp 0.2)
        BallInteractor->>BallInteractor: Raycast to containers
        BallInteractor->>Container: CheckDropValidity()
        Container-->>BallInteractor: Valid/Invalid
        BallInteractor->>Container: UpdateHighlight(state)
    end
    
    Hand->>GestureRecognizer: Pinch released
    GestureRecognizer->>BallInteractor: OnPinchEnd(handPosition)
    BallInteractor->>Container: GetHoveredContainer()
    Container-->>BallInteractor: Target container
    
    alt Valid Drop
        BallInteractor->>Container: CanAcceptBall(ball)?
        Container-->>BallInteractor: True
        BallInteractor->>Ball: Drop(targetPosition)
        Ball->>Ball: Animate to snap position
        Ball->>Ball: Enable physics (soft bounce)
        Ball->>Ball: Scale 1.2 → 1.0
        BallInteractor->>Container: AddBall(ball)
        Container->>Container: UpdateStack()
        BallInteractor->>FeedbackManager: TriggerDropFeedback(ball)
        FeedbackManager->>FeedbackManager: Play drop sound
        FeedbackManager->>FeedbackManager: Haptic success
        FeedbackManager->>FeedbackManager: Spawn particle burst
        BallInteractor->>BallInteractor: CheckWinCondition()
    else Invalid Drop
        BallInteractor->>Ball: ReturnToSource()
        Ball->>Ball: Animate arc motion to original position
        BallInteractor->>Container: FlashError()
        BallInteractor->>FeedbackManager: TriggerErrorFeedback()
        FeedbackManager->>FeedbackManager: Play error sound
        FeedbackManager->>FeedbackManager: Haptic error burst
    end
```

---

## AR Placement & Anchoring Flow

```mermaid
graph TD
    A[Start Game] --> B[Initialize AR Session]
    B --> C[Show Surface Scan Overlay]
    C --> D{Plane Detected?}
    D -->|No| E[Guide user to scan environment]
    E --> D
    D -->|Yes| F[Highlight detected plane]
    F --> G[User taps to place containers]
    G --> H[Create AR Anchor at tap point]
    H --> I[Calculate container grid layout]
    I --> J[Instantiate containers relative to anchor]
    J --> K[Attach containers to anchor]
    K --> L[Fade out scan overlay]
    L --> M[Begin gameplay]
    
    M --> N{Tracking Lost?}
    N -->|Yes| O[Show relocation UI]
    O --> P[Attempt anchor recovery]
    P --> Q{Recovered?}
    Q -->|Yes| M
    Q -->|No| O
    N -->|No| M
```

### Container Grid Layout

For N containers, arrange in a grid:
- **Small levels (3-4 containers)**: Single row
- **Medium levels (5-7 containers)**: 2 rows
- **Large levels (8+ containers)**: 3 rows

**Spacing**: 15cm between containers (world space)  
**Grid Center**: Positioned at AR anchor point  
**Rotation**: All containers face user (based on camera position at placement)

---

## Invalid Move Handling Flow

```mermaid
flowchart TD
    A[Ball Released] --> B{Hovering over container?}
    B -->|No| C[Return to Source - No container]
    B -->|Yes| D{Container has space?}
    D -->|No| E[Return to Source - Container full]
    D -->|Yes| F{Container empty OR top color matches?}
    F -->|No| G[Return to Source - Color mismatch]
    F -->|Yes| H[Valid Drop - Execute move]
    
    C --> I[Visual Feedback]
    E --> I
    G --> I
    
    I --> J[Container flashes red]
    I --> K[Error sound plays]
    I --> L[Haptic double buzz]
    I --> M[Ball arcs back to source]
    I --> N[Show error icon for 1 second]
    
    H --> O[Success Feedback]
    O --> P[Container glows green briefly]
    O --> Q[Drop sound pitch varies by color]
    O --> R[Haptic success pulse]
    O --> S[Particle burst at drop point]
    O --> T[Update move counter]
```

---

## UI Interaction Patterns

### Diegetic UI (In-World)
- **Container Labels**: Floating above each container showing capacity (e.g., "3/5")
- **Move Counter**: World-space canvas near containers
- **Timer**: Floating clock icon (if applicable)
- **Valid Target Indicators**: Glow/outline directly on containers

### Non-Diegetic UI (Screen Space)
- **Top Bar**:
  - Level number
  - Star rating progress
  - Menu button
- **Bottom Bar**:
  - Undo button (left)
  - Hint button (center) with cooldown timer
  - Restart button (right)
- **Pause Menu**: Semi-transparent overlay
- **Victory Screen**: Full-screen modal with stats

---

## Performance Optimization Flow

### Frame Budget Allocation (60 FPS = 16.6ms)

| System | Budget | Optimization Strategy |
|--------|--------|----------------------|
| Hand Tracking | 4ms | Run on separate thread, 30 Hz update |
| Physics | 2ms | Simplified colliders, only active during drop |
| Rendering | 6ms | Instanced materials, occlusion culling |
| Game Logic | 1ms | Validate only on events, not per frame |
| AR Tracking | 2ms | Managed by ARCore/ARKit |
| Buffer | 1.6ms | Reserve for spikes |

### Latency Reduction

```
Hand Movement → Ball Update Target: <50ms

Pipeline:
1. Hand pose update (30 Hz) → 33ms latency
2. Gesture recognition → 5ms
3. Ball position update (60 Hz interpolation) → 8ms
4. Total → ~46ms perceived latency

Improvement: Predictive interpolation based on hand velocity
```

---

## Accessibility Interaction Alternatives

### One-Handed Mode
- **Pickup**: Single tap on ball
- **Drag**: Ball follows fingertip (screen space to world projection)
- **Drop**: Tap on target container
- **Cancel**: Tap on original container

### Button-Based Mode (Fallback)
- **Select Source**: Tap container number button
- **Select Destination**: Tap target container button
- **Confirm**: Large green checkmark
- **Cancel**: Large red X

### Voice Commands (Optional)
- "Move ball from container 1 to container 3"
- "Undo last move"
- "Show hint"
- "Restart level"

---

## Data Flow Summary

```
Camera → Hand Tracking → Gesture Recognition
                               ↓
                         Game Controller
                               ↓
        ┌──────────────────────┼──────────────────────┐
        ↓                      ↓                      ↓
  Ball Interactor      Container Logic        Feedback Manager
        ↓                      ↓                      ↓
  Ball Physics         Stack Validation        Audio/Haptics/VFX
        ↓                      ↓                      ↓
    Renderer            Win Condition Check       User Perception
                               ↓
                          Level Complete?
                               ↓
                         Victory Screen
```
