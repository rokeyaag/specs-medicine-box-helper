import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {ScenarioConfig} from "Leaf.lspkg/Scenarios/scenario/ScenarioConfig"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {DEFAULT_EVENT_TIMEOUT_MS, waitUntil} from "Leaf.lspkg/Utils/common/Utils"
import {MedicineBoxTestDriver} from "./MedicineBoxTestDriver"

@component
export class MedicineBoxCriterion3Scenario extends Scenario {
  async run(_config?: ScenarioConfig): Promise<void> {
    const driver = new MedicineBoxTestDriver()
    await driver.waitForSceneReady()
    await driver.openBox()

    await driver.tapByName("MedicineBottleBlue")
    await waitUntil(
      () => driver.findObject("PrescriptionCardHost")?.isEnabledInHierarchy === true,
      DEFAULT_EVENT_TIMEOUT_MS,
      () => "Waiting for PrescriptionCardHost before Put Back",
    )
    await driver.tapByName("PutBackButton")
    await waitUntil(
      () => driver.findObject("PrescriptionCardHost")?.isEnabledInHierarchy === false,
      DEFAULT_EVENT_TIMEOUT_MS,
      () => "Waiting for PrescriptionCardHost to hide after Put Back",
    )
    expect(
      driver.findObject("MedicineBottleBlue_DueRing")?.isEnabledInHierarchy,
      "Due ring remains active after Put Back",
    ).toBe(true)

    await driver.tapByName("MedicineBottleBlue")
    await waitUntil(
      () => driver.findObject("PrescriptionCardHost")?.isEnabledInHierarchy === true,
      DEFAULT_EVENT_TIMEOUT_MS,
      () => "Waiting for PrescriptionCardHost before Taken",
    )
    await driver.tapByName("TakenButton")
    await waitUntil(
      () => driver.findObject("PrescriptionCardHost")?.isEnabledInHierarchy === false,
      DEFAULT_EVENT_TIMEOUT_MS,
      () => "Waiting for PrescriptionCardHost to hide after Taken",
    )

    expect(
      driver.findObject("MedicineBottleBlue_DueRing")?.isEnabledInHierarchy,
      "Due ring cleared after Taken",
    ).toBe(false)
    const doseText = driver.readElementText("DoseStatusText")
    expect(doseText.includes("1 of 2 due"), `Expected 1 of 2 due after Taken, got "${doseText}"`).toBe(true)
  }
}
