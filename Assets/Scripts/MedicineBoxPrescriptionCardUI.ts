import Event, {PublicApi} from "InteractionKit.lspkg/Utils/Event"
import {Button} from "UIKit.lspkg/Scripts/Components/Button/Button"
import {ElementContent, TextAlignment, TextSizing} from "UIKit.lspkg/Scripts/Components/Content/ElementContent"
import {addContentToElement} from "UIKit.lspkg/Scripts/Components/Content/ElementContentFactory"
import {Frame} from "UIKit.lspkg/Scripts/Components/Frame/Frame"
import {FlexItem} from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexItem"
import {FlexLayout} from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexLayout"
import {FlexAlign, FlexDirection, FlexJustify} from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexTypes"
import {System3} from "UIKit.lspkg/Scripts/Themes/System-3.0/System3"
import {ThemeService} from "UIKit.lspkg/Scripts/Themes/ThemeService"
import {CanvasController} from "UIKit.lspkg/Scripts/Utility/CanvasController"
import {createChildSceneObjectWithParentLayer} from "UIKit.lspkg/Scripts/Utility/SceneUtilities"
import {RoundedRectangle, RoundedRectBlendMode} from "UIKit.lspkg/Scripts/Visuals/RoundedRectangle/RoundedRectangle"

const DOSAGE_TEXT_COLOR = new vec4(0.91, 0.95, 0.98, 1.0)
const SCHEDULE_TEXT_COLOR = new vec4(0.62, 0.88, 0.98, 1.0)
const STATUS_DUE_COLOR = new vec4(0.98, 0.84, 0.44, 1.0)
const STATUS_TAKEN_COLOR = new vec4(0.42, 0.95, 0.76, 1.0)
const STATUS_OTHER_COLOR = new vec4(0.75, 0.82, 0.88, 1.0)
const PUT_BACK_TEXT_COLOR = new vec4(0.93, 0.96, 0.99, 1.0)

/**
 * MedicineBoxPrescriptionCardUI — High-contrast floating UIKit prescription card (~28 x 18 cm).
 * Starts hidden until a medicine is grabbed or selected.
 */
@component
export class MedicineBoxPrescriptionCardUI extends BaseScriptComponent {
  @ui.label('<span style="color: #60A5FA;">MedicineBoxPrescriptionCardUI – Prescription Card</span>')
  @ui.separator

  @ui.label('<span style="color: #60A5FA;">Settings</span>')
  @ui.group_start("Settings")
  @input("vec4", "{0.16,0.22,0.30,0.96}")
  @widget(new ColorWidget())
  @hint("Subtle dark backing plate color for additive display contrast")
  cardBackingColor: vec4 = new vec4(0.16, 0.22, 0.30, 0.96)

  @input("vec4", "{0.97,0.99,1,1}")
  @widget(new ColorWidget())
  @hint("High-contrast primary text color for the medicine title")
  primaryTextColor: vec4 = new vec4(0.97, 0.99, 1.0, 1.0)

  @input("vec4", "{0.32,0.96,0.80,1}")
  @widget(new ColorWidget())
  @hint("Highlight label color for the primary Taken button")
  takenButtonColor: vec4 = new vec4(0.32, 0.96, 0.80, 1.0)
  @ui.group_end

  @ui.separator
  @ui.label('<span style="color: #60A5FA;">Icons</span>')
  @ui.group_start("Icons")
  @input
  @allowUndefined
  @hint("Optional icon override for the prescription card header")
  medicationIcon: Texture | null = null

  @input
  @allowUndefined
  @hint("Optional icon override for the Taken button")
  takenIcon: Texture | null = null

  @input
  @allowUndefined
  @hint("Optional icon override for the Put Back button")
  putBackIcon: Texture | null = null
  @ui.group_end

  private readonly onMarkTakenEvent: Event<string> = new Event<string>()
  public get onMarkTaken(): PublicApi<string> {
    return this.onMarkTakenEvent.publicApi()
  }

  private readonly onPutBackEvent: Event<string> = new Event<string>()
  public get onPutBack(): PublicApi<string> {
    return this.onPutBackEvent.publicApi()
  }

  private cardHost: SceneObject | null = null
  private built: boolean = false
  private desiredVisible: boolean = false

  private cachedMedicineId: string = ""
  private cachedName: string = "Medicine"
  private cachedDosage: string = ""
  private cachedScheduleText: string = ""
  private cachedStatusText: string = ""
  private cachedCanMarkTaken: boolean = false

  private titleContent: ElementContent | null = null
  private dosageContent: ElementContent | null = null
  private scheduleContent: ElementContent | null = null
  private statusContent: ElementContent | null = null
  private takenButton: Button | null = null
  private takenButtonContent: ElementContent | null = null

  onAwake(): void {
    this.createEvent("OnStartEvent").bind(() => this.onStart())
  }

  public showPrescription(
    medicineId: string,
    name: string,
    dosage: string,
    scheduleText: string,
    statusText: string,
    canMarkTaken: boolean
  ): void {
    this.cachedMedicineId = medicineId
    this.cachedName = name
    this.cachedDosage = dosage
    this.cachedScheduleText = scheduleText
    this.cachedStatusText = statusText
    this.cachedCanMarkTaken = canMarkTaken
    this.desiredVisible = true

    if (this.built) {
      this.applyVisibility()
      this.applyCachedState()
    }
  }

  public hidePrescription(): void {
    this.desiredVisible = false
    if (this.built) {
      this.applyVisibility()
    }
  }

  public setCardWorldPosition(worldPos: vec3): void {
    this.sceneObject.getTransform().setWorldPosition(worldPos)
  }

  public isCardVisible(): boolean {
    return this.desiredVisible
  }

  private onStart(): void {
    ThemeService.getInstance().setTheme(System3)

    const host = createChildSceneObjectWithParentLayer("PrescriptionCardHost", this.sceneObject)
    this.cardHost = host

    const frame = host.createComponent(Frame.getTypeName()) as Frame
    frame.setThemeOverride("System3")
    frame.innerSize = new vec2(23, 14)
    frame.autoScaleContent = false
    frame.allowScaling = false
    frame.allowTranslation = false
    frame.onInitialized.add(() => this.buildContent(frame))
  }

  private buildContent(frame: Frame): void {
    frame.showCloseButton = false
    frame.showFollowButton = false
    frame.margin = 1.2

    const contentRoot = createChildSceneObjectWithParentLayer("PrescriptionContentRoot", frame.content)
    contentRoot.getTransform().setLocalPosition(new vec3(0, 0, 0.3))
    new CanvasController(contentRoot, {allowInherited: false}).ensure(new vec2(23, 14))

    const backingColor = this.safeColor(this.cardBackingColor, new vec4(0.16, 0.22, 0.30, 0.96))
    const backingObj = createChildSceneObjectWithParentLayer("PrescriptionBacking", contentRoot)
    const backing = backingObj.createComponent(RoundedRectangle.getTypeName()) as RoundedRectangle
    backing.size = new vec2(22.6, 13.6)
    backing.cornerRadius = 0.85
    backing.blendMode = RoundedRectBlendMode.Normal
    backing.backgroundColor = backingColor
    backing.opacity = backingColor.a
    backing.cullWhenTransparent = true
    backing.initialize()

    const foreground = createChildSceneObjectWithParentLayer("PrescriptionForeground", contentRoot)
    foreground.getTransform().setLocalPosition(new vec3(0, 0, 0.15))

    const column = foreground.createComponent(FlexLayout.getTypeName()) as FlexLayout
    column.autoDiscoverItemsOnStart = false
    column.direction = FlexDirection.Column
    column.width = 20.2
    column.height = 12.2
    column.justifyContent = FlexJustify.SpaceBetween
    column.alignItems = FlexAlign.Stretch
    column.rowGap = 0.35

    const medIconTex = this.medicationIcon ?? (requireAsset("../Icons/medication.png") as Texture)
    const takenIconTex = this.takenIcon ?? (requireAsset("../Icons/check_circle.png") as Texture)
    const putBackIconTex = this.putBackIcon ?? (requireAsset("../Icons/cancel.png") as Texture)

    const primaryColor = this.safeColor(this.primaryTextColor, new vec4(0.97, 0.99, 1.0, 1.0))
    const takenColor = this.safeColor(this.takenButtonColor, new vec4(0.32, 0.96, 0.80, 1.0))

    const titleObj = createChildSceneObjectWithParentLayer("MedicineNameRow", foreground)
    const titleItem = titleObj.createComponent(FlexItem.getTypeName()) as FlexItem
    titleItem.overrideHeight = 2.8
    titleItem.flexShrink = 0

    const titleContent = addContentToElement(titleObj, {
      text: this.cachedName,
      leadingIcon: medIconTex,
      iconLayout: "left",
      textAlignment: TextAlignment.Left,
      textSizing: TextSizing.Hug,
      textSize: 38,
      spacing: 0.55,
      sizeOverride: new vec2(20.2, 2.7)
    })
    titleContent.leadingIconSize = 1.8
    titleContent.useTextColorOverride = true
    titleContent.textColorOverride = primaryColor
    this.titleContent = titleContent

    const dosageObj = createChildSceneObjectWithParentLayer("DosageRow", foreground)
    const dosageItem = dosageObj.createComponent(FlexItem.getTypeName()) as FlexItem
    dosageItem.overrideHeight = 2.2
    dosageItem.flexShrink = 0

    const dosageContent = addContentToElement(dosageObj, {
      text: this.cachedDosage,
      textAlignment: TextAlignment.Left,
      textSizing: TextSizing.Hug,
      textSize: 32,
      sizeOverride: new vec2(20.2, 2.1)
    })
    dosageContent.useTextColorOverride = true
    dosageContent.textColorOverride = DOSAGE_TEXT_COLOR
    this.dosageContent = dosageContent

    const scheduleObj = createChildSceneObjectWithParentLayer("ScheduleRow", foreground)
    const scheduleItem = scheduleObj.createComponent(FlexItem.getTypeName()) as FlexItem
    scheduleItem.overrideHeight = 2.0
    scheduleItem.flexShrink = 0

    const scheduleContent = addContentToElement(scheduleObj, {
      text: this.cachedScheduleText,
      textAlignment: TextAlignment.Left,
      textSizing: TextSizing.Hug,
      textSize: 28,
      sizeOverride: new vec2(20.2, 1.9)
    })
    scheduleContent.useTextColorOverride = true
    scheduleContent.textColorOverride = SCHEDULE_TEXT_COLOR
    this.scheduleContent = scheduleContent

    const statusObj = createChildSceneObjectWithParentLayer("StatusRow", foreground)
    const statusItem = statusObj.createComponent(FlexItem.getTypeName()) as FlexItem
    statusItem.overrideHeight = 1.9
    statusItem.flexShrink = 0

    const statusContent = addContentToElement(statusObj, {
      text: this.cachedStatusText,
      textAlignment: TextAlignment.Left,
      textSizing: TextSizing.Hug,
      textSize: 28,
      sizeOverride: new vec2(20.2, 1.8)
    })
    statusContent.useTextColorOverride = true
    statusContent.textColorOverride = STATUS_DUE_COLOR
    this.statusContent = statusContent

    const actionsObj = createChildSceneObjectWithParentLayer("ActionsRow", foreground)
    const actionsItem = actionsObj.createComponent(FlexItem.getTypeName()) as FlexItem
    actionsItem.overrideHeight = 3.5
    actionsItem.flexShrink = 0

    const actionsRow = actionsObj.createComponent(FlexLayout.getTypeName()) as FlexLayout
    actionsRow.autoDiscoverItemsOnStart = false
    actionsRow.direction = FlexDirection.Row
    actionsRow.justifyContent = FlexJustify.SpaceBetween
    actionsRow.alignItems = FlexAlign.Center
    actionsRow.columnGap = 0.8

    const takenObj = createChildSceneObjectWithParentLayer("TakenButton", actionsObj)
    const takenItem = takenObj.createComponent(FlexItem.getTypeName()) as FlexItem
    takenItem.flexGrow = 1
    takenItem.overrideWidth = 9.7
    takenItem.overrideHeight = 3.4
    takenItem.flexShrink = 0

    const takenBtn = takenObj.createComponent(Button.getTypeName()) as Button
    takenBtn.setVariant({theme: "System3", shape: "Rectangle", style: "Prism"})
    takenBtn.size = new vec3(9.7, 3.4, 1)
    takenBtn.cornerRadius = 0.6
    takenBtn.initialize()

    const takenContent = addContentToElement(takenObj, {
      text: "Taken",
      leadingIcon: takenIconTex,
      iconLayout: "left",
      textAlignment: TextAlignment.Center,
      textSize: 30,
      spacing: 0.35
    })
    takenContent.leadingIconSize = 1.35
    takenContent.useTextColorOverride = true
    takenContent.textColorOverride = takenColor
    takenBtn.onTriggerUp.add(() => {
      if (this.cachedCanMarkTaken && this.cachedMedicineId.length > 0) {
        this.onMarkTakenEvent.invoke(this.cachedMedicineId)
      }
    })
    this.takenButton = takenBtn
    this.takenButtonContent = takenContent

    const putBackObj = createChildSceneObjectWithParentLayer("PutBackButton", actionsObj)
    const putBackItem = putBackObj.createComponent(FlexItem.getTypeName()) as FlexItem
    putBackItem.flexGrow = 1
    putBackItem.overrideWidth = 9.7
    putBackItem.overrideHeight = 3.4
    putBackItem.flexShrink = 0

    const putBackBtn = putBackObj.createComponent(Button.getTypeName()) as Button
    putBackBtn.setVariant({theme: "System3", shape: "Rectangle", style: "Secondary"})
    putBackBtn.size = new vec3(9.7, 3.4, 1)
    putBackBtn.cornerRadius = 0.6
    putBackBtn.initialize()

    const putBackContent = addContentToElement(putBackObj, {
      text: "Put Back",
      leadingIcon: putBackIconTex,
      iconLayout: "left",
      textAlignment: TextAlignment.Center,
      textSize: 30,
      spacing: 0.35
    })
    putBackContent.leadingIconSize = 1.3
    putBackContent.useTextColorOverride = true
    putBackContent.textColorOverride = PUT_BACK_TEXT_COLOR
    putBackBtn.onTriggerUp.add(() => {
      if (this.cachedMedicineId.length > 0) {
        this.onPutBackEvent.invoke(this.cachedMedicineId)
      }
    })

    actionsRow.addItems([takenItem, putBackItem])
    column.addItems([titleItem, dosageItem, scheduleItem, statusItem, actionsItem])
    column.forceLayout()

    this.built = true
    this.applyCachedState()
    this.applyVisibility()
  }

  private applyVisibility(): void {
    if (this.cardHost && !isNull(this.cardHost)) {
      this.cardHost.enabled = this.desiredVisible
    }
  }

  private applyCachedState(): void {
    if (this.titleContent) {
      this.titleContent.text = this.cachedName
    }
    if (this.dosageContent) {
      this.dosageContent.text = this.cachedDosage
    }
    if (this.scheduleContent) {
      this.scheduleContent.text = this.cachedScheduleText
    }
    if (this.statusContent) {
      this.statusContent.text = this.cachedStatusText
      const lower = this.cachedStatusText.toLowerCase()
      if (lower.indexOf("taken") !== -1) {
        this.statusContent.textColorOverride = STATUS_TAKEN_COLOR
      } else if (this.cachedCanMarkTaken) {
        this.statusContent.textColorOverride = STATUS_DUE_COLOR
      } else {
        this.statusContent.textColorOverride = STATUS_OTHER_COLOR
      }
    }
    if (this.takenButton) {
      this.takenButton.inactive = !this.cachedCanMarkTaken
    }
    if (this.takenButtonContent) {
      this.takenButtonContent.text = this.cachedCanMarkTaken ? "Taken" : "Done"
    }
  }

  private safeColor(color: vec4 | null | undefined, fallback: vec4): vec4 {
    if (!color || (color.x === 0 && color.y === 0 && color.z === 0 && color.w === 0)) {
      return fallback
    }
    return color
  }
}
