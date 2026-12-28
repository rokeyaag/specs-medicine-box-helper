import Event, {PublicApi} from "InteractionKit.lspkg/Utils/Event"
import {Button} from "UIKit.lspkg/Scripts/Components/Button/Button"
import {ElementContent, TextAlignment, TextSizing} from "UIKit.lspkg/Scripts/Components/Content/ElementContent"
import {addContentToElement} from "UIKit.lspkg/Scripts/Components/Content/ElementContentFactory"
import {Frame} from "UIKit.lspkg/Scripts/Components/Frame/Frame"
import {FlexItem} from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexItem"
import {FlexLayout} from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexLayout"
import {FlexAlign, FlexDirection, FlexJustify} from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexTypes"
import {ToggleGroup} from "UIKit.lspkg/Scripts/Components/Toggle/ToggleGroup"
import {System3} from "UIKit.lspkg/Scripts/Themes/System-3.0/System3"
import {ThemeService} from "UIKit.lspkg/Scripts/Themes/ThemeService"
import {CanvasController} from "UIKit.lspkg/Scripts/Utility/CanvasController"
import {createChildSceneObjectWithParentLayer} from "UIKit.lspkg/Scripts/Utility/SceneUtilities"
import {RoundedRectangle, RoundedRectBlendMode} from "UIKit.lspkg/Scripts/Visuals/RoundedRectangle/RoundedRectangle"

type DoseName = "Morning" | "Noon" | "Night"

interface DoseButtonEntry {
  dose: DoseName
  button: Button
  content: ElementContent
}

const DOSE_ORDER: ReadonlyArray<DoseName> = ["Morning", "Noon", "Night"]
const BUTTON_IDLE_TEXT_COLOR = new vec4(0.92, 0.96, 0.99, 1.0)
const HEADER_TEXT_COLOR = new vec4(0.97, 0.99, 1.0, 1.0)
const BOX_OPEN_COLOR = new vec4(0.45, 0.96, 0.78, 1.0)
const BOX_CLOSED_COLOR = new vec4(0.98, 0.84, 0.46, 1.0)

/**
 * MedicineBoxDoseSelectorUI — UIKit spatial dose-time selector panel (Morning / Noon / Night)
 * with active dose, due-count, and box open/closed status readout.
 */
@component
export class MedicineBoxDoseSelectorUI extends BaseScriptComponent {
  @ui.label('<span style="color: #60A5FA;">MedicineBoxDoseSelectorUI – Daily Dose Selector</span>')
  @ui.separator

  @ui.label('<span style="color: #60A5FA;">Settings</span>')
  @ui.group_start("Settings")
  @input("vec4", "{0.22,0.88,0.80,1}")
  @widget(new ColorWidget())
  @hint("Highlight color applied to the active dose button label")
  accentColor: vec4 = new vec4(0.22, 0.88, 0.80, 1.0)

  @input("vec4", "{0.16,0.22,0.30,0.95}")
  @widget(new ColorWidget())
  @hint("Subtle dark backing plate color for additive display contrast")
  cardBackingColor: vec4 = new vec4(0.16, 0.22, 0.30, 0.95)

  @input("string", "DOSE")
  @hint("Label suffix/prefix shown next to the active dose name in the status header")
  doseStatusLabelPrefix: string = "DOSE"
  @ui.group_end

  @ui.separator
  @ui.label('<span style="color: #60A5FA;">Icons</span>')
  @ui.group_start("Icons")
  @input
  @allowUndefined
  @hint("Optional icon override for the Morning dose button")
  morningIcon: Texture | null = null

  @input
  @allowUndefined
  @hint("Optional icon override for the Noon dose button")
  noonIcon: Texture | null = null

  @input
  @allowUndefined
  @hint("Optional icon override for the Night dose button")
  nightIcon: Texture | null = null
  @ui.group_end

  private readonly onSelectDoseEvent: Event<string> = new Event<string>()
  public get onSelectDose(): PublicApi<string> {
    return this.onSelectDoseEvent.publicApi()
  }

  private built: boolean = false
  private cachedDose: DoseName = "Morning"
  private cachedDueCount: number = 0
  private cachedTotalForDose: number = 0
  private cachedBoxOpen: boolean = false

  private doseStatusContent: ElementContent | null = null
  private boxStatusContent: ElementContent | null = null
  private buttonEntries: DoseButtonEntry[] = []

  onAwake(): void {
    this.createEvent("OnStartEvent").bind(() => this.onStart())
  }

  public setActiveDose(doseLabel: string, dueCount: number, totalForDose: number): void {
    this.cachedDose = this.normalizeDoseName(doseLabel)
    this.cachedDueCount = Math.max(0, dueCount)
    this.cachedTotalForDose = Math.max(0, totalForDose)
    if (this.built) {
      this.applyCachedState()
    }
  }

  public setBoxStatus(isOpen: boolean): void {
    this.cachedBoxOpen = isOpen
    if (this.built) {
      this.applyCachedState()
    }
  }

  public selectDoseForTest(dose: string): void {
    const normalized = this.normalizeDoseName(dose)
    this.emitDoseSelection(normalized)
  }

  private onStart(): void {
    ThemeService.getInstance().setTheme(System3)

    const frame = this.sceneObject.createComponent(Frame.getTypeName()) as Frame
    frame.setThemeOverride("System3")
    frame.innerSize = new vec2(26, 7.5)
    frame.autoScaleContent = false
    frame.allowScaling = false
    frame.allowTranslation = false
    frame.onInitialized.add(() => this.buildContent(frame))
  }

  private buildContent(frame: Frame): void {
    frame.showCloseButton = false
    frame.showFollowButton = false
    frame.margin = 1.5

    const contentRoot = createChildSceneObjectWithParentLayer("DoseSelectorContentRoot", frame.content)
    contentRoot.getTransform().setLocalPosition(new vec3(0, 0, 0.3))
    new CanvasController(contentRoot, {allowInherited: false}).ensure(new vec2(26, 7.5))

    const backingColor = this.safeColor(this.cardBackingColor, new vec4(0.16, 0.22, 0.30, 0.95))
    const backingObj = createChildSceneObjectWithParentLayer("DoseSelectorBacking", contentRoot)
    const backing = backingObj.createComponent(RoundedRectangle.getTypeName()) as RoundedRectangle
    backing.size = new vec2(25.6, 7.1)
    backing.cornerRadius = 0.75
    backing.blendMode = RoundedRectBlendMode.Normal
    backing.backgroundColor = backingColor
    backing.opacity = backingColor.a
    backing.cullWhenTransparent = true
    backing.initialize()

    const foreground = createChildSceneObjectWithParentLayer("DoseSelectorForeground", contentRoot)
    foreground.getTransform().setLocalPosition(new vec3(0, 0, 0.15))

    const column = foreground.createComponent(FlexLayout.getTypeName()) as FlexLayout
    column.autoDiscoverItemsOnStart = false
    column.direction = FlexDirection.Column
    column.width = 23.8
    column.height = 6.3
    column.justifyContent = FlexJustify.SpaceBetween
    column.alignItems = FlexAlign.Stretch
    column.rowGap = 0.5

    const headerObj = createChildSceneObjectWithParentLayer("StatusHeaderRow", foreground)
    const headerItem = headerObj.createComponent(FlexItem.getTypeName()) as FlexItem
    headerItem.overrideHeight = 2.1
    headerItem.flexShrink = 0

    const headerRow = headerObj.createComponent(FlexLayout.getTypeName()) as FlexLayout
    headerRow.autoDiscoverItemsOnStart = false
    headerRow.direction = FlexDirection.Row
    headerRow.justifyContent = FlexJustify.SpaceBetween
    headerRow.alignItems = FlexAlign.Center
    headerRow.columnGap = 0.5

    const doseLabelObj = createChildSceneObjectWithParentLayer("DoseStatusText", headerObj)
    const doseLabelItem = doseLabelObj.createComponent(FlexItem.getTypeName()) as FlexItem
    doseLabelItem.overrideWidth = 14.0
    doseLabelItem.overrideHeight = 2.1
    doseLabelItem.flexGrow = 1
    doseLabelItem.flexShrink = 1

    const doseContent = addContentToElement(doseLabelObj, {
      text: "MORNING DOSE • 0 of 0 due",
      textAlignment: TextAlignment.Left,
      textSizing: TextSizing.Hug,
      textSize: 34,
      sizeOverride: new vec2(13.6, 2.1)
    })
    doseContent.useTextColorOverride = true
    doseContent.textColorOverride = HEADER_TEXT_COLOR
    this.doseStatusContent = doseContent

    const boxLabelObj = createChildSceneObjectWithParentLayer("BoxStatusText", headerObj)
    const boxLabelItem = boxLabelObj.createComponent(FlexItem.getTypeName()) as FlexItem
    boxLabelItem.overrideWidth = 9.9
    boxLabelItem.overrideHeight = 2.1
    boxLabelItem.flexShrink = 0

    const boxContent = addContentToElement(boxLabelObj, {
      text: "Box Closed • Pinch lid",
      textAlignment: TextAlignment.Right,
      textSizing: TextSizing.Hug,
      textSize: 30,
      sizeOverride: new vec2(9.7, 2.1)
    })
    boxContent.useTextColorOverride = true
    boxContent.textColorOverride = BOX_CLOSED_COLOR
    this.boxStatusContent = boxContent

    headerRow.addItems([doseLabelItem, boxLabelItem])

    const buttonsObj = createChildSceneObjectWithParentLayer("DoseButtonsRow", foreground)
    const buttonsItem = buttonsObj.createComponent(FlexItem.getTypeName()) as FlexItem
    buttonsItem.overrideHeight = 3.9
    buttonsItem.flexShrink = 0

    const buttonsRow = buttonsObj.createComponent(FlexLayout.getTypeName()) as FlexLayout
    buttonsRow.autoDiscoverItemsOnStart = false
    buttonsRow.direction = FlexDirection.Row
    buttonsRow.justifyContent = FlexJustify.SpaceBetween
    buttonsRow.alignItems = FlexAlign.Center
    buttonsRow.columnGap = 0.6

    const toggleGroup = buttonsObj.createComponent(ToggleGroup.getTypeName()) as ToggleGroup
    toggleGroup.allowAllTogglesOff = false

    const iconMap: Record<DoseName, Texture> = {
      Morning: this.morningIcon ?? (requireAsset("../Icons/wb_sunny.png") as Texture),
      Noon: this.noonIcon ?? (requireAsset("../Icons/light_mode.png") as Texture),
      Night: this.nightIcon ?? (requireAsset("../Icons/bedtime.png") as Texture)
    }

    const buttonFlexItems: FlexItem[] = []
    for (const dose of DOSE_ORDER) {
      const btnObj = createChildSceneObjectWithParentLayer(`${dose}Button`, buttonsObj)
      const btnItem = btnObj.createComponent(FlexItem.getTypeName()) as FlexItem
      btnItem.flexGrow = 1
      btnItem.overrideWidth = 7.7
      btnItem.overrideHeight = 3.9
      btnItem.flexShrink = 0

      const button = btnObj.createComponent(Button.getTypeName()) as Button
      button.setVariant({theme: "System3", shape: "Rectangle", style: "Secondary"})
      button.setIsToggleable(true)
      button.size = new vec3(7.7, 3.9, 1)
      button.cornerRadius = 0.55
      button.initialize()

      const content = addContentToElement(btnObj, {
        text: dose,
        leadingIcon: iconMap[dose],
        iconLayout: "left",
        textAlignment: TextAlignment.Center,
        textSize: 34,
        spacing: 0.3
      })
      content.leadingIconSize = 1.35
      content.useTextColorOverride = true
      content.textColorOverride = BUTTON_IDLE_TEXT_COLOR

      toggleGroup.registerToggleable(button, dose)
      button.onTriggerUp.add(() => this.emitDoseSelection(dose))

      this.buttonEntries.push({dose, button, content})
      buttonFlexItems.push(btnItem)
    }

    buttonsRow.addItems(buttonFlexItems)
    column.addItems([headerItem, buttonsItem])
    column.forceLayout()

    this.built = true
    this.applyCachedState()
  }

  private emitDoseSelection(dose: DoseName): void {
    this.onSelectDoseEvent.invoke(dose)
  }

  private applyCachedState(): void {
    const prefix = (this.doseStatusLabelPrefix ?? "DOSE").trim()
    const doseHeader = prefix.length > 0 ? `${this.cachedDose.toUpperCase()} ${prefix}` : this.cachedDose.toUpperCase()
    if (this.doseStatusContent) {
      this.doseStatusContent.text = `${doseHeader} • ${this.cachedDueCount} of ${this.cachedTotalForDose} due`
    }

    if (this.boxStatusContent) {
      this.boxStatusContent.text = this.cachedBoxOpen ? "Box Open • Grab med" : "Box Closed • Pinch lid"
      this.boxStatusContent.textColorOverride = this.cachedBoxOpen ? BOX_OPEN_COLOR : BOX_CLOSED_COLOR
    }

    const activeColor = this.safeColor(this.accentColor, new vec4(0.22, 0.88, 0.80, 1.0))
    for (const entry of this.buttonEntries) {
      const isSelected = entry.dose === this.cachedDose
      entry.button.isOn = isSelected
      entry.content.textColorOverride = isSelected ? activeColor : BUTTON_IDLE_TEXT_COLOR
    }
  }

  private normalizeDoseName(doseLabel: string): DoseName {
    const normalized = (doseLabel ?? "").trim().toLowerCase()
    if (normalized === "noon") return "Noon"
    if (normalized === "night") return "Night"
    return "Morning"
  }

  private safeColor(color: vec4 | null | undefined, fallback: vec4): vec4 {
    if (!color || (color.x === 0 && color.y === 0 && color.z === 0 && color.w === 0)) {
      return fallback
    }
    return color
  }
}
