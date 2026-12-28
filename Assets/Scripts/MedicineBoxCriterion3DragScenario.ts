import {findInteractableByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {ScenarioConfig} from "Leaf.lspkg/Scenarios/scenario/ScenarioConfig"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {DEFAULT_EVENT_TIMEOUT_MS, waitUntil} from "Leaf.lspkg/Utils/common/Utils"
import {MedicineBoxTestDriver} from "./MedicineBoxTestDriver"

@component
export class MedicineBoxCriterion3DragScenario extends Scenario {
  async run(_config?: ScenarioConfig): Promise<void> {
    const driver = new MedicineBoxTestDriver()
    await driver.waitForSceneReady()
    await driver.openBox()

    const medObj = driver.findObject("MedicineBlisterPack")
    const medInteractable = findInteractableByName("MedicineBlisterPack", undefined, true)
    expect(medObj, "MedicineBlisterPack exists").not.toBeNull()
    expect(medInteractable, "MedicineBlisterPack interactable").not.toBe(undefined)

    const startPos = medObj!.getTransform().getWorldPosition()

    // Grab and lift medicine straight up above the box drop zone (> 10.5 cm height & > 7 cm putBackRadius)
    await driver.dragMedicineDirect(medInteractable!, new vec3(0, 0.9, 0), 650)
    await waitUntil(
      () => driver.findObject("PrescriptionCardHost")?.isEnabledInHierarchy === true,
      DEFAULT_EVENT_TIMEOUT_MS,
      () => "Waiting for PrescriptionCardHost after dragging medicine out",
    )

    const liftedPos = medObj!.getTransform().getWorldPosition()
    expect(
      liftedPos.distance(startPos) > 7.0,
      `Dragged medicine distance (${liftedPos.distance(startPos).toFixed(2)}cm) should exceed putBackRadiusCm`,
    ).toBe(true)

    // Drag medicine back down into the open box -> release triggers onManipulationEnd put-back & hides card
    const returnTicks = Math.max(10, driver.lastDragUpdateCount)
    const perTickReturn = startPos.sub(liftedPos).uniformScale(1 / returnTicks)
    await driver.dragMedicineDirect(medInteractable!, perTickReturn, 650)
    await waitUntil(
      () => {
        const cardHost = driver.findObject("PrescriptionCardHost")
        const pos = medObj!.getTransform().getWorldPosition()
        return (
          cardHost !== null &&
          !cardHost.isEnabledInHierarchy &&
          pos.distance(startPos) < 2.5
        )
      },
      DEFAULT_EVENT_TIMEOUT_MS,
      () => {
        const p = medObj!.getTransform().getWorldPosition()
        return `Waiting for PrescriptionCardHost to hide & medicine to snap back at (${p.x.toFixed(1)}, ${p.y.toFixed(1)}, ${p.z.toFixed(1)}) vs start (${startPos.x.toFixed(1)}, ${startPos.y.toFixed(1)}, ${startPos.z.toFixed(1)})`
      },
    )
  }
}
