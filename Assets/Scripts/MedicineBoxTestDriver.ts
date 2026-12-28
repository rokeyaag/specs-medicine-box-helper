/**
 * Shared LEAF test driver for Medicine Box Helper scenarios.
 */

import {Interactable} from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
import {TargetingMode} from "InteractionKit.lspkg/Core/Interactor/Interactor"
import {DefaultLeafInteractor} from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor"
import {findInteractableByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {
  DEFAULT_EVENT_TIMEOUT_MS,
  findSceneObjects,
  matchSceneObjectName,
  waitUntil,
} from "Leaf.lspkg/Utils/common/Utils"
import {ElementContent} from "UIKit.lspkg/Scripts/Components/Content/ElementContent"

export const MEDICINE_NAMES: ReadonlyArray<string> = [
  "MedicineBottleBlue",
  "MedicineVialAmber",
  "MedicineBlisterPack",
  "MedicineInhalerTeal",
  "MedicineCartonCoral",
]

export class MedicineBoxTestDriver extends DefaultLeafInteractor {
  lastDragUpdateCount: number = 24

  constructor() {
    super("MedicineBoxTestDriver")
    this.eventTimeoutMs = DEFAULT_EVENT_TIMEOUT_MS
  }

  async dragMedicineDirect(
    target: Interactable,
    perTickDeltaCm: vec3,
    durationMs: number = 600,
  ): Promise<void> {
    let ticks = 0
    const countTick = target.onDragUpdate.add(() => {
      ticks++
    })
    const previousMode = this.targetingMode
    this.targetingMode = TargetingMode.Direct
    try {
      await this.drag(target, perTickDeltaCm, durationMs)
    } finally {
      countTick()
      this.targetingMode = previousMode
      if (ticks > 0) {
        this.lastDragUpdateCount = ticks
      }
    }
  }

  findObject(name: string): SceneObject | null {
    const matches = findSceneObjects(matchSceneObjectName(name))
    return matches.length > 0 ? matches[0] : null
  }

  readElementText(objectName: string): string {
    const obj = this.findObject(objectName)
    if (!obj || isNull(obj)) {
      return ""
    }
    const content = obj.getComponent(ElementContent.getTypeName()) as ElementContent | null
    return content ? content.text : ""
  }

  async waitForSceneReady(): Promise<void> {
    await waitUntil(
      () => {
        const morning = findInteractableByName("MorningButton", undefined, true)
        const noon = findInteractableByName("NoonButton", undefined, true)
        const night = findInteractableByName("NightButton", undefined, true)
        const lid = findInteractableByName("MedicineBoxLid", undefined, true)
        const cardHost = this.findObject("PrescriptionCardHost")
        return (
          morning !== undefined &&
          noon !== undefined &&
          night !== undefined &&
          lid !== undefined &&
          cardHost !== null &&
          !cardHost.isEnabledInHierarchy
        )
      },
      DEFAULT_EVENT_TIMEOUT_MS,
      () => "Waiting for DoseSelectorUI buttons, MedicineBoxLid, and initialized hidden PrescriptionCardHost",
    )
  }

  async tapByName(name: string): Promise<void> {
    let target: Interactable | undefined
    await waitUntil(
      () => {
        target = findInteractableByName(name, undefined, true)
        return target !== undefined
      },
      DEFAULT_EVENT_TIMEOUT_MS,
      () => `Interactable "${name}" not found or not enabled`,
    )
    await this.trigger(target!, {targetingMode: TargetingMode.Indirect})
  }

  async openBox(): Promise<void> {
    await this.tapByName("MedicineBoxLid")
    await waitUntil(
      () => {
        const lid = this.findObject("MedicineBoxLid")
        return lid !== null && lid.getTransform().getWorldPosition().z < -85
      },
      DEFAULT_EVENT_TIMEOUT_MS,
      () => "Waiting for MedicineBoxLid to slide open",
    )
  }
}
