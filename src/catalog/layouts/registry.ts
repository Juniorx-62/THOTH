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

const ADDED = '2026-11-14T14:00:00Z'
const withParts = (name: string, source: string) => [
  { name, source },
  { name: 'parts.tsx', source: parts },
]

export const layoutRegistry: LayoutDefinition[] = [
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
    description: 'Section navigation with label/field rows and a sticky save bar that only activates when something changed.',
    category: 'Settings',
    tags: ['form', 'preferences', 'sticky footer', 'sections'],
    addedAt: ADDED,
    grid: '192px section nav · 200px label column · fluid fields',
    structure: [
      { name: 'Section nav', detail: 'Vertical list on wide frames, horizontal scroller on narrow ones.' },
      { name: 'Setting groups', detail: 'Two-column rows: description on the left, controls on the right.' },
      { name: 'Save bar', detail: 'Sticky at the bottom; shows “Unsaved changes” and enables actions.' },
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
    name: 'Admin Data Table',
    description: 'Dense invoice table with status tabs, sticky header, striped rows and row actions.',
    category: 'Admin Tables',
    tags: ['invoices', 'dense', 'sticky header', 'tabs'],
    addedAt: ADDED,
    grid: 'Max 1152px · scroll container with sticky header',
    structure: [
      { name: 'Header', detail: 'Title with an outstanding total and primary actions.' },
      { name: 'Status tabs', detail: 'Filter rows by state with counts.' },
      { name: 'Table', detail: 'Compact density, monospace identifiers, right-aligned money.' },
    ],
    Component: AdminTable,
    files: withParts('AdminTable.tsx', adminTableSrc),
  }),
  defineLayout({
    id: 'permissions-matrix',
    name: 'Permissions Matrix',
    description: 'Roles × capabilities grid grouped by area, with a locked owner column and dirty-state save.',
    category: 'Permissions',
    tags: ['rbac', 'roles', 'matrix', 'checkbox'],
    addedAt: ADDED,
    grid: 'Capability column · one 96px column per role · horizontal scroll under 560px',
    structure: [
      { name: 'Column headers', detail: 'One per role; owner is always granted.' },
      { name: 'Row groups', detail: 'colgroup headings split capabilities by area.' },
      { name: 'Cells', detail: 'Labelled checkboxes (“Editor: Roll back”).' },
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
]
