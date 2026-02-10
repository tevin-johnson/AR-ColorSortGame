import * as THREE from 'three';

/**
 * Creates 3D interactive buttons for AR interaction
 */
export class SpatialUI {
    constructor(scene) {
        this.scene = scene;
        this.group = new THREE.Group();
        this.group.name = "SpatialUI";
        this.scene.add(this.group);

        this.buttons = [];
    }

    createButton(id, label, position, color, callback) {
        const buttonGroup = new THREE.Group();
        buttonGroup.position.copy(position);

        // Smaller button plate
        const geometry = new THREE.CircleGeometry(0.06, 32);
        const material = new THREE.MeshPhongMaterial({
            color: color,
            emissive: color,
            emissiveIntensity: 0.4,
            transparent: true,
            opacity: 0.9,
            side: THREE.DoubleSide,
            depthWrite: false
        });

        const plate = new THREE.Mesh(geometry, material);
        buttonGroup.add(plate);

        // Add a small "border" to make it look less like a ball fragment
        const ringGeom = new THREE.RingGeometry(0.06, 0.07, 32);
        const ringMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
        const ring = new THREE.Mesh(ringGeom, ringMat);
        buttonGroup.add(ring);

        // Interaction data
        buttonGroup.userData = {
            type: 'ui_button',
            id: id,
            callback: callback,
            color: color
        };

        this.group.add(buttonGroup);
        this.buttons.push(buttonGroup);

        return buttonGroup;
    }

    setupGameButtons(manager) {
        this.group.clear();
        this.buttons = [];

        // Control Row: Positioned MUCH LOWER and closer to bottom of view
        const rowY = -0.1; // Game is at -0.2 + 0.4 = 0.2. This puts buttons at world Y: -0.3
        const rowZ = 0.4;  // Closer to camera for better hand reach

        this.createButton('Undo', 'UNDO', new THREE.Vector3(-0.3, rowY, rowZ), 0x3b82f6, () => manager.undo());
        this.createButton('Hint', 'HINT', new THREE.Vector3(0, rowY, rowZ), 0x10b981, () => eventBus.emit('GIVE_HINT'));
        this.createButton('Restart', 'RESET', new THREE.Vector3(0.3, rowY, rowZ), 0xef4444, () => manager.resetLevel());

        // Add a "shelf" plate behind the buttons
        const shelfGeom = new THREE.PlaneGeometry(0.8, 0.2);
        const shelfMat = new THREE.MeshPhongMaterial({
            color: 0x000000,
            transparent: true,
            opacity: 0.6,
            side: THREE.DoubleSide
        });
        const shelf = new THREE.Mesh(shelfGeom, shelfMat);
        shelf.position.set(0, rowY, rowZ - 0.02);
        this.group.add(shelf);

        // Add simple symbolic markers for each button
        this.buttons.forEach(btn => {
            const id = btn.userData.id;
            let symbol;
            if (id === 'Undo') {
                symbol = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.005, 8, 16, Math.PI * 1.5), new THREE.MeshBasicMaterial({ color: 0xffffff }));
                symbol.rotation.z = Math.PI * 0.5;
            } else if (id === 'Hint') {
                symbol = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
            } else { // Restart
                symbol = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.005, 8, 16), new THREE.MeshBasicMaterial({ color: 0xffffff }));
            }
            symbol.position.z = 0.01;
            btn.add(symbol);
        });
    }
}

// Simple event bus handle for cross-component triggers
export const eventBus = {
    listeners: {},
    on(event, cb) { if (!this.listeners[event]) this.listeners[event] = []; this.listeners[event].push(cb); },
    emit(event, data) { if (this.listeners[event]) this.listeners[event].forEach(cb => cb(data)); }
};
