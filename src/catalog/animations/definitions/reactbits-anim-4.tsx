import { defineAnimation } from '../../define'
import { fromFile } from '../source'
import { lazySource } from './code-defaults'
import { FILL, featuresScene, filesScene, menuPageScene, saasScene, teamScene } from './pages'
import { ChromaGrid } from '../interactive/ChromaGrid'
import { MagicBento } from '../interactive/MagicBento'
import { GooeyNav } from '../interactive/GooeyNav'
import { FlowingMenu } from '../interactive/FlowingMenu'
import { Folder } from '../interactive/Folder'
import { folderPort } from '../vanilla/folder'
import { chromaGridPort } from '../vanilla/chroma-grid'
import { gooeyNavPort } from '../vanilla/gooey-nav'
import { magicBentoPort } from '../vanilla/magic-bento'
import { flowingMenuPort } from '../vanilla/flowing-menu'

/*
 * Interface effects inspired by the free React Bits "Components" section
 * (see docs/ORIGEM-DAS-PECAS.md). Rebuilt from scratch; none of its code
 * was read or used. They live in Animações because the effect is the point.
 */

const ADDED = '2026-11-22T20:00:00Z'

const chromaGridSource = lazySource(() => import('../interactive/ChromaGrid.tsx?raw'))

export const chromaGrid = defineAnimation({
  id: 'chroma-grid',
  name: 'Grade cromática',
  term: 'Chroma grid',
  description:
    'Uma grade de cartões sem cor, que floresce num círculo em volta do mouse. Cada cartão tem o seu tom. Ótimo para equipes, portfólios e galerias. Sem mouse ou com movimento reduzido, tudo aparece colorido.',
  category: 'hover',
  tags: ['grade', 'cor', 'foco', 'cartões', 'chroma grid', 'mouse'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'standard', radius: 160, count: 6 },
  settings: [],
  controls: {
    radius: { type: 'number', label: 'Raio da cor', min: 80, max: 300, step: 10, unit: 'px' },
    count: { type: 'number', label: 'Cartões', min: 2, max: 6, step: 1 },
  },
  ...fromFile({ source: chromaGridSource, Component: ChromaGrid, vanilla: chromaGridPort,
    Frame: teamScene,
    stage: () => ({ className: FILL, count: 3 }),
    props: (p) => ({ radius: Number(p.radius), count: Number(p.count) }) }),
  reference: { label: 'React Bits: Chroma Grid', url: 'https://reactbits.dev/components/chroma-grid' },
})

const magicBentoSource = lazySource(() => import('../interactive/MagicBento.tsx?raw'))

export const magicBento = defineAnimation({
  id: 'magic-bento',
  name: 'Bento mágico',
  term: 'Magic bento',
  description:
    'Blocos em grade onde a borda acende perto do mouse e um brilho suave clareia o bloco sob ele. Dá vida a painéis e páginas de recursos sem mexer no conteúdo. Os blocos continuam texto comum.',
  category: 'hover',
  tags: ['bento', 'blocos', 'borda', 'brilho', 'magic bento', 'mouse'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'standard', glow: 220, strength: 0.8 },
  settings: [],
  controls: {
    glow: { type: 'number', label: 'Raio do brilho', min: 80, max: 400, step: 10, unit: 'px' },
    strength: { type: 'number', label: 'Intensidade da borda', min: 0.2, max: 1, step: 0.05 },
  },
  ...fromFile({ source: magicBentoSource, Component: MagicBento, vanilla: magicBentoPort,
    Frame: featuresScene,
    stage: () => ({ className: FILL }),
    props: (p) => ({ glow: Number(p.glow), strength: Number(p.strength) }) }),
  reference: { label: 'React Bits: Magic Bento', url: 'https://reactbits.dev/components/magic-bento' },
})

const gooeyNavSource = lazySource(() => import('../interactive/GooeyNav.tsx?raw'))

export const gooeyNav = defineAnimation({
  id: 'gooey-nav',
  name: 'Navegação gosmenta',
  term: 'Gooey nav',
  description:
    'A marca do item ativo é uma gota que se estica e gruda ao deslizar para o item escolhido, desenhada por um filtro SVG só na gota. Os itens são botões de verdade, com aria-current no ativo.',
  category: 'menus',
  tags: ['navegação', 'gosma', 'gooey', 'menu', 'svg', 'abas'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  defaults: { duration: 0, delay: 0, easing: 'standard', goo: 12 },
  settings: [],
  controls: {
    goo: { type: 'number', label: 'Quanto gruda', min: 4, max: 24, step: 1 },
  },
  ...fromFile({ source: gooeyNavSource, Component: GooeyNav, vanilla: gooeyNavPort,
    Frame: saasScene,
    props: (p) => ({ goo: Number(p.goo) }) }),
  reference: { label: 'React Bits: Gooey Nav', url: 'https://reactbits.dev/components/gooey-nav' },
})

const flowingMenuSource = lazySource(() => import('../interactive/FlowingMenu.tsx?raw'))

export const flowingMenu = defineAnimation({
  id: 'flowing-menu',
  name: 'Menu fluido',
  term: 'Flowing menu',
  description:
    'Uma pilha de links grandes onde uma faixa colorida entra pela borda por onde o mouse chegou, com o nome repetido em letreiro, e sai pelo lado por onde ele saiu. O foco do teclado também aciona a faixa.',
  category: 'menus',
  tags: ['menu', 'letreiro', 'links', 'faixa', 'flowing menu', 'mouse'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'spring' },
  settings: [],
  ...fromFile({ source: flowingMenuSource, Component: FlowingMenu, vanilla: flowingMenuPort,
    Frame: menuPageScene,
    stage: () => ({ className: FILL }),
    props: () => ({}) }),
  reference: { label: 'React Bits: Flowing Menu', url: 'https://reactbits.dev/components/flowing-menu' },
})

const folderSource = lazySource(() => import('../interactive/Folder.tsx?raw'))

export const folder = defineAnimation({
  id: 'folder',
  name: 'Pasta',
  term: 'Folder',
  description:
    'Uma pasta de arquivo que inclina a frente e deixa as folhas subirem ao passar o mouse, receber o foco ou ser tocada, e fecha de novo. É um botão com aria-expanded. Boa para arquivos, contratos e coleções.',
  category: 'click',
  tags: ['pasta', 'arquivo', 'folhas', 'abrir', 'folder', 'css 3d'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  gestures: ['hover'],
  defaults: { duration: 0, delay: 0, easing: 'spring', sheets: 3, open: 55 },
  settings: [],
  controls: {
    sheets: { type: 'number', label: 'Folhas', min: 1, max: 3, step: 1 },
    open: { type: 'number', label: 'Abertura da frente', min: 20, max: 90, step: 5, unit: '°' },
  },
  ...fromFile({ source: folderSource, Component: Folder,
    Frame: filesScene,
    props: (p) => ({ sheets: Number(p.sheets), open: Number(p.open) }),
    vanilla: folderPort }),
  reference: { label: 'React Bits: Folder', url: 'https://reactbits.dev/components/folder' },
})

export const interfaceEffects = [chromaGrid, magicBento, gooeyNav, flowingMenu, folder]
