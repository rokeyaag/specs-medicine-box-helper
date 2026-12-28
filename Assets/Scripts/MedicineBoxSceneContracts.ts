/**
 * MedicineBoxSceneContracts — Stable asset paths, scene root names, and slot
 * coordinates shared across Medicine Box Helper scripts and scene bootstrap.
 *
 * Pure data/constants module: no @component, no scene mutations.
 */

export const MEDICINE_IDS = {
    BOTTLE_BLUE: "MedicineBottleBlue",
    VIAL_AMBER: "MedicineVialAmber",
    BLISTER_PACK: "MedicineBlisterPack",
    INHALER_TEAL: "MedicineInhalerTeal",
    CARTON_CORAL: "MedicineCartonCoral",
} as const;

export type MedicineId = (typeof MEDICINE_IDS)[keyof typeof MEDICINE_IDS];

export const SCENE_ROOT_NAMES = {
    CONTENT: "Content",
    VIRTUAL_TABLE: "VirtualTable",
    MEDICINE_BOX_BASE: "MedicineBoxBase",
    MEDICINE_BOX_LID: "MedicineBoxLid",
    BOTTLE_BLUE: MEDICINE_IDS.BOTTLE_BLUE,
    VIAL_AMBER: MEDICINE_IDS.VIAL_AMBER,
    BLISTER_PACK: MEDICINE_IDS.BLISTER_PACK,
    INHALER_TEAL: MEDICINE_IDS.INHALER_TEAL,
    CARTON_CORAL: MEDICINE_IDS.CARTON_CORAL,
    DOSE_SELECTOR_UI: "DoseSelectorUI",
    PRESCRIPTION_CARD_UI: "PrescriptionCardUI",
    MAIN_CONTROLLER: "MedicineBoxMain",
    BOX_CONTROLLER: "MedicineBoxController",
    AUDIO_CONTROLLER: "MedicineBoxAudioController",
} as const;

export const ASSET_PATHS = {
    SFX: {
        BOX_TOGGLE: "../GeneratedSFX/BoxToggleSfx.wav",
        DOSE_SWITCH: "../GeneratedSFX/DoseSwitchSfx.wav",
        MEDICINE_TAKEN: "../GeneratedSFX/MedicineTakenSfx.wav",
    },
    MESHES: {
        VIRTUAL_TABLE: "../GeneratedMeshes/VirtualTable.glb",
        MEDICINE_BOX_BASE: "../GeneratedMeshes/MedicineBoxBase.glb",
        MEDICINE_BOX_LID: "../GeneratedMeshes/MedicineBoxLid.glb",
        BOTTLE_BLUE: "../GeneratedMeshes/MedicineBottleBlue.glb",
        VIAL_AMBER: "../GeneratedMeshes/MedicineVialAmber.glb",
        BLISTER_PACK: "../GeneratedMeshes/MedicineBlisterPack.glb",
        INHALER_TEAL: "../GeneratedMeshes/MedicineInhalerTeal.glb",
        CARTON_CORAL: "../GeneratedMeshes/MedicineCartonCoral.glb",
    },
} as const;

export interface MedicineSlotContract {
    id: MedicineId;
    slotWorldPos: vec3;
    aabbCm: vec3;
    colliderSizeCm: vec3;
    colliderCenterOffsetCm: vec3;
}

export const LID_CONTRACT = {
    closedWorldPos: new vec3(0, -17.5, -70),
    aabbCm: new vec3(30, 2.5, 20),
    colliderSizeCm: new vec3(30, 4.5, 20),
    colliderCenterOffsetCm: new vec3(0, 1.5, 0),
};

export const MEDICINE_SLOT_CONTRACTS: Record<MedicineId, MedicineSlotContract> = {
    MedicineBottleBlue: {
        id: MEDICINE_IDS.BOTTLE_BLUE,
        slotWorldPos: new vec3(-10.8, -23.8, -70),
        aabbCm: new vec3(4.5, 7.2, 4.5),
        colliderSizeCm: new vec3(5.2, 8.0, 6.0),
        colliderCenterOffsetCm: new vec3(0, 3.6, 0),
    },
    MedicineVialAmber: {
        id: MEDICINE_IDS.VIAL_AMBER,
        slotWorldPos: new vec3(-5.4, -23.8, -70),
        aabbCm: new vec3(4.2, 7.5, 4.2),
        colliderSizeCm: new vec3(5.2, 8.0, 6.0),
        colliderCenterOffsetCm: new vec3(0, 3.75, 0),
    },
    MedicineBlisterPack: {
        id: MEDICINE_IDS.BLISTER_PACK,
        slotWorldPos: new vec3(0, -23.8, -70),
        aabbCm: new vec3(5.0, 7.0, 1.8),
        colliderSizeCm: new vec3(5.2, 8.0, 6.0),
        colliderCenterOffsetCm: new vec3(0, 3.5, 0),
    },
    MedicineInhalerTeal: {
        id: MEDICINE_IDS.INHALER_TEAL,
        slotWorldPos: new vec3(5.4, -23.8, -70),
        aabbCm: new vec3(4.5, 7.5, 3.5),
        colliderSizeCm: new vec3(5.2, 8.0, 6.0),
        colliderCenterOffsetCm: new vec3(0, 3.75, 0),
    },
    MedicineCartonCoral: {
        id: MEDICINE_IDS.CARTON_CORAL,
        slotWorldPos: new vec3(10.8, -23.8, -70),
        aabbCm: new vec3(4.5, 6.8, 3.5),
        colliderSizeCm: new vec3(5.2, 8.0, 6.0),
        colliderCenterOffsetCm: new vec3(0, 3.4, 0),
    },
};

export const MEDICINE_ID_LIST: MedicineId[] = [
    MEDICINE_IDS.BOTTLE_BLUE,
    MEDICINE_IDS.VIAL_AMBER,
    MEDICINE_IDS.BLISTER_PACK,
    MEDICINE_IDS.INHALER_TEAL,
    MEDICINE_IDS.CARTON_CORAL,
];
