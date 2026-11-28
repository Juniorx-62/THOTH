import type { ComponentDefinition } from '../types'
import { buttonDefinition, copyButtonDefinition } from './button/definition'
import { inputDefinition, otpDefinition } from './input/definition'
import { comboboxDefinition, selectDefinition } from './select/definition'
import { checkboxDefinition, radioDefinition, switchDefinition } from './checkbox/definition'
import { cardDefinition } from './card/definition'
import { dialogDefinition, drawerDefinition } from './dialog/definition'
import { popoverDefinition, tooltipDefinition } from './tooltip/definition'
import { toastDefinition } from './toast/definition'
import { dataTableDefinition } from './data-table/definition'
import { accordionDefinition, tabsDefinition } from './tabs/definition'
import { dropdownDefinition, navigationDefinition } from './dropdown-menu/definition'
import { emptyStateDefinition, progressDefinition, skeletonDefinition, spinnerDefinition } from './spinner/definition'
import { barChartDefinition, lineChartDefinition } from './bar-chart/definition'
import { alertDefinition, avatarDefinition, statusBadgeDefinition } from './badge/definition'
import { segmentedDefinition, stepperDefinition } from './segmented/definition'
import { statCardDefinition } from './stat-card/definition'
import { confirmDefinition, saveBarDefinition } from './confirm/definition'
import { datePickerDefinition } from './date-picker/definition'
import { choiceCardsDefinition, moneyInputDefinition, numberFieldDefinition, passwordFieldDefinition, sliderDefinition } from './number-field/definition'
import { dropzoneDefinition, tagInputDefinition, toggleGroupDefinition } from './tag-input/definition'
import { bannerQueueDefinition, contextMenuDefinition, hoverCardDefinition, timelineDefinition, tourDefinition } from './context-menu/definition'
import { extraForms } from './registry-extra-forms'
import { extraStructure } from './registry-extra-structure'
import { extraVisual } from './registry-extra-visual'
import { extra21st } from './registry-extra-21st'
import { themePickerDefinition } from './theme-picker/definition'
import { chatBubbleDefinition } from './chat-bubble/definition'

/**
 * Every component in the library, in catalogue order.
 * To add one: create src/catalog/components/<name>/{Name.tsx,definition.tsx}
 * and append the definition here (see docs/ADDING_CONTENT.md).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const componentRegistry: ComponentDefinition<any>[] = [
  buttonDefinition,
  copyButtonDefinition,
  toggleGroupDefinition,
  inputDefinition,
  otpDefinition,
  numberFieldDefinition,
  passwordFieldDefinition,
  moneyInputDefinition,
  sliderDefinition,
  dropzoneDefinition,
  datePickerDefinition,
  selectDefinition,
  comboboxDefinition,
  tagInputDefinition,
  checkboxDefinition,
  radioDefinition,
  segmentedDefinition,
  choiceCardsDefinition,
  themePickerDefinition,
  switchDefinition,
  saveBarDefinition,
  statusBadgeDefinition,
  avatarDefinition,
  alertDefinition,
  bannerQueueDefinition,
  cardDefinition,
  statCardDefinition,
  dialogDefinition,
  confirmDefinition,
  drawerDefinition,
  tooltipDefinition,
  popoverDefinition,
  hoverCardDefinition,
  tourDefinition,
  toastDefinition,
  dataTableDefinition,
  tabsDefinition,
  accordionDefinition,
  dropdownDefinition,
  contextMenuDefinition,
  navigationDefinition,
  stepperDefinition,
  timelineDefinition,
  spinnerDefinition,
  progressDefinition,
  skeletonDefinition,
  emptyStateDefinition,
  barChartDefinition,
  lineChartDefinition,
  chatBubbleDefinition,
  ...extraForms,
  ...extraStructure,
  ...extraVisual,
  ...extra21st,
]
