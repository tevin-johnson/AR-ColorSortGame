# Project Startup & Running Guide

To get the AR Color Sort game running on your machine, follow these steps:

## 1. Prerequisites
- **Unity Hub** installed.
- **Unity Editor 2021.3 LTS** (or newer) installed.
- A mobile device (Android/iOS) for the full AR experience, or just your PC for the **Simulated Mode**.

## 2. Open the Project
1. Open **Unity Hub**.
2. Click **Add** → **Add project from disk**.
3. Select the `AR_ColorSortGame` folder.
4. Open the project (it may take a few minutes to import assets for the first time).

## 3. Automated Scene Setup
I have provided an Editor script to help you set up the game scene instantly:
1. In the Unity Project window, go to **Assets/Scripts/Editor** (create this folder if it doesn't exist).
2. Look for the menu item **AR Color Sort → Setup Game Scene** at the top of the Unity window.
3. Click it. This will automatically:
   - Create a new scene.
   - Set up the AR Camera and Session.
   - Instantiate all the necessary Game Managers.
   - Configure the AR Placement and Interaction systems.

## 4. Creating Visual Assets (Prefabs)
Unity requires physical 3D models (Prefabs) to render the game. You'll need to create two basic prefabs:

### A. Container Prefab
1. Right-click in the Hierarchy → **3D Object → Cylinder**.
2. Scale it to `(0.1, 0.2, 0.1)` (tall and thin).
3. Add the `Container.cs` and `ContainerVisuals.cs` scripts to it.
4. Drag it into a folder named **Assets/Prefabs** to create the prefab.
5. Delete it from the Hierarchy.

### B. Ball Prefab
1. Right-click in the Hierarchy → **3D Object → Sphere**.
2. Scale it to `(0.08, 0.08, 0.08)` (fits inside the cylinder).
3. Add the `Ball.cs` script to it.
4. Add a **Rigidbody** component.
5. Drag it into the **Assets/Prefabs** folder.
6. Delete it from the Hierarchy.

### C. Assign to GameManager
1. Find the **GameManager** object in your scene.
2. Drag your new **Container Prefab** and **Ball Prefab** into the respective slots in the GameManager inspector.

## 5. Running the Game

### Method A: Editor Simulation (Fastest)
1. In the Unity Editor, press the **Play** button (▶️).
2. Because the `HandTrackingManager` is in **Simulated Mode**, you can:
   - **Move the Mouse** to move the virtual hand.
   - **Click & Hold** to "Pinch" (grab a ball).
   - **Drag & Release** to sort!

### Method B: Mobile AR (Full Experience)
1. Go to **File → Build Settings**.
2. Switch platform to **Android** or **iOS**.
3. Enable **ARCore** or **ARKit** in Project Settings (see `docs/AR_SETUP.md` for details).
4. Click **Build and Run** with your phone connected.
5. **Scan your floor/table** until the green indicator appears, then **Tap** to place the game!

---

## Need Help?
Check the [walkthrough.md](file:///C:/Users/tevin/.gemini/antigravity\brain\7832dc15-11ad-44a2-bb5c-c78bb79bb718\walkthrough.md) for a deep dive into how the code works!
