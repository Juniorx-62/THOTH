import type { LayoutDefinition } from '../types'
import { defineLayout } from '../define'
import parts from './parts.tsx?raw'
import AdminTable from './screens/AdminTable'
import adminTableSrc from './screens/AdminTable.tsx?raw'
import Analytics from './screens/Analytics'
import analyticsSrc from './screens/Analytics.tsx?raw'
import Auth from './screens/Auth'
import authSrc from './screens/Auth.tsx?raw'
import Dashboard from './screens/Dashboard'
import dashboardSrc from './screens/Dashboard.tsx?raw'
import Forms from './screens/Forms'
import formsSrc from './screens/Forms.tsx?raw'
import Onboarding from './screens/Onboarding'
import onboardingSrc from './screens/Onboarding.tsx?raw'
import Permissions from './screens/Permissions'
import permissionsSrc from './screens/Permissions.tsx?raw'
import Profile from './screens/Profile'
import profileSrc from './screens/Profile.tsx?raw'
import Settings from './screens/Settings'
import settingsSrc from './screens/Settings.tsx?raw'
import Users from './screens/Users'
import usersSrc from './screens/Users.tsx?raw'
import AppShell from './screens/AppShell'
import appShellSrc from './screens/AppShell.tsx?raw'
import MasterDetail from './screens/MasterDetail'
import masterDetailSrc from './screens/MasterDetail.tsx?raw'
import Checkout from './screens/Checkout'
import checkoutSrc from './screens/Checkout.tsx?raw'
import Pricing from './screens/Pricing'
import pricingSrc from './screens/Pricing.tsx?raw'
import ErrorPages from './screens/ErrorPages'
import errorPagesSrc from './screens/ErrorPages.tsx?raw'

const ADDED = '2026-11-14T14:00:00Z'
const ADDED_BATCH_4 = '2026-11-15T12:00:00Z'
const ADDED_BATCH_6 = '2026-11-15T18:00:00Z'
const withParts = (name: string, source: string) => [
  { name, source },
  { name: 'parts.tsx', source: parts },
]

export const layoutRegistry: LayoutDefinition[] = [
  defineLayout({
    id: 'app-shell',
    name: 'App Shell',
    description:
      'Application frame whose sidebar collapses to an icon rail that peeks open on hover, resizes by dragging (or arrow keys) and turns into an off-canvas drawer on narrow frames.',
    category: 'App Shell',
    tags: ['sidebar', 'collapsible', 'resizable', 'navigation', 'drawer', 'workspace switcher'],
    addedAt: ADDED_BATCH_4,
    grid: '56px rail ↔ 200–360px sidebar · fluid main · drawer below 768px of frame width',
    structure: [
      { name: 'Workspace switcher', detail: 'Logo, workspace name and plan; just the logo in the rail.' },
      { name: 'Grouped navigation', detail: 'Counts and attention dots; in the rail, labels become tooltips and dots stay visible.' },
      { name: 'Collapse + resize', detail: 'Collapse to a 56px rail that peeks open after a short hover; drag the edge or use ← → (Shift for bigger steps), double-click resets.' },
      { name: 'Top bar', detail: 'Hamburger (narrow only), breadcrumb, search, notifications, account.' },
      { name: 'Drawer', detail: 'Below 768px the same navigation opens as a modal drawer with a scrim; Escape closes it.' },
    ],
    Component: AppShell,
    files: withParts('AppShell.tsx', appShellSrc),
  }),
  defineLayout({
    id: 'master-detail',
    name: 'Master–Detail',
    description:
      'Filterable list beside the selected item: search, status filter with counts, arrow-key navigation, previous/next in the detail — and one pane at a time on narrow frames.',
    category: 'Master–Detail',
    tags: ['list', 'detail', 'inbox', 'split view', 'keyboard', 'filters'],
    addedAt: ADDED_BATCH_4,
    grid: '340px list · fluid detail · single pane below 768px of frame width',
    structure: [
      { name: 'List header', detail: 'Title with the visible count, search and a segmented status filter with counts.' },
      { name: 'List', detail: 'Unread dot, subject, requester, age and status; ↑ ↓ move the selection.' },
      { name: 'Detail header', detail: 'ID, subject and status beside “3 of 6” with previous/next buttons.' },
      { name: 'Conversation + reply', detail: 'Message thread and a reply box with secondary and primary actions.' },
      { name: 'Narrow frames', detail: 'The list fills the frame; choosing an item shows the detail with a Back button.' },
    ],
    Component: MasterDetail,
    files: [{ name: 'MasterDetail.tsx', source: masterDetailSrc }],
  }),
  defineLayout({
    id: 'dashboard-overview',
    name: 'Dashboard Overview',
    description: 'Application frame with KPI row, trend chart and an activity list — the default landing view of a SaaS product.',
    category: 'Dashboards',
    tags: ['kpi', 'sidebar', 'chart', 'activity'],
    addedAt: ADDED,
    grid: '208px sidebar · fluid main · 4-col KPI grid · 1.6fr / 1fr split',
    structure: [
      { name: 'Sidebar', detail: 'Primary navigation; collapses to a horizontal strip below 768px of frame width.' },
      { name: 'Top bar', detail: 'Page title, search, notifications, primary action, avatar.' },
      { name: 'KPI row', detail: 'Four stat cards — 2 columns on narrow frames.' },
      { name: 'Content split', detail: 'Trend chart (wide) beside a recent-activity list.' },
    ],
    Component: Dashboard,
    files: withParts('Dashboard.tsx', dashboardSrc),
  }),
  defineLayout({
    id: 'settings',
    name: 'Settings Page',
    description:
      'Section navigation with label/field rows and a save bar that exists only while values differ from what was saved — reverting by hand hides it again; ⌘/Ctrl+S saves.',
    category: 'Settings',
    tags: ['form', 'preferences', 'save bar', 'sections', 'dirty state'],
    addedAt: ADDED,
    grid: '192px section nav · 200px label column · fluid fields',
    structure: [
      { name: 'Section nav', detail: 'Vertical list on wide frames, horizontal scroller on narrow ones; a dot marks sections with unsaved edits.' },
      { name: 'Setting groups', detail: 'Two-column rows: description on the left, controls on the right.' },
      { name: 'Save bar', detail: 'useDirty compares with the saved snapshot; the bar shows the change count, Discard restores, Save commits.' },
    ],
    Component: Settings,
    files: [{ name: 'Settings.tsx', source: settingsSrc }],
  }),
  defineLayout({
    id: 'user-management',
    name: 'User Management',
    description: 'Members list with search, role filter, row selection, bulk-action bar and pagination.',
    category: 'User Management',
    tags: ['table', 'members', 'bulk actions', 'filters'],
    addedAt: ADDED,
    grid: 'Max 1152px · toolbar row · full-width table',
    structure: [
      { name: 'Header', detail: 'Title with count, export and invite actions.' },
      { name: 'Toolbar', detail: 'Search input + role select, stacked on narrow frames.' },
      { name: 'Bulk bar', detail: 'Appears only while rows are selected.' },
      { name: 'Table + pager', detail: 'Sortable columns, avatars, status pills.' },
    ],
    Component: Users,
    files: withParts('Users.tsx', usersSrc),
  }),
  defineLayout({
    id: 'multi-step-form',
    name: 'Multi-step Form',
    description: 'Stepper with one focused question group per step and a live summary panel.',
    category: 'Forms',
    tags: ['wizard', 'stepper', 'checkout', 'summary'],
    addedAt: ADDED,
    grid: 'Fluid form · 280px summary aside (stacks below 896px)',
    structure: [
      { name: 'Stepper', detail: 'Numbered steps with completed checkmarks.' },
      { name: 'Step body', detail: 'Only the current step’s fields; validation gates Continue.' },
      { name: 'Summary', detail: 'Mirrors the answers so far, including price.' },
    ],
    Component: Forms,
    files: [{ name: 'Forms.tsx', source: formsSrc }],
  }),
  defineLayout({
    id: 'auth-split',
    name: 'Split Sign-in',
    description: 'Brand panel beside a passwordless sign-in form with inline validation and a sent state.',
    category: 'Authentication',
    tags: ['login', 'magic link', 'sso', 'split screen'],
    addedAt: ADDED,
    grid: '50 / 50 split · brand panel hidden below 768px',
    structure: [
      { name: 'Brand panel', detail: 'Logo, construction-grid texture and a testimonial.' },
      { name: 'Form column', detail: 'Max 384px, vertically centred; email → link sent state.' },
    ],
    Component: Auth,
    files: [{ name: 'Auth.tsx', source: authSrc }],
  }),
  defineLayout({
    id: 'admin-table',
    name: 'Management Table',
    description:
      'Invoice management in one composition: KPI tiles that filter by status, filters whose options show how many rows they leave, removable chips, sort, row actions, pagination — and a filter sheet with “Show N invoices” on narrow screens.',
    category: 'Admin Tables',
    tags: ['invoices', 'filters', 'facet counts', 'kpi', 'filter sheet', 'chips', 'pagination', 'row actions'],
    addedAt: ADDED,
    grid: 'Max 1152px · 4 KPI tiles (2 below 768px) · inline filter bar from 768px, sheet below',
    structure: [
      { name: 'KPI tiles', detail: 'Total and count per status; pressing one filters the table (aria-pressed), pressing it again clears it. Figures follow the other filters.' },
      { name: 'Filter bar', detail: 'Search, customers (multi-select with counts), due period (counts per option) and sort. Counts exclude their own facet, so each one says what picking it would leave.' },
      { name: 'Chips', detail: 'One removable chip per active filter, plus “Clear all”; the match count is announced politely.' },
      { name: 'Table', detail: 'Compact, striped, sticky header; an inline Open action and a “…” menu (reminder only when overdue, delete disabled once paid); cards below 36rem; an inline empty state with “Clear filters”.' },
      { name: 'Filter sheet', detail: 'Below 768px: checkboxes and radios with counts, edited as a draft — the footer reads “Show N invoices” and applies on press; Esc or the backdrop closes it and focus returns to “Filters”.' },
    ],
    Component: AdminTable,
    files: withParts('AdminTable.tsx', adminTableSrc),
  }),
  defineLayout({
    id: 'permissions-matrix',
    name: 'Roles & Permissions',
    description:
      'Permission tree per role — checking a permission grants its area, clearing an area clears its children, partial areas show a mixed state, locks state their reason — plus the roles × capabilities matrix, sharing one draft and save bar.',
    category: 'Permissions',
    tags: ['rbac', 'roles', 'tree', 'matrix', 'checkbox', 'save bar'],
    addedAt: ADDED,
    grid: '220px role list · fluid permission tree — or capability column · one 96px column per role',
    structure: [
      { name: 'View switch', detail: '“By role” (tree) or “Matrix” (all roles side by side).' },
      { name: 'Role list', detail: 'Live “N of M permissions” per role; a dot marks roles with unsaved changes; the owner is locked.' },
      { name: 'Permission tree', detail: 'Area checkbox with mixed state above indented permissions; owner-only permissions are locked with the reason beside them.' },
      { name: 'Reset + save bar', detail: 'Reset a role to its defaults; the save bar counts changed roles and discards back to the saved state.' },
    ],
    Component: Permissions,
    files: [{ name: 'Permissions.tsx', source: permissionsSrc }],
  }),
  defineLayout({
    id: 'onboarding-checklist',
    name: 'Onboarding Checklist',
    description: 'Welcome header, overall progress and a checklist that highlights the next best step.',
    category: 'Onboarding',
    tags: ['getting started', 'checklist', 'progress', 'activation'],
    addedAt: ADDED,
    grid: 'Single column · max 672px',
    structure: [
      { name: 'Welcome', detail: 'Personalised greeting and expectation (“four steps”).' },
      { name: 'Progress', detail: 'Labelled progress bar.' },
      { name: 'Checklist', detail: 'Next step emphasised; completed steps can be undone.' },
    ],
    Component: Onboarding,
    files: [{ name: 'Onboarding.tsx', source: onboardingSrc }],
  }),
  defineLayout({
    id: 'profile',
    name: 'Profile Page',
    description: 'Cover, overlapping avatar, identity and actions, stats strip and a tabbed activity timeline.',
    category: 'Profile',
    tags: ['user', 'timeline', 'cover', 'tabs'],
    addedAt: ADDED,
    grid: 'Cover band · max 896px content · 3-col stats',
    structure: [
      { name: 'Cover + identity', detail: 'Avatar overlaps the cover; actions align right on wide frames.' },
      { name: 'Stats strip', detail: 'Three key numbers in a divided card.' },
      { name: 'Tabs + feed', detail: 'Vertical timeline with icon markers.' },
    ],
    Component: Profile,
    files: withParts('Profile.tsx', profileSrc),
  }),
  defineLayout({
    id: 'analytics-report',
    name: 'Analytics Report',
    description: 'Range switcher, KPI cards with sparklines, period comparison chart and a source breakdown.',
    category: 'Analytics',
    tags: ['report', 'sparkline', 'comparison', 'date range'],
    addedAt: ADDED,
    grid: '3-col KPIs · 1.7fr / 1fr chart split',
    structure: [
      { name: 'Header', detail: 'Title, comparison note and a segmented date range.' },
      { name: 'KPI cards', detail: 'Value, delta and a sparkline per metric.' },
      { name: 'Charts', detail: 'Current vs previous line chart beside a horizontal bar breakdown.' },
    ],
    Component: Analytics,
    files: withParts('Analytics.tsx', analyticsSrc),
  }),
  defineLayout({
    id: 'checkout',
    name: 'Checkout',
    description:
      'Short payment form beside the order summary: card brand detected while typing, input masks, a discount code, errors on submit with focus on the first one, and a success state.',
    category: 'Commerce',
    tags: ['payment', 'form', 'validation', 'order summary', 'coupon'],
    addedAt: ADDED_BATCH_6,
    grid: 'Fluid form · 340px summary · summary folds into a toggle below 768px of frame width',
    structure: [
      { name: 'Order summary', detail: 'Items, discount code, subtotal, tax and total; a “Show order summary · $X” toggle on narrow frames.' },
      { name: 'Contact', detail: 'Email for the receipt with autocomplete.' },
      { name: 'Payment', detail: 'Name, card number (grouped, brand detected), expiry MM/YY, CVC and postal code with cc-* autocomplete.' },
      { name: 'Submit', detail: 'Validation on submit only; each error sits under its field and focus moves to the first; Pay shows the total and a loading state.' },
    ],
    Component: Checkout,
    files: [{ name: 'Checkout.tsx', source: checkoutSrc }],
  }),
  defineLayout({
    id: 'pricing',
    name: 'Pricing',
    description: 'Monthly/yearly switch that updates every price, three plans with one featured, a comparison table and an FAQ.',
    category: 'Commerce',
    tags: ['plans', 'marketing', 'billing period', 'comparison', 'faq'],
    addedAt: ADDED_BATCH_6,
    grid: 'Centered header · 3-col plans (stacked below 768px) · scrollable comparison table · 672px FAQ',
    structure: [
      { name: 'Header', detail: 'Headline, pricing note and a segmented monthly/yearly switch with the saving spelled out.' },
      { name: 'Plans', detail: 'Name, audience, price per seat, primary action and features; the featured plan is outlined and labelled.' },
      { name: 'Comparison', detail: 'Feature × plan table with labelled check/minus icons; scrolls inside its own box on narrow frames.' },
      { name: 'FAQ', detail: 'Accordion of billing questions.' },
    ],
    Component: Pricing,
    files: [{ name: 'Pricing.tsx', source: pricingSrc }],
  }),
  defineLayout({
    id: 'error-pages',
    name: 'Error Pages',
    description: '404, 403, 401, 500, 503 and offline in one shell — what happened, whose fault it is and the single useful next step.',
    category: 'States',
    tags: ['404', 'errors', 'maintenance', 'offline', 'empty states'],
    addedAt: ADDED_BATCH_6,
    grid: 'Centered column · max 448px',
    structure: [
      { name: 'Code + icon', detail: 'Large muted code (decorative) and an icon for the situation.' },
      { name: 'Message', detail: 'A plain title and one sentence on cause and safety (“your data is safe”).' },
      { name: 'Actions', detail: 'Go home / request access / sign in / retry; 503 counts down to an automatic retry; 500 offers a copyable error ID.' },
    ],
    Component: ErrorPages,
    files: [{ name: 'ErrorPages.tsx', source: errorPagesSrc }],
  }),
]
