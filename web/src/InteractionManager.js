import * as THREE from 'three';
import { instance as GameManager } from './logic/GameManager.js';
import { MoveValidator } from './logic/MoveValidator.js';
import { instance as Feedback } from './feedback/FeedbackManager.js';

export class InteractionManager {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();

        this.draggedBall = null;
        this.sourceContainer = null;
        this.hoveredContainer = null;
        this.hoveredButton = null;

        this._worldPos = new THREE.Vector3();
        this._containerPos = new THREE.Vector3();

        // Debug Pointer
        const debugGeom = new THREE.SphereGeometry(0.02, 16, 16);
        const debugMat = new THREE.MeshBasicMaterial({ color: 0xffff00 });
        this.debugPointer = new THREE.Mesh(debugGeom, debugMat);
        this.debugPointer.visible = false;
        this.scene.add(this.debugPointer);

        // Plane for dragging (Restored)
        this.dragPlane = new THREE.Plane();
        this.planeNormal = new THREE.Vector3(0, 0, 1);
        this.intersectionPoint = new THREE.Vector3();
    }

    onPinchStart(point) {
        if (!point) return;

        if (this.draggedBall) {
            console.warn("Interaction: Already dragging ball! Force resetting state.");
            this._attemptDrop(); // Safety cleanup
        }

        this.mouse.x = point.x * 2 - 1;
        this.mouse.y = -(point.y * 2 - 1);

        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.scene.children, true);

        console.log("Interaction: Pinch Start at", this.mouse.x.toFixed(2), this.mouse.y.toFixed(2), "Hits:", intersects.length);

        if (intersects.length > 0) {
            this.debugPointer.position.copy(intersects[0].point);
            this.debugPointer.visible = true;
        } else {
            this.debugPointer.visible = false;
        }

        let targetContainer = null;

        for (const hit of intersects) {
            let obj = hit.object;
            while (obj && !obj.userData.type) obj = obj.parent;

            if (obj) {
                // Handle UI Buttons
                if (obj.userData.type === 'ui_button') {
                    console.log("Interaction: Triggered UI Button", obj.userData.id);
                    if (obj.userData.callback) obj.userData.callback();
                    Feedback.onPickup(); // Light haptic
                    return;
                }

                // Handle Balls/Containers
                if (obj.userData.type === 'ball') {
                    const ball = obj.userData.instance;
                    if (ball.currentContainer && ball === ball.currentContainer.getTopBall()) {
                        this._grabBall(ball.currentContainer);
                        return;
                    }
                } else if (obj.userData.type === 'container') {
                    targetContainer = obj.userData.instance;
                }
            }
        }

        if (targetContainer && targetContainer.balls.length > 0) {
            this._grabBall(targetContainer);
        }
    }

    _grabBall(container) {
        this.sourceContainer = container;
        this.draggedBall = container.popBall();
        this.draggedBall.isBeingDragged = true;
        Feedback.onPickup();

        this.draggedBall.mesh.getWorldPosition(this._worldPos);
        this.planeNormal.set(0, 0, 1).applyQuaternion(this.camera.quaternion);
        this.dragPlane.setFromNormalAndCoplanarPoint(this.planeNormal, this._worldPos);

        console.log("Interaction: Grabbed top ball from container", container.id);
    }

    onPinchHold(point) {
        if (point) {
            this.mouse.x = point.x * 2 - 1;
            this.mouse.y = -(point.y * 2 - 1);
            this.raycaster.setFromCamera(this.mouse, this.camera);

            const intersects = this.raycaster.intersectObjects(this.scene.children, true);
            if (intersects.length > 0) {
                this.debugPointer.position.copy(intersects[0].point);
                this.debugPointer.visible = true;
            } else {
                this.debugPointer.visible = false;
            }

            if (this.draggedBall) {
                if (this.raycaster.ray.intersectPlane(this.dragPlane, this.intersectionPoint)) {
                    const parent = this.draggedBall.mesh.parent;
                    if (parent) {
                        parent.updateMatrixWorld();
                        const localTarget = parent.worldToLocal(this.intersectionPoint.clone());
                        this.draggedBall.mesh.position.lerp(localTarget, 0.4);
                    }
                }
                this._checkContainerHover();
            } else {
                this._checkButtonHover();
            }
        }
    }

    onPinchRelease() {
        if (this.draggedBall) {
            this._attemptDrop();
        }
    }

    _checkButtonHover() {
        const intersects = this.raycaster.intersectObjects(this.scene.children, true);
        let found = null;
        for (const hit of intersects) {
            let obj = hit.object;
            while (obj && !obj.userData.type) obj = obj.parent;
            if (obj && obj.userData.type === 'ui_button') {
                found = obj;
                break;
            }
        }

        if (this.hoveredButton !== found) {
            if (this.hoveredButton) this.hoveredButton.scale.setScalar(1.0);
            this.hoveredButton = found;
            if (this.hoveredButton) this.hoveredButton.scale.setScalar(1.2);
        }
    }

    _checkContainerHover() {
        if (!this.draggedBall) return;

        this.draggedBall.mesh.getWorldPosition(this._worldPos);
        let closest = null;
        let minDistance = 0.4;

        GameManager.containers.forEach(container => {
            if (container === this.sourceContainer) return;
            container.group.getWorldPosition(this._containerPos);
            const dx = this._worldPos.x - this._containerPos.x;
            const dz = this._worldPos.z - this._containerPos.z;
            const d = Math.sqrt(dx * dx + dz * dz);

            if (d < minDistance) {
                minDistance = d;
                closest = container;
            }
        });

        if (this.hoveredContainer !== closest) {
            if (this.hoveredContainer) this.hoveredContainer.setHighlight(0, false);
            this.hoveredContainer = closest;
            if (this.hoveredContainer) {
                const isValid = MoveValidator.validateDrop(this.draggedBall, this.hoveredContainer) === 'valid';
                this.hoveredContainer.setHighlight(isValid ? 0x00ff00 : 0xff0000, true);
            }
        }
    }

    _attemptDrop() {
        if (!this.draggedBall) return;

        let success = false;
        if (this.hoveredContainer) {
            success = GameManager.executeMove(this.sourceContainer, this.hoveredContainer, this.draggedBall);
        }

        if (!success && this.sourceContainer) {
            this.sourceContainer.pushBall(this.draggedBall);
            Feedback.onError();
        } else if (success) {
            Feedback.onSuccess();
        }

        if (this.hoveredContainer) this.hoveredContainer.setHighlight(0, false);
        this.draggedBall.isBeingDragged = false;
        this.draggedBall = null;
        this.sourceContainer = null;
        this.hoveredContainer = null;
        this.debugPointer.visible = false;
    }
}
