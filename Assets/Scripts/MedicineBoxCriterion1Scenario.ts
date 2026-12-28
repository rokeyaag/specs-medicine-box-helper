import {findInteractableByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {ScenarioConfig} from "Leaf.lspkg/Scenarios/scenario/ScenarioConfig"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {MEDICINE_NAMES, MedicineBoxTestDriver} from "./MedicineBoxTestDriver"

@component
export class MedicineBoxCriterion1Scenario extends Scenario {
  async run(_config?: ScenarioConfig): Promise<void> {
    const driver = new MedicineBoxTestDriver()
    await driver.waitForSceneReady()

    const table = driver.findObject("VirtualTable")
    const boxBase = driver.findObject("MedicineBoxBase")
    const boxLid = driver.findObject("MedicineBoxLid")
    expect(table, "VirtualTable should exist").not.toBeNull()
    expect(boxBase, "MedicineBoxBase should exist").not.toBeNull()
    expect(boxLid, "MedicineBoxLid should exist").not.toBeNull()
    expect(table!.isEnabledInHierarchy, "VirtualTable visible").toBe(true)
    expect(boxBase!.isEnabledInHierarchy, "MedicineBoxBase visible").toBe(true)
    expect(boxLid!.isEnabledInHierarchy, "MedicineBoxLid visible").toBe(true)
    expect(boxBase!.getTransform().getWorldPosition().z < -40, "Medicine box sits in front of camera").toBe(true)

    for (const medName of MEDICINE_NAMES) {
      const medObj = driver.findObject(medName)
      expect(medObj, `${medName} should exist`).not.toBeNull()
      expect(medObj!.isEnabledInHierarchy, `${medName} visible`).toBe(true)
    }

    expect(findInteractableByName("MorningButton", undefined, true), "MorningButton interactable").not.toBe(undefined)
    expect(findInteractableByName("NoonButton", undefined, true), "NoonButton interactable").not.toBe(undefined)
    expect(findInteractableByName("NightButton", undefined, true), "NightButton interactable").not.toBe(undefined)

    const doseText = driver.readElementText("DoseStatusText")
    expect(doseText.includes("MORNING DOSE"), `Expected MORNING DOSE header, got "${doseText}"`).toBe(true)

    const cardHost = driver.findObject("PrescriptionCardHost")
    expect(cardHost, "PrescriptionCardHost should exist").not.toBeNull()
    expect(cardHost!.isEnabledInHierarchy, "PrescriptionCardHost starts hidden").toBe(false)
  }
}
