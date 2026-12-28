import {scenariosIndex} from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator"
import {ScenarioMetadata} from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata"
import {MedicineBoxCriterion1Scenario} from "./MedicineBoxCriterion1Scenario"
import {MedicineBoxCriterion2Scenario} from "./MedicineBoxCriterion2Scenario"
import {MedicineBoxCriterion3DragScenario} from "./MedicineBoxCriterion3DragScenario"
import {MedicineBoxCriterion3Scenario} from "./MedicineBoxCriterion3Scenario"
import {MedicineBoxCriterion4Scenario} from "./MedicineBoxCriterion4Scenario"
import {MedicineBoxReachabilityScenario} from "./MedicineBoxReachabilityScenario"

@component
export class MedicineBoxLeafIndex extends BaseScriptComponent {
  @scenariosIndex
  static readonly scenarios: ScenarioMetadata[] = [
    {
      id: "criterion1_initial_scene_and_controls",
      typename: MedicineBoxCriterion1Scenario.getTypeName(),
    },
    {
      id: "criterion2_open_box_and_inspect_medicine",
      typename: MedicineBoxCriterion2Scenario.getTypeName(),
    },
    {
      id: "criterion3_taken_or_put_back_hides_card",
      typename: MedicineBoxCriterion3Scenario.getTypeName(),
    },
    {
      id: "criterion3b_drag_medicine_and_release_back",
      typename: MedicineBoxCriterion3DragScenario.getTypeName(),
    },
    {
      id: "criterion4_switch_dose_restores_highlights",
      typename: MedicineBoxCriterion4Scenario.getTypeName(),
    },
    {
      id: "criterion_reachability_ik_body",
      typename: MedicineBoxReachabilityScenario.getTypeName(),
    },
  ]
}
