import * as THREE from 'three';

export class Ball {
    constructor(id, color) {
        this.id = id;
        this.color = color;
        this.mesh = null;

        // State
        this.currentContainer = null;
        this.targetPosition = new THREE.Vector3();
        this.isBeingDragged = false;

        this._initMesh();
    }

    _initMesh() {
        const geometry = new THREE.SphereGeometry(0.06, 32, 32);
        const material = new THREE.MeshPhongMaterial({
            color: this.color,
            shininess: 100,
            emissive: this.color,
            emissiveIntensity: 0.2
        });

        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.name = `ball_${this.id}`;
        this.mesh.userData = { type: 'ball', instance: this };
    }

    setTargetContainer(container, index) {
        this.currentContainer = container;
        // Get position relative to the same parent as the ball (which is gameGroup)
        this.targetPosition.copy(container.getBallPosition(index, this.mesh.parent));
    }

    update(deltaTime) {
        if (!this.isBeingDragged && this.mesh.position.distanceTo(this.targetPosition) > 0.001) {
            // Smooth lerp to target position
            this.mesh.position.lerp(this.targetPosition, 0.1);
        }
    }

    setColor(color) {
        this.color = color;
        this.mesh.material.color.set(color);
        this.mesh.material.emissive.set(color);
    }
}
