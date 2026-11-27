import { useState } from 'react'
import { photo } from './kit'

/*
 * Funil: painel de CRM com funil de oportunidades. Réplica do desenho e do
 * comportamento do template "AI CRM dashboard" (21st.dev, visto na imagem de
 * capa da página do template, que não tem demonstração pública): barra lateral
 * com "A seguir", tarefas, conversas, registros e listas; cabeçalho com abas de
 * visão, filtro e "Exibir"; quadro kanban com cinco colunas e cartões com valor,
 * empresa, data e responsável. Os cartões mudam de coluna por botão ou teclado,
 * e a soma de cada coluna se atualiza. Dados, texto e código são próprios.
 */
const COLS = ['Qualificação', 'Descoberta', 'Proposta', 'Negociação', 'Ganho'] as const
const DOT = ['#8b8b92', '#3b82c4', '#d9962b', '#d4513d', '#3f9c63']
const PESSOAS = { ana: 'Ana Souza', rui: 'Rui Valente', lia: 'Lia Prado' } as const
type Pessoa = keyof typeof PESSOAS
interface Negocio { id: number; nome: string; empresa: string; valor: number; data: string; dono: Pessoa; col: number }

const INICIAL: Negocio[] = [
  { id: 1, nome: 'Lumenfield: migração de dados', empresa: 'Lumenfield', valor: 38000, data: '30 jan 2027', dono: 'ana', col: 0 },
  { id: 2, nome: 'Pinegrove: licenças de distrito', empresa: 'Pinegrove Educação', valor: 34000, data: '15 jan 2027', dono: 'rui', col: 0 },
  { id: 3, nome: 'Halcyon: piloto da rede clínica', empresa: 'Halcyon Saúde', valor: 64000, data: '05 dez 2026', dono: 'lia', col: 1 },
  { id: 4, nome: 'Resilient: carga do SOC', empresa: 'Resilient Segurança', valor: 58000, data: '18 dez 2026', dono: 'ana', col: 1 },
  { id: 5, nome: 'Brightpath: revisão de frota', empresa: 'Brightpath Logística', valor: 96000, data: '11 nov 2026', dono: 'lia', col: 2 },
  { id: 6, nome: 'Orbitline: expansão por uso', empresa: 'Orbitline', valor: 72500, data: '03 nov 2026', dono: 'rui', col: 2 },
  { id: 7, nome: 'Cedarstone: contrato omnicanal', empresa: 'Cedarstone Varejo', valor: 215000, data: '30 out 2026', dono: 'ana', col: 3 },
  { id: 8, nome: 'Northbeam: renovação anual', empresa: 'Northbeam', valor: 89000, data: '15 set 2026', dono: 'rui', col: 4 },
  { id: 9, nome: 'Quarry Labs: equipe de 40', empresa: 'Quarry Labs', valor: 18900, data: '22 set 2026', dono: 'lia', col: 4 },
]
const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
const FOTO: Record<Pessoa, string> = { ana: 'pessoas/ana', rui: 'pessoas/rafael', lia: 'pessoas/larissa' }

export default function Funil() {
  const [itens, setItens] = useState(INICIAL)
  const [filtro, setFiltro] = useState<'todos' | Pessoa>('todos')
  const [aviso, setAviso] = useState('')
  const mover = (id: number, dir: number) =>
    setItens((l) =>
      l.map((n) => {
        if (n.id !== id) return n
        const col = Math.min(COLS.length - 1, Math.max(0, n.col + dir))
        if (col !== n.col) setAviso(`${n.empresa} foi para ${COLS[col]}.`)
        return { ...n, col }
      }),
    )
  const visiveis = itens.filter((n) => filtro === 'todos' || n.dono === filtro)
  return (
    <div className="@container flex min-h-[640px] w-full font-sans text-[13px]" style={{ background: '#fbfbfa', color: '#1f1f23' }}>
      <aside aria-label="Navegação" className="hidden w-56 shrink-0 flex-col gap-5 border-r p-3 @4xl:flex" style={{ borderColor: '#ebebe8', background: '#f5f5f3' }}>
        <div className="flex items-center gap-2 px-1"><span className="grid size-6 place-items-center rounded-md bg-[#1f1f23] text-xs font-semibold text-white">A</span><b className="font-medium">Alex Moraes</b></div>
        <nav className="flex flex-col gap-0.5">
          {['A seguir', 'Tarefas'].map((l) => <a key={l} href="#funil" className="rounded-md px-2 py-1.5 hover:bg-black/5">{l}</a>)}
        </nav>
        <div><p className="px-2 pb-1 text-[11px] text-[#8b8b92]">Conversas</p><a href="#funil" className="block rounded-md px-2 py-1.5 hover:bg-black/5">+ Nova conversa</a><a href="#funil" className="block truncate rounded-md px-2 py-1.5 hover:bg-black/5">Pipeline do 4º trimestre</a></div>
        <div><p className="px-2 pb-1 text-[11px] text-[#8b8b92]">Registros</p>{['Contas', 'Contatos'].map((l) => <a key={l} href="#funil" className="block rounded-md px-2 py-1.5 hover:bg-black/5">{l}</a>)}<a href="#funil" aria-current="page" className="block rounded-md bg-black/7 px-2 py-1.5 font-medium">Oportunidades</a></div>
        <div><p className="px-2 pb-1 text-[11px] text-[#8b8b92]">Listas</p><a href="#funil" className="block rounded-md px-2 py-1.5 hover:bg-black/5">+ Nova lista</a></div>
      </aside>

      <main id="funil" className="min-w-0 flex-1">
        <header className="flex flex-wrap items-center gap-2 border-b px-4 py-2.5" style={{ borderColor: '#ebebe8' }}>
          <h1 className="mr-2 text-sm font-medium">Oportunidades</h1>
          <div role="group" aria-label="Filtrar por responsável" className="flex flex-wrap gap-1">
            {(['todos', 'ana', 'rui', 'lia'] as const).map((p) => (
              <button key={p} type="button" aria-pressed={filtro === p} onClick={() => setFiltro(p)} className="rounded-md border px-2 py-1 outline-none focus-visible:ring-2" style={{ borderColor: filtro === p ? '#1f1f23' : '#e1e1de', background: filtro === p ? '#1f1f23' : '#fff', color: filtro === p ? '#fff' : 'inherit' }}>{p === 'todos' ? 'Todos' : PESSOAS[p].split(' ')[0]}</button>
            ))}
          </div>
          <span className="ml-auto text-[#8b8b92]">{visiveis.length} oportunidades · {brl(visiveis.reduce((s, n) => s + n.valor, 0))}</span>
        </header>
        <p role="status" className="sr-only">{aviso}</p>
        <div className="flex gap-3 overflow-x-auto p-4 [scrollbar-width:thin]">
          {COLS.map((nome, c) => {
            const da = visiveis.filter((n) => n.col === c)
            return (
              <section key={nome} aria-label={nome} className="w-64 shrink-0">
                <h2 className="mb-2 flex items-center gap-2 px-1 text-xs font-medium"><i className="size-2 rounded-full" style={{ background: DOT[c] }} />{nome}<span className="text-[#8b8b92]">{da.length}</span><span className="ml-auto font-normal text-[#8b8b92]">{brl(da.reduce((s, n) => s + n.valor, 0))}</span></h2>
                <ul className="flex flex-col gap-2">
                  {da.map((n) => (
                    <li key={n.id} className="rounded-lg border bg-white p-3 shadow-[0_1px_0_rgba(0,0,0,.03)]" style={{ borderColor: '#e6e6e3' }}>
                      <p className="leading-snug font-medium">{n.nome}</p>
                      <p className="mt-1 text-[#8b8b92]">{n.empresa}</p>
                      <p className="mt-2 font-medium tabular-nums">{brl(n.valor)}</p>
                      <div className="mt-2 flex items-center gap-2 text-[#8b8b92]">
                        <img src={photo(FOTO[n.dono])} alt="" width={20} height={20} className="size-5 rounded-full object-cover" />
                        <span>{PESSOAS[n.dono]}</span><span className="ml-auto">{n.data}</span>
                      </div>
                      <div className="mt-2 flex gap-1 border-t pt-2" style={{ borderColor: '#f0f0ee' }}>
                        <button type="button" disabled={n.col === 0} onClick={() => mover(n.id, -1)} aria-label={`Mover ${n.empresa} para a coluna anterior`} className="rounded px-2 py-0.5 outline-none hover:bg-black/5 focus-visible:ring-2 disabled:opacity-30">←</button>
                        <button type="button" disabled={n.col === COLS.length - 1} onClick={() => mover(n.id, 1)} aria-label={`Mover ${n.empresa} para a próxima coluna`} className="rounded px-2 py-0.5 outline-none hover:bg-black/5 focus-visible:ring-2 disabled:opacity-30">→</button>
                      </div>
                    </li>
                  ))}
                  {da.length === 0 && <li className="rounded-lg border border-dashed p-4 text-center text-[#8b8b92]" style={{ borderColor: '#dcdcd8' }}>Nenhuma oportunidade</li>}
                </ul>
              </section>
            )
          })}
        </div>
      </main>
    </div>
  )
}
