# Web AR Running Guide

Because WebXR and Camera access require a secure context (HTTPS) or a local server, follow these steps to run the game.

## 1. Prerequisites
- **Node.js** installed on your machine.
- A modern mobile browser (Chrome on Android or a WebXR-compatible browser on iOS).

## 2. Launch Local Server
1. Open your terminal in the `web/` directory.
2. Run the following command **exactly**:
   ```bash
   node server.js
   ```
3. You should see: `🚀 Web AR Color Sort Server Running!`

## 3. Testing on PC (Webcam AR)
1. Open your browser to `http://localhost:8081`.
2. Click **ENTER AR**.
3. Grant camera permissions.
4. Your webcam feed will appear as the background.
5. Click **PLACE CONTAINERS** to start the game in your room!
6. Use your hand in front of the camera to pinch and sort balls.

## 4. Testing without AR
1. Open your browser to `http://localhost:8081`.
2. Click **TEST WITHOUT AR**.

## 4. Testing in AR (Mobile)
To use AR, the browser requires **HTTPS**. You have two options:

### Option A: Using a Tunnel (Recommended)
Use **ngrok** to expose your local server securely:
1. In a new terminal, run: `ngrok http 8081`.
2. Copy the `https://...` URL provided by ngrok.
3. Open that URL on your mobile phone.

### Option B: Local IP (Android Only)
1. Find your computer's local IP address (e.g., `192.168.1.5`).
2. Open `http://192.168.1.5:8081` on your Android Chrome browser.
3. **Note:** You may need to enable "Insecure origins treated as secure" in `chrome://flags` on your phone for it to work without HTTPS.

## 5. High-Level Gameplay
1. Click **ENTER AR**.
2. **Move your phone** slowly to scan the floor or table.
3. When the white ring (reticle) appears on the floor, click **PLACE CONTAINERS**.
4. The game containers will appear anchored to that spot!
5. Use your hand in front of the camera (MediaPipe integration pending) or tap/drag to sort.

---

## Technical Stack
- **Engine**: Three.js
- **AR**: WebXR Device API
- **Feedback**: Web Audio API & Vibration API
