import * as THREE from 'three';

export class Container {
    constructor(id, capacity = 4) {
        this.id = id;
        this.capacity = capacity;
        this.balls = [];

        // Three.js elements
        this.mesh = null;
        this.group = new THREE.Group();
        this.highlightMesh = null;

        this._initMeshes();
    }

    _initMeshes() {
        // Larger glass cylinder
        const geometry = new THREE.CylinderGeometry(0.12, 0.12, 0.6, 32, 1, true);
        const material = new THREE.MeshPhongMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.25,
            side: THREE.DoubleSide,
            depthWrite: false, // Prevents transparent sorting artifacts
            shininess: 100
        });

        this.mesh = new THREE.Mesh(geometry, material);
        this.group.add(this.mesh);

        // Base
        const baseGeom = new THREE.CylinderGeometry(0.125, 0.125, 0.02, 32);
        const baseMat = new THREE.MeshPhongMaterial({ color: 0x444444 });
        const base = new THREE.Mesh(baseGeom, baseMat);
        base.position.y = -0.3;
        this.group.add(base);

        // Highlight for valid/invalid drop
        const highGeom = new THREE.CylinderGeometry(0.14, 0.14, 0.62, 32, 1, true);
        const highMat = new THREE.MeshBasicMaterial({
            color: 0x00ff00,
            transparent: true,
            opacity: 0,
            side: THREE.DoubleSide
        });
        this.highlightMesh = new THREE.Mesh(highGeom, highMat);
        this.group.add(this.highlightMesh);

        // Name for raycasting
        this.group.name = `container_${this.id}`;
        this.group.userData = { type: 'container', instance: this };
    }

    getBalls() {
        return this.balls;
    }

    getTopBall() {
        return this.balls[this.balls.length - 1];
    }

    pushBall(ball) {
        if (this.balls.length >= this.capacity) return false;

        this.balls.push(ball);
        ball.setTargetContainer(this, this.balls.length - 1);
        return true;
    }

    popBall() {
        return this.balls.pop();
    }

    isMonochromaticOrEmpty() {
        if (this.balls.length === 0) return true;
        if (this.balls.length < this.capacity) return false;

        const firstColor = this.balls[0].color;
        return this.balls.every(b => b.color === firstColor);
    }

    setHighlight(color, visible) {
        if (this.highlightMesh) {
            this.highlightMesh.material.color.set(color);
            this.highlightMesh.material.opacity = visible ? 0.3 : 0;
        }
    }

    getBallPosition(index, parent) {
        // Calculate position for a ball at index
        const startY = -0.22;
        const spacing = 0.14;
        const pos = new THREE.Vector3(0, startY + (index * spacing), 0);

        // Convert local position of container to local position of the provided parent (usually gameGroup)
        this.group.updateMatrixWorld();
        const worldPos = this.group.localToWorld(pos);
        if (parent) {
            parent.updateMatrixWorld();
            return parent.worldToLocal(worldPos);
        }
        return worldPos;
    }
}
