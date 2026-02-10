# AR Foundation Setup Guide

Quick setup guide for integrating AR Foundation with the AR Color Sort game.

## Prerequisites

- Unity 2021.3 LTS or later
- Mobile device with ARCore (Android 7.0+) or ARKit (iOS 11+)
- USB cable for device connection

## Installation Steps

### 1. Install AR Foundation Packages

1. Open **Window → Package Manager**
2. Switch to "Unity Registry"
3. Install the following packages:
   - **AR Foundation** (latest version)
   - **ARCore XR Plugin** (for Android)
   - **ARKit XR Plugin** (for iOS)

### 2. Project Settings

#### For Android (ARCore)

1. **File → Build Settings**
   - Switch platform to Android
   - Set minimum API level to **24** (Android 7.0)

2. **Edit → Project Settings → Player**
   - **Android tab → Other Settings**
   - Graphics APIs: Remove Vulkan, keep **OpenGLES3**
   - Package Name: `com.yourname.arcolorsort`
   - Minimum API Level: **Android 7.0 (API 24)**
   - **XR Plug-in Management**
     - Enable **ARCore**

#### For iOS (ARKit)

1. **File → Build Settings**
   - Switch platform to iOS

2. **Edit → Project Settings → Player**
   - **iOS tab → Other Settings**
   - Camera Usage Description: "AR is used for placing game containers"
   - Target minimum iOS Version: **11.0**
   - Architecture: **ARM64**
   - **XR Plug-in Management**
     - Enable **ARKit**

### 3. Scene Setup

#### Create AR Camera

1. Delete the existing Main Camera
2. **Right-click in Hierarchy → XR → AR Session Origin**
3. **Right-click in Hierarchy → XR → AR Session**

This creates:
- **AR Session Origin** (contains AR Camera)
- **AR Session** (manages AR lifecycle)

#### Add AR Components

1. Select **AR Session Origin**
2. **Add Component → AR Plane Manager**
3. **Add Component → AR Raycast Manager**
4. **Add Component → AR Anchor Manager**

#### Add Game Components

1. Create empty GameObject: **"AR Systems"**
2. Add components:
   - `ARSessionManager.cs`
   - `ARPlacementManager.cs`
   - `ARPlacementUI.cs` (optional, for UI)

3. Create empty GameObject: **"Game Managers"**
4. Add `GameInitializer.cs`
   - Check "Use AR Placement"

### 4. Configure ARPlacementManager

In Inspector for AR Systems:

1. **AR Components** (auto-assigned):
   - AR Raycast Manager → (drag from AR Session Origin)
   - AR Plane Manager → (drag from AR Session Origin)
   - AR Anchor Manager → (drag from AR Session Origin)

2. **Placement Settings**:
   - Container Grid Prefab: (assign if you have one)
   - Min Plane Size: 0.5 (50cm minimum surface)

### 5. Build for Device

#### Android

1. Connect Android device via USB
2. Enable **USB Debugging** on device
3. **File → Build Settings → Build and Run**

#### iOS

1. **File → Build Settings → Build**
2. Open generated Xcode project
3. Set Development Team in Xcode
4. Build and run to device

## Testing AR Placement

1. Launch app on device
2. **Move device** to scan for horizontal surfaces (tables, floor)
3. **Green indicator** appears when suitable surface found
4. **Tap screen** to place containers
5. Containers anchor to real-world surface
6. Start playing with hand gestures!

## Troubleshooting

### "ARCore/ARKit not supported"
- Device must support ARCore (Android 7.0+) or ARKit (iOS 11+)
- Check device compatibility lists

### No planes detected
- Ensure good lighting
- Point camera at textured surfaces  
- Move device slowly to scan

### Tracking lost frequently
- Use well-lit environment
- Avoid reflective/plain surfaces
- Keep device pointed at anchor area

### Containers not appearing
- Check containerPrefab is assigned in GameManager
- Verify AR placement completed (check logs)
- Ensure containerParent is set correctly

## Code Integration Points

The AR system integrates with your game via:

```csharp
// Wait for AR placement before starting game
GameManager.useARPlacement = true;

// Containers automatically parent to AR anchor
containerParent = ARPlacementManager.Instance.GetContainerParent();

// Reset placement if needed
ARPlacementManager.Instance.ResetPlacement();
```

## Next Steps

- Add MediaPipe Hands for real hand tracking
- Customize placement indicator visuals
- Add AR coaching overlay (iOS)
- Implement relocalization UI
- Add cloud anchors for multiplayer

---

**AR is now integrated!** Containers will appear anchored to real-world surfaces when you tap to place them.
