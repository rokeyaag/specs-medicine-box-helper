import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {ScenarioConfig} from "Leaf.lspkg/Scenarios/scenario/ScenarioConfig"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {DEFAULT_EVENT_TIMEOUT_MS, waitUntil} from "Leaf.lspkg/Utils/common/Utils"
import {MedicineBoxTestDriver} from "./MedicineBoxTestDriver"

@component
export class MedicineBoxCriterion2Scenario extends Scenario {
  async run(_config?: ScenarioConfig): Promise<void> {
    const driver = new MedicineBoxTestDriver()
    await driver.waitForSceneReady()

    await driver.openBox()

    const boxStatus = driver.readElementText("BoxStatusText")
    expect(boxStatus.includes("Box Open"), `Expected Box Open status, got "${boxStatus}"`).toBe(true)

    const blueDueRing = driver.findObject("MedicineBottleBlue_DueRing")
    expect(blueDueRing, "MedicineBottleBlue_DueRing should exist").not.toBeNull()
    expect(blueDueRing!.isEnabledInHierarchy, "Morning due highlight active for MedicineBottleBlue").toBe(true)

    await driver.tapByName("MedicineBottleBlue")

    await waitUntil(
      () => {
        const cardHost = driver.findObject("PrescriptionCardHost")
        return cardHost !== null && cardHost.isEnabledInHierarchy
      },
      DEFAULT_EVENT_TIMEOUT_MS,
      () => "Waiting for PrescriptionCardHost to become visible after pinching medicine",
    )

    const medNameText = driver.readElementText("MedicineNameRow")
    const dosageText = driver.readElementText("DosageRow")
    const scheduleText = driver.readElementText("ScheduleRow")
    expect(medNameText, "Medicine name displayed").toBe("Lisinopril 10mg")
    expect(dosageText, "Dosage displayed").toBe("1 tablet with water")
    expect(scheduleText.includes("Morning"), `Schedule includes Morning, got "${scheduleText}"`).toBe(true)

    const cardObj = driver.findObject("PrescriptionCardUI")
    const bottleObj = driver.findObject("MedicineBottleBlue")
    expect(cardObj, "PrescriptionCardUI exists").not.toBeNull()
    expect(bottleObj, "MedicineBottleBlue exists").not.toBeNull()
    const cardY = cardObj!.getTransform().getWorldPosition().y
    const bottleY = bottleObj!.getTransform().getWorldPosition().y
    expect(cardY > bottleY, `Prescription card (y=${cardY}) should sit above medicine (y=${bottleY})`).toBe(true)
  }
}
