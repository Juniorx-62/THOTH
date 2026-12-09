/**
 * Version of the share images in public/og (scripts/og-pieces.mjs). Their file names never change, so a
 * browser or a social network that kept an old copy would keep showing it: the URLs carry `?v=` and this
 * value changes whenever the images are regenerated with a new look.
 */
export const OG_VERSION = '2026-12-08'
