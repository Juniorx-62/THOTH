import { CircleCheck, Clock3, Rocket, TriangleAlert } from 'lucide-react'
import { defineComponent, options, toneOptions, useSyncedState } from '../../define'
import { jsx } from '~/lib/code/jsx'
import { StatusBadge, type BadgeAppearance, type BadgeTone } from './StatusBadge'
import { Avatar, AvatarStack, type AvatarSize, type AvatarStatus } from '../avatar/Avatar'
import { Alert, type AlertAppearance, type AlertTone } from '../alert/Alert'
import { Button } from '../button/Button'
import source from './StatusBadge.tsx?raw'
import avatarSource from '../avatar/Avatar.tsx?raw'
import alertSource from '../alert/Alert.tsx?raw'

/* ---------------------------------------------------------------------- */
/* Status badge                                                            */
/* ---------------------------------------------------------------------- */

interface BadgeDemoProps {
  label: string
  tone: BadgeTone
  appearance: BadgeAppearance
  size: 'sm' | 'md'
  dot: 'none' | 'static' | 'pulse'
  icon: boolean
}

const badgeIcons: Partial<Record<BadgeTone, typeof CircleCheck>> = {
  success: CircleCheck,
  warning: TriangleAlert,
  error: TriangleAlert,
  info: Clock3,
  primary: Rocket,
}

export const statusBadgeDefinition = defineComponent<BadgeDemoProps>({
  id: 'status-badge',
  name: 'Status Badge',
  description: 'Compact state label in six tones and three appearances, with an optional status dot (static or live) or icon.',
  category: 'badges',
  tags: ['status', 'label', 'pill', 'tag', 'live'],
  addedAt: '2026-11-15T09:00:00Z',
  files: [{ name: 'StatusBadge.tsx', source }],
  reference: { label: 'WCAG 1.4.1 — Use of colour', url: 'https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html' },
  defaultProps: { label: 'Published', tone: 'success', appearance: 'soft', size: 'sm', dot: 'static', icon: false },
  controls: {
    label: { type: 'text', label: 'Label' },
    tone: { type: 'color', label: 'Tone', options: toneOptions('neutral', 'primary', 'success', 'warning', 'error', 'info') },
    appearance: { type: 'segmented', label: 'Appearance', options: options('soft', 'solid', 'outline') },
    size: { type: 'segmented', label: 'Size', options: options('sm', 'md') },
    dot: { type: 'segmented', label: 'Dot', options: options('none', 'static', 'pulse') },
    icon: { type: 'boolean', label: 'Icon', description: 'Replaces the dot' },
  },
  variants: [
    { name: 'Live', props: { label: 'Live', tone: 'success', dot: 'pulse' } },
    { name: 'Pending review', props: { label: 'Pending review', tone: 'warning', dot: 'static' } },
    { name: 'Failed', props: { label: 'Failed', tone: 'error', appearance: 'solid', dot: 'none', icon: true } },
    { name: 'Draft', props: { label: 'Draft', tone: 'neutral', appearance: 'outline', dot: 'none' } },
    { name: 'Beta', props: { label: 'Beta', tone: 'primary', appearance: 'soft', dot: 'none', icon: true } },
  ],
  states: [
    { name: 'Soft', props: { appearance: 'soft' } },
    { name: 'Solid', props: { appearance: 'solid' } },
    { name: 'Outline', props: { appearance: 'outline' } },
  ],
  Preview: ({ label, tone, appearance, size, dot, icon }) => {
    const Icon = badgeIcons[tone] ?? Clock3
    return (
      <StatusBadge tone={tone} appearance={appearance} size={size} dot={!icon && dot !== 'none' ? (dot === 'pulse' ? 'pulse' : true) : undefined} icon={icon ? <Icon /> : undefined}>
        {label}
      </StatusBadge>
    )
  },
  usage: (p) =>
    `import { StatusBadge } from './StatusBadge'\n\n` +
    jsx(
      'StatusBadge',
      { tone: p.tone, appearance: p.appearance, size: p.size, dot: p.icon || p.dot === 'none' ? undefined : p.dot === 'pulse' ? 'pulse' : true },
      { defaults: { tone: 'neutral', appearance: 'soft', size: 'sm' }, children: p.label },
    ),
  a11y: [
    'The text names the state — the colour, dot and icon only reinforce it (WCAG 1.4.1).',
    'Dots and icons are aria-hidden; the pulsing dot stops under reduced motion.',
  ],
})

/* ---------------------------------------------------------------------- */
/* Avatar                                                                  */
/* ---------------------------------------------------------------------- */

interface AvatarDemoProps {
  name: string
  size: AvatarSize
  shape: 'circle' | 'square'
  status: AvatarStatus | 'none'
  image: 'none' | 'photo' | 'broken'
  stack: boolean
  max: number
}

/* A generated portrait placeholder — no third-party photos. */
const portrait =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2E4FA3"/><stop offset="1" stop-color="#C9973B"/></linearGradient></defs><rect width="64" height="64" fill="url(#g)"/><circle cx="32" cy="25" r="11" fill="#F2EDE2" fill-opacity=".9"/><path d="M12 64c2-14 10-21 20-21s18 7 20 21z" fill="#F2EDE2" fill-opacity=".9"/></svg>`,
  )

const team = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Katherine Johnson', 'Edsger Dijkstra', 'Barbara Liskov', 'Linus Torvalds', 'Margaret Hamilton']

export const avatarDefinition = defineComponent<AvatarDemoProps>({
  id: 'avatar',
  name: 'Avatar',
  description: 'Image avatar with an initials fallback (also for broken URLs), presence status and an overlapping stack with “+N”.',
  category: 'badges',
  tags: ['user', 'profile', 'initials', 'presence', 'stack'],
  addedAt: '2026-11-15T09:05:00Z',
  files: [{ name: 'Avatar.tsx', source: avatarSource }],
  reference: { label: 'MDN — role="img"', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles/img_role' },
  defaultProps: { name: 'Ada Lovelace', size: 'lg', shape: 'circle', status: 'online', image: 'none', stack: false, max: 4 },
  controls: {
    name: { type: 'text', label: 'Name' },
    size: { type: 'segmented', label: 'Size', options: options('xs', 'sm', 'md', 'lg', 'xl') },
    shape: { type: 'segmented', label: 'Shape', options: options('circle', 'square') },
    status: { type: 'select', label: 'Status', options: options('none', 'online', 'away', 'busy', 'offline') },
    image: { type: 'segmented', label: 'Image', options: options('none', 'photo', 'broken'), description: '“Broken” falls back to initials' },
    stack: { type: 'boolean', label: 'Stack' },
    max: { type: 'number', label: 'Stack max', min: 2, max: 8 },
  },
  variants: [
    { name: 'Initials', props: { image: 'none', status: 'none' } },
    { name: 'Photo + presence', props: { image: 'photo', status: 'online' } },
    { name: 'Broken image', props: { image: 'broken', status: 'away' } },
    { name: 'Workspace (square)', props: { name: 'Thoth Labs', shape: 'square', status: 'none' } },
    { name: 'Team stack', props: { stack: true, size: 'sm', max: 4 } },
  ],
  states: [
    { name: 'Online', props: { status: 'online' } },
    { name: 'Away', props: { status: 'away' } },
    { name: 'Busy', props: { status: 'busy' } },
    { name: 'Offline', props: { status: 'offline' } },
  ],
  Preview: ({ name, size, shape, status, image, stack, max }) => {
    const [more, setMore] = useSyncedState(false)
    if (stack) {
      return (
        <AvatarStack
          people={team.map((n, i) => ({ name: n, src: image === 'photo' && i % 3 === 0 ? portrait : undefined }))}
          max={more ? team.length : max}
          size={size}
          onMore={() => setMore(true)}
          label={more ? 'Everyone on the project' : `${team.length} collaborators`}
        />
      )
    }
    const src = image === 'photo' ? portrait : image === 'broken' ? '/does-not-exist.png' : undefined
    return <Avatar name={name || 'Unknown'} src={src} size={size} shape={shape} status={status === 'none' ? undefined : status} />
  },
  usage: (p) =>
    p.stack
      ? `import { AvatarStack } from './Avatar'\n\n` + jsx('AvatarStack', { people: { __raw: 'members' }, max: p.max, size: p.size, onMore: { __raw: 'openMembers' } }, { defaults: { max: 4, size: 'sm' } })
      : `import { Avatar } from './Avatar'\n\n` +
        jsx(
          'Avatar',
          { name: p.name, src: p.image === 'none' ? undefined : { __raw: 'user.photoUrl' }, size: p.size, shape: p.shape, status: p.status === 'none' ? undefined : p.status },
          { defaults: { size: 'md', shape: 'circle' } },
        ),
  a11y: [
    'role="img" named after the person; the status is part of the name (“Ada Lovelace (online)”).',
    'The image itself is decorative (alt="") so the name is not announced twice.',
    'In a stack, “+N” is a real button when it opens the full list.',
  ],
})

/* ---------------------------------------------------------------------- */
/* Alert                                                                   */
/* ---------------------------------------------------------------------- */

interface AlertDemoProps {
  tone: AlertTone
  appearance: AlertAppearance
  title: string
  description: string
  actions: boolean
  dismissible: boolean
  compact: boolean
}

export const alertDefinition = defineComponent<AlertDemoProps>({
  id: 'alert',
  name: 'Alert',
  description: 'Inline message for part of a page — five tones, soft/outline/accent appearances, actions, dismiss and a compact one-line form.',
  category: 'alerts',
  tags: ['callout', 'banner', 'notice', 'message', 'inline'],
  addedAt: '2026-11-15T09:10:00Z',
  files: [{ name: 'Alert.tsx', source: alertSource }],
  reference: { label: 'WAI-ARIA APG — Alert pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/alert/' },
  defaultProps: {
    tone: 'warning',
    appearance: 'soft',
    title: 'Your plan renews in 3 days',
    description: 'The card ending in 4242 expires this month. Update it to avoid an interruption.',
    actions: true,
    dismissible: true,
    compact: false,
  },
  controls: {
    tone: { type: 'color', label: 'Tone', options: toneOptions('info', 'success', 'warning', 'error', 'neutral') },
    appearance: { type: 'segmented', label: 'Appearance', options: options('soft', 'outline', 'accent') },
    title: { type: 'text', label: 'Title' },
    description: { type: 'text', label: 'Description' },
    actions: { type: 'boolean', label: 'Actions' },
    dismissible: { type: 'boolean', label: 'Dismissible' },
    compact: { type: 'boolean', label: 'Compact', description: 'One line, e.g. above a table' },
  },
  variants: [
    { name: 'Billing warning', props: {} },
    {
      name: 'Sync failed (data still shown)',
      props: { tone: 'error', compact: true, title: 'Couldn’t refresh — showing data from 10:42.', description: '', dismissible: false },
    },
    { name: 'Success', props: { tone: 'success', appearance: 'accent', title: 'Domain verified', description: 'thoth.dev now points to this workspace.', actions: false } },
    { name: 'Info', props: { tone: 'info', appearance: 'outline', title: 'Scheduled maintenance', description: 'Exports pause on Sunday 02:00–03:00 UTC.', actions: false, dismissible: false } },
  ],
  states: [
    { name: 'Soft', props: { appearance: 'soft' } },
    { name: 'Outline', props: { appearance: 'outline' } },
    { name: 'Accent', props: { appearance: 'accent' } },
  ],
  layout: 'center',
  Preview: ({ tone, appearance, title, description, actions, dismissible, compact }) => {
    const [visible, setVisible] = useSyncedState(true)
    if (!visible) {
      return (
        <Button variant="secondary" size="sm" onClick={() => setVisible(true)}>
          Show alert again
        </Button>
      )
    }
    return (
      <div className="w-[min(560px,100%)]">
        <Alert
          tone={tone}
          appearance={appearance}
          title={title || undefined}
          compact={compact}
          onDismiss={dismissible ? () => setVisible(false) : undefined}
          actions={
            actions ? (
              compact ? (
                <Button size="sm" variant="secondary">
                  Retry
                </Button>
              ) : (
                <>
                  <Button size="sm">Update card</Button>
                  <Button size="sm" variant="ghost">
                    Remind me later
                  </Button>
                </>
              )
            ) : undefined
          }
        >
          {description || undefined}
        </Alert>
      </div>
    )
  },
  usage: (p) =>
    `import { Alert } from './Alert'\n\n` +
    jsx(
      'Alert',
      {
        tone: p.tone,
        appearance: p.appearance,
        title: p.title || undefined,
        compact: p.compact,
        onDismiss: p.dismissible ? { __raw: 'dismiss' } : undefined,
        actions: p.actions ? { __raw: '<Button size="sm">Update card</Button>' } : undefined,
      },
      { defaults: { tone: 'info', appearance: 'soft' }, children: p.description || undefined },
    ),
  a11y: [
    'Static alerts have no live role, so they are read in page order and not shouted on load.',
    'Pass `live` for alerts that appear after an action: errors and warnings use role="alert", others role="status".',
    'The dismiss button is labelled; the tone icon is decorative.',
  ],
})
