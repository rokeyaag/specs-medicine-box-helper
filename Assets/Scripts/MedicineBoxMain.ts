/**
 * MedicineBoxMain — Entry orchestrator wiring DoseSelectorUI, PrescriptionCardUI,
 * MedicineBoxController, MedicineBoxAudioController, and pure MedicineBoxState.
 *
 * Connections:
 * - @input doseSelectorUI, prescriptionCardUI, boxController, audioController
 *
 * Lifecycle:
 * - onAwake: validate @inputs, construct state, bind OnStartEvent (no sibling calls)
 * - onStart: subscribe to UI & controller events, push initial state
 */

import { MedicineBoxAudioController } from "./MedicineBoxAudioController";
import { MedicineBoxController } from "./MedicineBoxController";
import { MedicineBoxDoseSelectorUI } from "./MedicineBoxDoseSelectorUI";
import { MedicineBoxPrescriptionCardUI } from "./MedicineBoxPrescriptionCardUI";
import { MedicineBoxState, parseDoseTime } from "./MedicineBoxState";

@component
export class MedicineBoxMain extends BaseScriptComponent {
    @ui.label('<span style="color: #60A5FA;">MedicineBoxMain – Experience Orchestrator</span>')
    @ui.separator

    @ui.group_start("References")
    @input
    @hint("Dose selector UI panel component")
    doseSelectorUI!: MedicineBoxDoseSelectorUI;

    @input
    @hint("Floating prescription card UI component")
    prescriptionCardUI!: MedicineBoxPrescriptionCardUI;

    @input
    @hint("Medicine box lid and 5 medicine interaction controller")
    boxController!: MedicineBoxController;

    @input
    @hint("Audio controller for box, dose, and confirmation SFX")
    audioController!: MedicineBoxAudioController;
    @ui.group_end

    @ui.separator
    @ui.group_start("Settings")
    @input
    @hint("Render wireframes on all ColliderComponent / BodyComponent nodes")
    debugColliders: boolean = false;

    @input
    @widget(
        new ComboBoxWidget([
            new ComboBoxItem("Morning", "Morning"),
            new ComboBoxItem("Noon", "Noon"),
            new ComboBoxItem("Night", "Night"),
        ])
    )
    @hint("Initial daily dose period active at launch")
    defaultDose: string = "Morning";

    @input
    @hint("Vertical offset (cm) above the held/selected medicine for the prescription card")
    cardOffsetYCm: number = 22;

    @input
    @hint("Forward Z offset (cm) toward the user for the prescription card")
    cardOffsetZCm: number = 4;
    @ui.group_end

    private state!: MedicineBoxState;
    private started: boolean = false;

    onAwake(): void {
        if (!this.doseSelectorUI || !this.prescriptionCardUI || !this.boxController || !this.audioController) {
            console.error("[MedicineBoxMain] Required @input not wired. Check Phase B bootstrap wiring.");
            return;
        }
        const initialDose = parseDoseTime(this.defaultDose) ?? "Morning";
        this.state = new MedicineBoxState(initialDose);
        this.createEvent("OnStartEvent").bind(() => this.onStart());
    }

    private onStart(): void {
        this.started = true;

        this.boxController.onLidToggled.add(() => this.handleLidToggle());
        this.boxController.onMedicineSelected.add((id: string) => this.handleMedicineSelected(id));
        this.boxController.onMedicineReturned.add((id: string) => this.handleMedicineReturned(id));
        this.boxController.onSelectedMedicineMoved.add((pos: vec3) => this.updateCardPositionNear(pos));

        this.doseSelectorUI.onSelectDose.add((doseLabel: string) => this.handleSelectDose(doseLabel));
        this.prescriptionCardUI.onMarkTaken.add((id: string) => this.handleMarkTaken(id));
        this.prescriptionCardUI.onPutBack.add((id: string) => this.handlePutBack(id));

        this.prescriptionCardUI.hidePrescription();
        this.syncAllViews();

        if (this.debugColliders) {
            this.setColliderDebugAll(this.boxController.getSceneObject(), true);
        }
    }

    private handleLidToggle(): void {
        if (!this.started) {
            return;
        }
        const isOpen = this.state.toggleBox();
        this.audioController.playBoxToggle();
        this.boxController.setBoxOpen(isOpen);

        if (!isOpen) {
            this.prescriptionCardUI.hidePrescription();
        }
        this.syncAllViews();
    }

    private handleMedicineSelected(id: string): void {
        if (!this.started || !this.state.isBoxOpen) {
            return;
        }
        this.state.selectMedicine(id);
        this.showCardForMedicine(id);
        const worldPos = this.boxController.getMedicineWorldPosition(id);
        if (worldPos) {
            this.updateCardPositionNear(worldPos);
        }
    }

    private handleMedicineReturned(id: string): void {
        if (!this.started) {
            return;
        }
        if (this.state.selectedMedicineId === id) {
            this.state.putBack();
            this.prescriptionCardUI.hidePrescription();
        }
    }

    private handleSelectDose(doseLabel: string): void {
        if (!this.started) {
            return;
        }
        const dose = parseDoseTime(doseLabel);
        if (!dose) {
            return;
        }
        this.state.setActiveDose(dose);
        this.audioController.playDoseSwitch();
        this.syncAllViews();

        if (this.state.selectedMedicineId && this.prescriptionCardUI.isCardVisible()) {
            this.showCardForMedicine(this.state.selectedMedicineId);
        }
    }

    private handleMarkTaken(id: string): void {
        if (!this.started) {
            return;
        }
        const targetId = id || this.state.selectedMedicineId;
        if (!targetId) {
            return;
        }
        this.state.markTaken(targetId);
        this.audioController.playMedicineTaken();
        this.prescriptionCardUI.hidePrescription();
        this.boxController.returnMedicineToSlot(targetId);
        this.syncAllViews();
    }

    private handlePutBack(id: string): void {
        if (!this.started) {
            return;
        }
        const targetId = id || this.state.selectedMedicineId;
        this.state.putBack();
        this.prescriptionCardUI.hidePrescription();
        if (targetId) {
            this.boxController.returnMedicineToSlot(targetId);
        }
    }

    private showCardForMedicine(id: string): void {
        const rx = this.state.getPrescription(id);
        if (!rx) {
            return;
        }
        this.prescriptionCardUI.showPrescription(
            rx.id,
            rx.name,
            rx.dosage,
            rx.scheduleText,
            this.state.getStatusText(rx.id),
            this.state.isDue(rx.id)
        );
    }

    private updateCardPositionNear(medicineWorldPos: vec3): void {
        const clampedX = Math.max(-3.5, Math.min(3.5, medicineWorldPos.x * 0.35));
        const clampedY = Math.max(-2.5, Math.min(0.5, medicineWorldPos.y + this.cardOffsetYCm));
        const clampedZ = Math.max(-80, Math.min(-55, medicineWorldPos.z + this.cardOffsetZCm));
        this.prescriptionCardUI.setCardWorldPosition(new vec3(clampedX, clampedY, clampedZ));
    }

    private syncAllViews(): void {
        this.doseSelectorUI.setActiveDose(
            this.state.activeDose,
            this.state.getDueCount(),
            this.state.getTotalScheduledForDose()
        );
        this.doseSelectorUI.setBoxStatus(this.state.isBoxOpen);
        this.boxController.updateDueHighlights((id: string) => this.state.isDue(id));
    }

    private setColliderDebugAll(obj: SceneObject, enable: boolean): void {
        const c = obj.getComponent("Physics.ColliderComponent") as ColliderComponent | null;
        if (c) {
            c.debugDrawEnabled = enable;
        }
        const b = obj.getComponent("Physics.BodyComponent") as BodyComponent | null;
        if (b) {
            b.debugDrawEnabled = enable;
        }
        for (let i = 0; i < obj.getChildrenCount(); i++) {
            this.setColliderDebugAll(obj.getChild(i), enable);
        }
    }
}
