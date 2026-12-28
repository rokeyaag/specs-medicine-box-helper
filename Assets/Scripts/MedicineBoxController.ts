/**
 * MedicineBoxController — Owns InteractionKit lid toggle animation, 5 medicine
 * Interactable + InteractableManipulation grab/tap/release handling, active-dose
 * due indicators, and slot return behavior.
 *
 * Size reason: single cohesive controller owning lid animation, 5 medicine manipulators, and procedural slot rings.
 *
 * Connections:
 * - @input boxLidObject + 5 medicine wrapper SceneObjects authored by bootstrap
 * - Emits onLidToggled, onMedicineSelected, onMedicineReturned, onSelectedMedicineMoved
 *
 * Lifecycle:
 * - onAwake: validate inputs and bind OnStartEvent / UpdateEvent
 * - onStart: configure colliders, InteractionKit Interactable + InteractableManipulation, and indicators
 */

import { Interactable } from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable";
import { InteractableManipulation } from "InteractionKit.lspkg/Components/Interaction/InteractableManipulation/InteractableManipulation";
import Event, { PublicApi } from "InteractionKit.lspkg/Utils/Event";
import {
    LID_CONTRACT,
    MEDICINE_IDS,
    MEDICINE_SLOT_CONTRACTS,
    MedicineId,
} from "./MedicineBoxSceneContracts";

interface MedicineRuntimeEntry {
    id: MedicineId;
    root: SceneObject;
    visualChild: SceneObject | null;
    interactable: Interactable;
    slotWorldPos: vec3;
    slotWorldRot: quat;
    grabStartPos: vec3;
    isHeld: boolean;
    isReturning: boolean;
    isDueHighlighted: boolean;
    dueIndicatorObj: SceneObject | null;
}

@component
export class MedicineBoxController extends BaseScriptComponent {
    @ui.label('<span style="color: #60A5FA;">MedicineBoxController – Lid, grab/pinch & due indicators</span>')
    @ui.separator
    @ui.group_start("References")
    @input @hint("Wrapper SceneObject for MedicineBoxLid") boxLidObject!: SceneObject;
    @input @allowUndefined @hint("Optional pre-attached Interactable on boxLidObject") boxLidInteractable: Interactable | null = null;
    @input @hint("Wrapper SceneObject for MedicineBottleBlue") bottleBlueObject!: SceneObject;
    @input @hint("Wrapper SceneObject for MedicineVialAmber") vialAmberObject!: SceneObject;
    @input @hint("Wrapper SceneObject for MedicineBlisterPack") blisterPackObject!: SceneObject;
    @input @hint("Wrapper SceneObject for MedicineInhalerTeal") inhalerTealObject!: SceneObject;
    @input @hint("Wrapper SceneObject for MedicineCartonCoral") cartonCoralObject!: SceneObject;
    @input @allowUndefined @hint("Optional material cloned for due-highlight slot rings") dueHighlightMaterial: Material | null = null;
    @ui.group_end
    @ui.separator
    @ui.group_start("Settings")
    @input @hint("Render collider wireframes for hit-zone debugging") debugColliders: boolean = false;
    @input @hint("Local/world Z slide offset (cm) when the lid is open") lidOpenSlideZCm: number = -21;
    @input @hint("Local/world Y lift offset (cm) when the lid slides open") lidOpenLiftYCm: number = 0.5;
    @input @hint("Snap-back radius (cm) around a compartment slot on release") putBackRadiusCm: number = 7.0;
    @input("vec4", "{0.18, 0.92, 0.82, 1.0}") @widget(new ColorWidget())
    @hint("Highlight color for due medicine slot rings") dueHighlightColor: vec4 = new vec4(0.18, 0.92, 0.82, 1.0);
    @ui.group_end

    private onLidToggledEvent = new Event<void>();
    public readonly onLidToggled: PublicApi<void> = this.onLidToggledEvent.publicApi();
    private onMedicineSelectedEvent = new Event<string>();
    public readonly onMedicineSelected: PublicApi<string> = this.onMedicineSelectedEvent.publicApi();
    private onMedicineReturnedEvent = new Event<string>();
    public readonly onMedicineReturned: PublicApi<string> = this.onMedicineReturnedEvent.publicApi();
    private onSelectedMedicineMovedEvent = new Event<vec3>();
    public readonly onSelectedMedicineMoved: PublicApi<vec3> = this.onSelectedMedicineMovedEvent.publicApi();

    private isBoxOpen: boolean = false;
    private lidClosedPos: vec3 = LID_CONTRACT.closedWorldPos;
    private lidOpenPos: vec3 = LID_CONTRACT.closedWorldPos;
    private lidAnimProgress: number = 0;
    private activeSelectedId: string | null = null;
    private entries: MedicineRuntimeEntry[] = [];
    private entriesById: Map<string, MedicineRuntimeEntry> = new Map<string, MedicineRuntimeEntry>();
    private initialized: boolean = false;

    onAwake(): void {
        if (
            !this.boxLidObject || !this.bottleBlueObject || !this.vialAmberObject ||
            !this.blisterPackObject || !this.inhalerTealObject || !this.cartonCoralObject
        ) {
            console.error("[MedicineBoxController] Missing required SceneObject @input references.");
            return;
        }
        this.createEvent("OnStartEvent").bind(() => this.onStart());
        this.createEvent("UpdateEvent").bind(() => this.onUpdate());
    }

    private onStart(): void {
        if (this.initialized) return;
        this.initialized = true;
        this.setupLid();
        this.setupMedicines();
        this.setBoxOpen(false);
    }

    public setBoxOpen(open: boolean): void {
        this.isBoxOpen = open;
        for (let i = 0; i < this.entries.length; i++) {
            const entry = this.entries[i];
            entry.interactable.enabled = open;
            if (!open) {
                entry.isHeld = false;
                entry.isReturning = true;
            }
        }
        if (!open) {
            this.activeSelectedId = null;
        }
    }

    public updateDueHighlights(dueCheck: (id: string) => boolean): void {
        for (let i = 0; i < this.entries.length; i++) {
            const entry = this.entries[i];
            const showDue = this.isBoxOpen && dueCheck(entry.id);
            entry.isDueHighlighted = showDue;
            if (entry.dueIndicatorObj && !isNull(entry.dueIndicatorObj)) {
                entry.dueIndicatorObj.enabled = showDue;
            }
            if (!showDue && entry.visualChild && !isNull(entry.visualChild)) {
                entry.visualChild.getTransform().setLocalPosition(vec3.zero());
            }
        }
    }

    public returnMedicineToSlot(id: string): void {
        const entry = this.entriesById.get(id);
        if (!entry) return;
        entry.isHeld = false;
        entry.isReturning = true;
        if (this.activeSelectedId === id) {
            this.activeSelectedId = null;
        }
    }

    public getMedicineWorldPosition(id: string): vec3 | null {
        const entry = this.entriesById.get(id);
        if (!entry || isNull(entry.root)) return null;
        return entry.root.getTransform().getWorldPosition();
    }

    private setupLid(): void {
        this.lidClosedPos = this.boxLidObject.getTransform().getWorldPosition();
        this.lidOpenPos = new vec3(
            this.lidClosedPos.x,
            this.lidClosedPos.y + this.lidOpenLiftYCm,
            this.lidClosedPos.z + this.lidOpenSlideZCm
        );
        this.ensureBoxCollider(
            this.boxLidObject, "LidCollider", LID_CONTRACT.colliderSizeCm, LID_CONTRACT.colliderCenterOffsetCm
        );
        let interactable = this.boxLidInteractable;
        if (!interactable || isNull(interactable)) {
            interactable = this.boxLidObject.getComponent(Interactable.getTypeName()) as Interactable | null;
        }
        if (!interactable) {
            interactable = this.boxLidObject.createComponent(Interactable.getTypeName()) as Interactable;
        }
        interactable.targetingMode = 3; // Direct | Indirect
        interactable.onTriggerEnd.add(() => this.onLidToggledEvent.invoke());
        this.boxLidInteractable = interactable;
    }

    private setupMedicines(): void {
        const pairs: Array<[MedicineId, SceneObject]> = [
            [MEDICINE_IDS.BOTTLE_BLUE, this.bottleBlueObject],
            [MEDICINE_IDS.VIAL_AMBER, this.vialAmberObject],
            [MEDICINE_IDS.BLISTER_PACK, this.blisterPackObject],
            [MEDICINE_IDS.INHALER_TEAL, this.inhalerTealObject],
            [MEDICINE_IDS.CARTON_CORAL, this.cartonCoralObject],
        ];
        const baseHighlightMat = this.resolveHighlightMaterial(pairs[0][1]);
        const ringMesh = this.buildRingMesh(2.2, 2.85, 24);

        for (let i = 0; i < pairs.length; i++) {
            const [id, root] = pairs[i];
            const contract = MEDICINE_SLOT_CONTRACTS[id];
            const rootTransform = root.getTransform();
            const slotWorldPos = rootTransform.getWorldPosition();
            const slotWorldRot = rootTransform.getWorldRotation();

            // Create centered child collider before Interactable so InteractionManager indexes it on awake
            this.ensureBoxCollider(root, `${id}_Collider`, contract.colliderSizeCm, contract.colliderCenterOffsetCm);

            let interactable = root.getComponent(Interactable.getTypeName()) as Interactable | null;
            if (!interactable) {
                interactable = root.createComponent(Interactable.getTypeName()) as Interactable;
            }
            interactable.targetingMode = 3;
            interactable.enableInstantDrag = true;

            let manipulation = root.getComponent(InteractableManipulation.getTypeName()) as InteractableManipulation | null;
            if (!manipulation) {
                manipulation = root.createComponent(InteractableManipulation.getTypeName()) as InteractableManipulation;
            }
            manipulation.setManipulateRoot(rootTransform);
            manipulation.setCanTranslate(true);
            manipulation.setCanRotate(false);
            manipulation.setCanScale(false);
            manipulation.setNewInteractable(interactable);

            const entry: MedicineRuntimeEntry = {
                id,
                root,
                visualChild: this.findVisualChild(root),
                interactable,
                slotWorldPos,
                slotWorldRot,
                grabStartPos: slotWorldPos,
                isHeld: false,
                isReturning: false,
                isDueHighlighted: false,
                dueIndicatorObj: this.createDueIndicator(id, slotWorldPos, ringMesh, baseHighlightMat),
            };
            this.bindMedicineEvents(entry, manipulation);
            this.entries.push(entry);
            this.entriesById.set(id, entry);
        }
    }

    private bindMedicineEvents(entry: MedicineRuntimeEntry, manipulation: InteractableManipulation): void {
        manipulation.onManipulationStart.add(() => {
            if (!this.isBoxOpen) return;
            entry.isHeld = true;
            entry.isReturning = false;
            entry.grabStartPos = entry.root.getTransform().getWorldPosition();
            if (entry.visualChild && !isNull(entry.visualChild)) {
                entry.visualChild.getTransform().setLocalPosition(vec3.zero());
            }
            this.activeSelectedId = entry.id;
            this.onMedicineSelectedEvent.invoke(entry.id);
        });

        manipulation.onManipulationEnd.add(() => {
            entry.isHeld = false;
            const currentPos = entry.root.getTransform().getWorldPosition();
            if (currentPos.distance(entry.grabStartPos) < 2.0) {
                entry.isReturning = true;
                return;
            }
            const nearSlot = currentPos.distance(entry.slotWorldPos) <= this.putBackRadiusCm;
            const insideBoxDropZone =
                Math.abs(currentPos.x) <= 16.0 &&
                currentPos.y <= entry.slotWorldPos.y + 10.5 &&
                currentPos.y >= entry.slotWorldPos.y - 4.0 &&
                Math.abs(currentPos.z - entry.slotWorldPos.z) <= 12.0;
            if (nearSlot || insideBoxDropZone) {
                entry.isReturning = true;
                if (this.activeSelectedId === entry.id) this.activeSelectedId = null;
                this.onMedicineReturnedEvent.invoke(entry.id);
            }
        });

        entry.interactable.onTriggerEnd.add(() => {
            if (!this.isBoxOpen) return;
            const currentPos = entry.root.getTransform().getWorldPosition();
            if (currentPos.distance(entry.grabStartPos) < 2.0 && this.activeSelectedId !== entry.id) {
                this.activeSelectedId = entry.id;
                this.onMedicineSelectedEvent.invoke(entry.id);
            }
        });
    }

    private ensureBoxCollider(
        parent: SceneObject,
        colliderChildName: string,
        sizeCm: vec3,
        centerOffsetCm: vec3
    ): ColliderComponent {
        let existing = parent.getComponent("Physics.ColliderComponent") as ColliderComponent | null;
        if (!existing) {
            for (let i = 0; i < parent.getChildrenCount(); i++) {
                const c = parent.getChild(i).getComponent("Physics.ColliderComponent") as ColliderComponent | null;
                if (c) { existing = c; break; }
            }
        }
        const box = Shape.createBoxShape();
        box.size = sizeCm;
        if (existing) {
            existing.fitVisual = false;
            existing.shape = box;
            existing.debugDrawEnabled = this.debugColliders;
            return existing;
        }
        const holder = global.scene.createSceneObject(colliderChildName);
        holder.setParent(parent);
        holder.getTransform().setLocalPosition(centerOffsetCm);
        const collider = holder.createComponent("Physics.ColliderComponent") as ColliderComponent;
        collider.fitVisual = false;
        collider.shape = box;
        collider.debugDrawEnabled = this.debugColliders;
        return collider;
    }

    private findVisualChild(root: SceneObject): SceneObject | null {
        for (let i = 0; i < root.getChildrenCount(); i++) {
            const child = root.getChild(i);
            if (!child.name.endsWith("_Collider")) return child;
        }
        return null;
    }

    private resolveHighlightMaterial(sampleRoot: SceneObject): Material | null {
        const source = (this.dueHighlightMaterial && !isNull(this.dueHighlightMaterial))
            ? this.dueHighlightMaterial
            : (this.findFirstRenderMeshVisual(sampleRoot) ?? this.findFirstRenderMeshVisual(this.boxLidObject))?.mainMaterial;
        if (!source) return null;
        const mat = source.clone();
        const pass = mat.mainPass;
        pass.twoSided = true;
        pass.depthWrite = false;
        pass.blendMode = BlendMode.Add;
        pass.baseColor = this.dueHighlightColor;
        pass.baseColorFactor = this.dueHighlightColor;
        pass.emissiveColor = this.dueHighlightColor;
        pass.emissiveFactor = new vec3(this.dueHighlightColor.x, this.dueHighlightColor.y, this.dueHighlightColor.z);
        return mat;
    }

    private findFirstRenderMeshVisual(obj: SceneObject): RenderMeshVisual | null {
        const rmv = obj.getComponent("Component.RenderMeshVisual") as RenderMeshVisual | null;
        if (rmv) return rmv;
        for (let i = 0; i < obj.getChildrenCount(); i++) {
            const found = this.findFirstRenderMeshVisual(obj.getChild(i));
            if (found) return found;
        }
        return null;
    }

    private createDueIndicator(
        id: MedicineId,
        slotWorldPos: vec3,
        ringMesh: RenderMesh,
        mat: Material | null
    ): SceneObject | null {
        if (!mat) return null;
        const indicator = global.scene.createSceneObject(`${id}_DueRing`);
        indicator.setParent(this.getSceneObject());
        // Sit just above tray rim height so the highlight halo is clearly visible above the box wall
        indicator.getTransform().setWorldPosition(new vec3(slotWorldPos.x, slotWorldPos.y + 8.0, slotWorldPos.z));
        const rmv = indicator.createComponent("Component.RenderMeshVisual") as RenderMeshVisual;
        rmv.mesh = ringMesh;
        rmv.mainMaterial = mat;
        indicator.enabled = false;
        return indicator;
    }

    private buildRingMesh(innerRadius: number, outerRadius: number, segments: number): RenderMesh {
        const builder = new MeshBuilder([
            { name: "position", components: 3 },
            { name: "normal", components: 3, normalized: true },
            { name: "color", components: 4 },
        ]);
        builder.topology = MeshTopology.Triangles;
        builder.indexType = MeshIndexType.UInt16;
        const verts: number[] = [];
        const indices: number[] = [];
        const c = this.dueHighlightColor;
        for (let i = 0; i <= segments; i++) {
            const theta = (i / segments) * Math.PI * 2;
            const cos = Math.cos(theta);
            const sin = Math.sin(theta);
            verts.push(innerRadius * cos, 0, innerRadius * sin, 0, 1, 0, c.x, c.y, c.z, c.w);
            verts.push(outerRadius * cos, 0, outerRadius * sin, 0, 1, 0, c.x, c.y, c.z, c.w);
        }
        for (let i = 0; i < segments; i++) {
            const in0 = i * 2;
            indices.push(in0, in0 + 2, in0 + 1, in0 + 1, in0 + 2, in0 + 3);
        }
        builder.appendVerticesInterleaved(verts);
        builder.appendIndices(indices);
        builder.updateMesh();
        return builder.getMesh();
    }

    private onUpdate(): void {
        if (!this.initialized) return;
        const dt = Math.min(getDeltaTime(), 0.05);
        this.animateLid(dt);
        this.updateMedicines(dt);
    }

    private animateLid(dt: number): void {
        const target = this.isBoxOpen ? 1 : 0;
        if (Math.abs(this.lidAnimProgress - target) < 0.001) {
            this.lidAnimProgress = target;
        } else {
            this.lidAnimProgress += (target - this.lidAnimProgress) * Math.min(1, dt * 10);
        }
        const smooth = this.lidAnimProgress * this.lidAnimProgress * (3 - 2 * this.lidAnimProgress);
        this.boxLidObject.getTransform().setWorldPosition(vec3.lerp(this.lidClosedPos, this.lidOpenPos, smooth));
    }

    private updateMedicines(dt: number): void {
        const lerpAlpha = Math.min(1, dt * 12);
        const pulse = 0.7 + 0.25 * Math.sin(getTime() * 3.0);
        for (let i = 0; i < this.entries.length; i++) {
            const entry = this.entries[i];
            const tf = entry.root.getTransform();
            if (entry.isReturning) {
                const curPos = tf.getWorldPosition();
                const curRot = tf.getWorldRotation();
                if (curPos.distance(entry.slotWorldPos) < 0.1) {
                    tf.setWorldPosition(entry.slotWorldPos);
                    tf.setWorldRotation(entry.slotWorldRot);
                    entry.isReturning = false;
                } else {
                    tf.setWorldPosition(vec3.lerp(curPos, entry.slotWorldPos, lerpAlpha));
                    tf.setWorldRotation(quat.slerp(curRot, entry.slotWorldRot, lerpAlpha));
                }
            }
            if (entry.visualChild && !isNull(entry.visualChild)) {
                const isSelected = this.activeSelectedId === entry.id && !entry.isReturning;
                const targetY = isSelected ? 3.5 : (entry.isDueHighlighted && !entry.isHeld && !entry.isReturning ? pulse : 0);
                const vtf = entry.visualChild.getTransform();
                const curLocal = vtf.getLocalPosition();
                if (Math.abs(curLocal.y - targetY) > 0.01) {
                    vtf.setLocalPosition(new vec3(curLocal.x, curLocal.y + (targetY - curLocal.y) * lerpAlpha, curLocal.z));
                }
            }
            if (this.activeSelectedId === entry.id) {
                this.onSelectedMedicineMovedEvent.invoke(tf.getWorldPosition());
            }
        }
    }
}
