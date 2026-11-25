/**
 * Prompt de um modelo de site (um só botão "Copiar prompt" na página do modelo).
 * O texto traz o site inteiro e detalha a página aberta; veja site-prompt-build.ts.
 */
import { getLayout } from '~/catalog'
import type { SiteTemplate } from '~/catalog/sites'
import { buildSitePrompt } from './site-prompt-build'

/** Arquivo-fonte de cada site autoral (a fonte é lida só quando alguém copia o prompt). */
const SOURCE_FILE: Record<string, string> = {
  'cais-viagens': 'Cais',
  'basis-camisetas': 'Basis',
  'volta-fone': 'Volta',
  'saas-produto': 'Fluxo',
  'lancamento-lista-espera': 'Nimbo',
  'agencia-portfolio': 'Lume',
  'loja-virtual': 'CasaAurora',
  'blog-publicacao': 'Margem',
  'aplicativo-mobile': 'Pulso',
  'comunidade-evento': 'ConfSul',
  'institucional-carreiras': 'Alicerce',
  'curso-online': 'Trilha',
  'produto-desenvolvedores': 'Pipe',
  restaurante: 'CasaPao',
  'ong-causa': 'MareViva',
  'clinica-saude': 'Vila',
}
export const SITE_SOURCE_IDS = Object.keys(SOURCE_FILE)

const sources = import.meta.glob('../../catalog/sites/authored/*.tsx', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>

async function sourceOf(id: string): Promise<string> {
  const file = SOURCE_FILE[id]
  const load = file && sources[`../../catalog/sites/authored/${file}.tsx`]
  return load ? load() : ''
}

export async function sitePrompt(site: SiteTemplate, page?: string, pageIds?: string[]): Promise<string> {
  const authored = !!site.Component
  const code = authored ? await sourceOf(site.id) : ''
  return buildSitePrompt({ ...site, authored }, { page, pageIds, code, section: (id) => getLayout(id) })
}
