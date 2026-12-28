/**
 * MedicineBoxState — Pure TypeScript domain state & built-in prescription data
 * for the 5 medicines across 3 daily doses (Morning, Noon, Night).
 *
 * Pure logic module: no Lens Studio scene mutations or UI imports.
 */

import { MEDICINE_IDS, MedicineId } from "./MedicineBoxSceneContracts";

export type DoseTime = "Morning" | "Noon" | "Night";

export const DOSE_TIMES: DoseTime[] = ["Morning", "Noon", "Night"];

export interface MedicinePrescription {
    id: MedicineId;
    name: string;
    dosage: string;
    doses: DoseTime[];
    scheduleText: string;
}

export function formatScheduleText(doses: DoseTime[]): string {
    if (doses.length === 0) {
        return "As directed";
    }
    if (doses.length === 1) {
        return `Take: ${doses[0]}`;
    }
    if (doses.length === 2) {
        return `Take: ${doses[0]} & ${doses[1]}`;
    }
    return `Take: ${doses.join(", ")}`;
}

export function parseDoseTime(label: string): DoseTime | null {
    const normalized = label.trim().toLowerCase();
    if (normalized === "morning") {
        return "Morning";
    }
    if (normalized === "noon") {
        return "Noon";
    }
    if (normalized === "night") {
        return "Night";
    }
    return null;
}

const PRESCRIPTIONS: Record<MedicineId, MedicinePrescription> = {
    MedicineBottleBlue: {
        id: MEDICINE_IDS.BOTTLE_BLUE,
        name: "Lisinopril 10mg",
        dosage: "1 tablet with water",
        doses: ["Morning"],
        scheduleText: formatScheduleText(["Morning"]),
    },
    MedicineVialAmber: {
        id: MEDICINE_IDS.VIAL_AMBER,
        name: "Metformin 500mg",
        dosage: "1 tablet after meal",
        doses: ["Morning", "Night"],
        scheduleText: formatScheduleText(["Morning", "Night"]),
    },
    MedicineBlisterPack: {
        id: MEDICINE_IDS.BLISTER_PACK,
        name: "Vitamin D3 1000IU",
        dosage: "1 softgel daily",
        doses: ["Noon"],
        scheduleText: formatScheduleText(["Noon"]),
    },
    MedicineInhalerTeal: {
        id: MEDICINE_IDS.INHALER_TEAL,
        name: "Albuterol Inhaler",
        dosage: "2 puffs as needed",
        doses: ["Noon", "Night"],
        scheduleText: formatScheduleText(["Noon", "Night"]),
    },
    MedicineCartonCoral: {
        id: MEDICINE_IDS.CARTON_CORAL,
        name: "Melatonin 3mg",
        dosage: "1 tablet before sleep",
        doses: ["Night"],
        scheduleText: formatScheduleText(["Night"]),
    },
};

export class MedicineBoxState {
    public isBoxOpen: boolean = false;
    public activeDose: DoseTime = "Morning";
    public selectedMedicineId: string | null = null;
    public takenByDose: Record<DoseTime, Set<string>>;

    constructor(initialDose: DoseTime = "Morning") {
        this.activeDose = initialDose;
        this.takenByDose = {
            Morning: new Set<string>(),
            Noon: new Set<string>(),
            Night: new Set<string>(),
        };
    }

    public toggleBox(): boolean {
        this.isBoxOpen = !this.isBoxOpen;
        if (!this.isBoxOpen) {
            this.selectedMedicineId = null;
        }
        return this.isBoxOpen;
    }

    public setActiveDose(dose: DoseTime): void {
        this.activeDose = dose;
    }

    public selectMedicine(id: string | null): void {
        if (id !== null && !this.getPrescription(id)) {
            return;
        }
        this.selectedMedicineId = id;
    }

    public markTaken(id: string): boolean {
        if (!this.isDue(id)) {
            return false;
        }
        this.takenByDose[this.activeDose].add(id);
        if (this.selectedMedicineId === id) {
            this.selectedMedicineId = null;
        }
        return true;
    }

    public putBack(): void {
        this.selectedMedicineId = null;
    }

    public isScheduledForDose(id: string, dose: DoseTime = this.activeDose): boolean {
        const rx = this.getPrescription(id);
        return rx ? rx.doses.indexOf(dose) !== -1 : false;
    }

    public isTaken(id: string): boolean {
        return this.takenByDose[this.activeDose].has(id);
    }

    public isDue(id: string): boolean {
        return this.isScheduledForDose(id, this.activeDose) && !this.isTaken(id);
    }

    public getDueCount(): number {
        let count = 0;
        const ids = Object.keys(PRESCRIPTIONS) as MedicineId[];
        for (let i = 0; i < ids.length; i++) {
            if (this.isDue(ids[i])) {
                count++;
            }
        }
        return count;
    }

    public getTotalScheduledForDose(): number {
        let count = 0;
        const ids = Object.keys(PRESCRIPTIONS) as MedicineId[];
        for (let i = 0; i < ids.length; i++) {
            if (this.isScheduledForDose(ids[i], this.activeDose)) {
                count++;
            }
        }
        return count;
    }

    public getPrescription(id: string): MedicinePrescription | null {
        return (PRESCRIPTIONS as Record<string, MedicinePrescription | undefined>)[id] ?? null;
    }

    public getStatusText(id: string): string {
        if (this.isTaken(id)) {
            return `Taken · ${this.activeDose}`;
        }
        if (this.isDue(id)) {
            return `Due now · ${this.activeDose}`;
        }
        return `Not scheduled · ${this.activeDose}`;
    }
}
