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

/**
 * Every component in the library, in catalogue order.
 * To add one: create src/catalog/components/<name>/{Name.tsx,definition.tsx}
 * and append the definition here (see docs/ADDING_CONTENT.md).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const componentRegistry: ComponentDefinition<any>[] = [
  buttonDefinition,
  copyButtonDefinition,
  inputDefinition,
  otpDefinition,
  selectDefinition,
  comboboxDefinition,
  checkboxDefinition,
  radioDefinition,
  switchDefinition,
  cardDefinition,
  dialogDefinition,
  drawerDefinition,
  tooltipDefinition,
  popoverDefinition,
  toastDefinition,
  dataTableDefinition,
  tabsDefinition,
  accordionDefinition,
  dropdownDefinition,
  navigationDefinition,
  spinnerDefinition,
  progressDefinition,
  skeletonDefinition,
  emptyStateDefinition,
  barChartDefinition,
  lineChartDefinition,
]
