import {IKBodyInteractor} from "Leaf.lspkg/Interactors/interactor/ik/IKBodyInteractor"
import {findInteractableByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {ScenarioConfig} from "Leaf.lspkg/Scenarios/scenario/ScenarioConfig"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {MedicineBoxTestDriver} from "./MedicineBoxTestDriver"

@component
export class MedicineBoxReachabilityScenario extends Scenario {
  async run(_config?: ScenarioConfig): Promise<void> {
    const driver = new MedicineBoxTestDriver()
    await driver.waitForSceneReady()

    const ikInteractor = new IKBodyInteractor()
    await ikInteractor.ready

    const lid = findInteractableByName("MedicineBoxLid", undefined, true)
    const noonBtn = findInteractableByName("NoonButton", undefined, true)
    expect(lid, "MedicineBoxLid interactable").not.toBe(undefined)
    expect(noonBtn, "NoonButton interactable").not.toBe(undefined)

    await ikInteractor.trigger(lid!, "right")
    await sleep(600)
    expect(
      driver.readElementText("BoxStatusText").includes("Box Open"),
      "IKBodyInteractor reached and opened MedicineBoxLid",
    ).toBe(true)

    await ikInteractor.trigger(noonBtn!, "right")
    await sleep(300)
    expect(
      driver.readElementText("DoseStatusText").includes("NOON DOSE"),
      "IKBodyInteractor reached and triggered NoonButton",
    ).toBe(true)
  }
}
