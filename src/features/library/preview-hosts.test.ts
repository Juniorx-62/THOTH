/// <reference types="node" />
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

/**
 * Cards and stages of the app that mount a live piece of the catalog. Tailwind's `group-hover:` answers to ANY
 * ancestor with the class `group`, so an unnamed `group` here lit up the pieces inside it as soon as the mouse
 * entered the card (the Holofote showed its four glows at once, and 18 other pieces reacted the same way).
 * These hosts use a named group (`group/card`), which the pieces' own `group-hover:` ignore. npm test.
 */
const HOSTS = [
  'src/features/library/ComponentCard.tsx',
  'src/features/kit/KitParts.tsx',
  'src/routes/animations/index.tsx',
  'src/routes/layouts/index.tsx',
  'src/features/dashboard/Showcase.tsx',
  'src/features/animations/AnimationPage.tsx',
  'src/features/layouts/LayoutFrame.tsx',
  'src/features/layouts/LayoutOnPage.tsx',
]

/** `group` as a class of its own (not `group/name`, `group-hover:`, `role="group"` or a word in a comment). */
const UNNAMED = { test: (line: string) => [...line.matchAll(/"([^"]*)"|'([^']*)'|`([^`]*)`/g)].some((m) => /(?:^|\s)group(?:\s|$)/.test(m[1] ?? m[2] ?? m[3])) }
const isComment = (line: string) => /^\s*(\/\/|\*|\/\*|\{\/\*)/.test(line)

for (const file of HOSTS) {
  test(`${file} has no unnamed group around the pieces`, () => {
    const lines = readFileSync(file, 'utf8').split(/\r?\n/)
    const offenders = lines.flatMap((line, n) => (!isComment(line) && UNNAMED.test(line.replace(/role="group"|aria-[a-z]+="[^"]*"/g, '')) ? [`${n + 1}: ${line.trim().slice(0, 120)}`] : []))
    assert.deepEqual(offenders, [])
  })
}
