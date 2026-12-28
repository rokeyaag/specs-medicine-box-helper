import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {ScenarioConfig} from "Leaf.lspkg/Scenarios/scenario/ScenarioConfig"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {DEFAULT_EVENT_TIMEOUT_MS, waitUntil} from "Leaf.lspkg/Utils/common/Utils"
import {MedicineBoxTestDriver} from "./MedicineBoxTestDriver"

@component
export class MedicineBoxCriterion4Scenario extends Scenario {
  async run(_config?: ScenarioConfig): Promise<void> {
    const driver = new MedicineBoxTestDriver()
    await driver.waitForSceneReady()
    await driver.openBox()

    await driver.tapByName("MedicineBottleBlue")
    await waitUntil(
      () => driver.findObject("PrescriptionCardHost")?.isEnabledInHierarchy === true,
      DEFAULT_EVENT_TIMEOUT_MS,
      () => "Waiting for Morning card",
    )
    await driver.tapByName("TakenButton")
    await waitUntil(
      () => driver.findObject("PrescriptionCardHost")?.isEnabledInHierarchy === false,
      DEFAULT_EVENT_TIMEOUT_MS,
      () => "Waiting for Morning card to hide",
    )

    await driver.tapByName("NoonButton")
    await waitUntil(
      () => driver.readElementText("DoseStatusText").includes("NOON DOSE"),
      DEFAULT_EVENT_TIMEOUT_MS,
      () => "Waiting for NOON DOSE status update",
    )

    const noonText = driver.readElementText("DoseStatusText")
    expect(noonText.includes("2 of 2 due"), `Expected 2 of 2 due for Noon, got "${noonText}"`).toBe(true)
    expect(
      driver.findObject("MedicineBlisterPack_DueRing")?.isEnabledInHierarchy,
      "MedicineBlisterPack highlighted for Noon",
    ).toBe(true)
    expect(
      driver.findObject("MedicineInhalerTeal_DueRing")?.isEnabledInHierarchy,
      "MedicineInhalerTeal highlighted for Noon",
    ).toBe(true)

    await driver.tapByName("MedicineBlisterPack")
    await waitUntil(
      () => driver.findObject("PrescriptionCardHost")?.isEnabledInHierarchy === true,
      DEFAULT_EVENT_TIMEOUT_MS,
      () => "Waiting for Noon PrescriptionCardHost",
    )
    expect(driver.readElementText("MedicineNameRow"), "Noon medicine name").toBe("Vitamin D3 1000IU")
    expect(driver.readElementText("DosageRow"), "Noon medicine dosage").toBe("1 softgel daily")
    expect(driver.readElementText("ScheduleRow").includes("Noon"), "Noon schedule shown").toBe(true)

    await driver.tapByName("NightButton")
    await waitUntil(
      () => driver.readElementText("DoseStatusText").includes("NIGHT DOSE"),
      DEFAULT_EVENT_TIMEOUT_MS,
      () => "Waiting for NIGHT DOSE status update",
    )
    expect(
      driver.findObject("MedicineCartonCoral_DueRing")?.isEnabledInHierarchy,
      "MedicineCartonCoral highlighted for Night",
    ).toBe(true)
  }
}
