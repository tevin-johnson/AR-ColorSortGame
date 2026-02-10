# AR Integration Quick Reference

## What Was Added

### New Scripts

1. **[ARPlacementManager.cs](file:///c:/Users/tevin/Desktop/Projects/AR_ColorSortGame/Assets/Scripts/AR/ARPlacementManager.cs)**
   - Detects horizontal planes (tables, floors)
   - Shows green placement indicator
   - Creates AR anchor on tap
   - Parents containers to anchor for world stability

2. **[ARSessionManager.cs](file:///c:/Users/tevin/Desktop/Projects/AR_ColorSortGame/Assets/Scripts/AR/ARSessionManager.cs)**
   - Manages AR session lifecycle
   - Handles pause/resume
   - Provides AR camera access

3. **[ARPlacementUI.cs](file:///c:/Users/tevin/Desktop/Projects/AR_ColorSortGame/Assets/Scripts/UI/ARPlacementUI.cs)**
   - Shows scanning instructions
   - "Tap to place" prompt
   - Tracking lost warnings

### Modified Scripts

4. **[GameManager.cs](file:///c:/Users/tevin/Desktop/Projects/AR_ColorSortGame/Assets/Scripts/Core/GameManager.cs)**
   - Added `useARPlacement` flag
   - Waits for AR placement before level setup
   - Uses AR anchor as container parent

---

## How It Works

### AR Placement Flow

```
1. App Starts
   ↓
2. Scan for Surfaces (move device around)
   ↓
3. Green Indicator Appears (suitable surface found)
   ↓
4. Tap to Place
   ↓
5. Containers Anchor to Real World
   ↓
6. Game Starts
```

### Technical Flow

```csharp
// 1. AR Session initializes
ARSessionManager.Start()

// 2. Scan for planes
ARPlaneManager detects horizontal surfaces

// 3. Raycast from screen center
UpdatePlacementPose() 
  → Green indicator shows

// 4. User taps
HandleTapInput()
  → TryPlaceContainers()
  → Creates ARAnchor
  → Instantiates containers
  → Fires OnPlacementComplete event

// 5. Game starts
GameManager.WaitForARPlacement()
  → SetupLevel()
  → GameState.Playing
```

---

## Required Unity Setup

### Packages to Install

Via **Window → Package Manager**:

- ✅ AR Foundation (4.2+)
- ✅ ARCore XR Plugin (Android)
- ✅ ARKit XR Plugin (iOS)

### Scene Components

Create these GameObjects:

```
Hierarchy:
├── AR Session Origin (AR Camera inside)
├── AR Session
├── AR Systems
│   ├── ARSessionManager
│   ├── ARPlacementManager
│   └── ARPlacementUI
└── Game Managers
    └── GameInitializer
```

### Inspector Configuration

**AR Systems:**
- Drag AR Session Origin components to:
  - AR Raycast Manager
  - AR Plane Manager
  - AR Anchor Manager

**GameInitializer:**
- ✅ Check "Use AR Placement"

---

## Build Settings

### Android

```
Platform: Android
Min API Level: 24 (Android 7.0)
Graphics API: OpenGLES3
Package Name: com.yourname.arcolorsort

XR Settings:
✅ ARCore enabled
```

### iOS

```
Platform: iOS
Min iOS Version: 11.0
Architecture: ARM64
Camera Usage: "AR for placing containers"

XR Settings:
✅ ARKit enabled
```

---

## Testing on Device

### Before Building

1. Enable USB Debugging (Android)
2. Trust Computer (iOS)
3. Assign all prefabs in GameManager

### Launch Checklist

- [ ] Good lighting environment
- [ ] Textured surface available (not plain white)
- [ ] Move device to scan
- [ ] Green indicator appears
- [ ] Tap to place
- [ ] Containers appear anchored
- [ ] Can interact with balls

---

## Events for Integration

Subscribe to AR events:

```csharp
// When surface is ready for placement
ARPlacementManager.OnPlacementReady += () => {
    // Show "Tap to place" UI
};

// When placement is confirmed
ARPlacementManager.OnPlacementComplete += (Pose pose) => {
    // Start game
    GameManager.Instance.SetGameState(GameState.Playing);
};

// When tracking is lost
ARPlacementManager.OnTrackingLost += () => {
    // Show warning UI
};

// When tracking restored
ARPlacementManager.OnTrackingRestored += () => {
    // Hide warning
};
```

---

## Key Properties

### ARPlacementManager

```csharp
bool IsPlaced              // Is game placed in AR?
ARAnchor CurrentAnchor     // Current AR anchor
Transform GetContainerParent()  // Where to spawn containers

void TryPlaceContainers()  // Manual placement trigger
void ResetPlacement()      // Clear and re-place
```

### ARSessionManager

```csharp
bool IsSessionReady        // Is AR ready?
Camera GetARCamera()       // AR camera reference

void ResetSession()        // Restart AR tracking
void PauseSession()        // Pause AR (app background)
void ResumeSession()       // Resume AR (app foreground)
```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| No green indicator | Move device, ensure good lighting |
| Tracking lost | Return to original placement area |
| Containers drift | Surface too plain, use textured area |
| App crashes on launch | Check XR Plugin installed correctly |
| Black screen | Camera permissions not granted |

---

## Feature Comparison

| Feature | Without AR | With AR |
|---------|-----------|---------|
| Placement | Grid in front of camera | Real-world surface anchor |
| Stability | Containers float | Anchored to room |
| Scale | Virtual units | Real-world meters |
| Interaction | Raycasts from camera | World-space gestures |
| Immersion | Low | High (containers "exist" in room) |

---

## Performance Notes

- AR tracking uses ~15-20% CPU
- Plane detection most intensive (first 5-10 seconds)
- After placement, overhead is minimal
- Disable plane detection after placement to save battery

```csharp
// After placement
planeManager.enabled = false;  // Done in ARPlacementManager
```

---

## Next: MediaPipe Hands

AR is ready! Next step is replacing simulated hand tracking with MediaPipe:

1. Install MediaPipe Unity Plugin
2. Update HandTrackingManager to use MediaPipe
3. Map landmarks to world space using AR camera
4. Calibrate gesture thresholds for real hands

See `docs/interaction_flow.md` for gesture specifications.

---

## Files to Review

- **Setup:** [AR_SETUP.md](file:///c:/Users/tevin/Desktop/Projects/AR_ColorSortGame/docs/AR_SETUP.md)
- **Implementation:** [ARPlacementManager.cs](file:///c:/Users/tevin/Desktop/Projects/AR_ColorSortGame/Assets/Scripts/AR/ARPlacementManager.cs)
- **Game Integration:** [GameManager.cs](file:///c:/Users/tevin/Desktop/Projects/AR_ColorSortGame/Assets/Scripts/Core/GameManager.cs)
