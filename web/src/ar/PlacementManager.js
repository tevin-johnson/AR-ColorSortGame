import * as THREE from 'three';

export class PlacementManager {
    constructor(renderer, scene) {
        this.renderer = renderer;
        this.scene = scene;
        this.hitTestSource = null;
        this.hitTestSourceRequested = false;

        // Reticle (Placement Indicator)
        this.reticle = new THREE.Mesh(
            new THREE.RingGeometry(0.1, 0.11, 32).rotateX(-Math.PI / 2),
            new THREE.MeshBasicMaterial()
        );
        this.reticle.matrixAutoUpdate = false;
        this.reticle.visible = false;
        this.scene.add(this.reticle);

        this.isPlaced = false;
    }

    update(timestamp, frame) {
        if (this.isPlaced) return;

        if (frame) {
            const referenceSpace = this.renderer.xr.getReferenceSpace();
            const session = this.renderer.xr.getSession();

            if (this.hitTestSourceRequested === false) {
                session.requestReferenceSpace('viewer').then((referenceSpace) => {
                    session.requestHitTestSource({ space: referenceSpace }).then((source) => {
                        this.hitTestSource = source;
                    });
                });

                session.addEventListener('end', () => {
                    this.hitTestSourceRequested = false;
                    this.hitTestSource = null;
                });

                this.hitTestSourceRequested = true;
            }

            if (this.hitTestSource) {
                const hitTestResults = frame.getHitTestResults(this.hitTestSource);

                if (hitTestResults.length) {
                    const hit = hitTestResults[0];
                    this.reticle.visible = true;
                    this.reticle.matrix.fromArray(hit.getPose(referenceSpace).transform.matrix);

                    // Trigger UI update
                    const placeBtn = document.getElementById('place-btn');
                    if (placeBtn) placeBtn.classList.remove('hidden');
                } else {
                    this.reticle.visible = false;
                    const placeBtn = document.getElementById('place-btn');
                    if (placeBtn) placeBtn.classList.add('hidden');
                }
            }
        }
    }

    getPlacementPose() {
        if (!this.reticle.visible) return null;
        return {
            position: new THREE.Vector3().setFromMatrixPosition(this.reticle.matrix),
            rotation: new THREE.Euler().setFromRotationMatrix(this.reticle.matrix)
        };
    }

    hideReticle() {
        this.reticle.visible = false;
        this.isPlaced = true;
    }
}
