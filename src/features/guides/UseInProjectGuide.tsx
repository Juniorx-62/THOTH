import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon, ComponentIcon, HtmlFile01Icon, PaintBoardIcon, SlidersHorizontalIcon, SourceCodeIcon, SparklesIcon } from '@hugeicons/core-free-icons'
import { SectionHeader } from '~/components/app/PageHeader'
import { CodeBlock } from '~/components/code/CodeBlock'
import { Accordion, CopyButton } from '~/components/ui'
import { KitDownloads, KitInstallSnippet } from '~/features/kit/KitParts'

const install = 'npm install @hugeicons/react @hugeicons/core-free-icons motion'
const startCommands = `npm install
npm run dev`
const theme = `@import "tailwindcss";
@import "./thoth-theme.css";

/* Opcional: as suas cores. Cole aqui, depois do tema, o CSS de
   Sistema de design → Exportar tokens. */`
const usage = `import { Button } from './components/button/Button'

export function Salvar() {
  return <Button onClick={() => console.log('salvo')}>Salvar alterações</Button>
}`

/** Step-by-step: taking a piece from THOTH into your own project. */
export function UseInProjectGuide() {
  return (
    <div className="flex flex-col gap-12">
      <section aria-labelledby="g-which">
        <SectionHeader id="g-which" title="Primeiro: que tipo de projeto é o seu?" />
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          <Choice
            icon={<HugeiconsIcon icon={HtmlFile01Icon} aria-hidden />}
            title="Site em HTML, WordPress, Laravel/Blade ou sem framework"
            text="Use o Orthos UI. Funciona em qualquer página: dois arquivos da biblioteca e o HTML do componente, sem instalar nada."
            to="/kit"
            cta="Abrir o Orthos UI"
          />
          <Choice
            icon={<HugeiconsIcon icon={ComponentIcon} aria-hidden />}
            title="Projeto em React (Next.js, Vite, TanStack…)"
            text="Use os Componentes. Cada um é um arquivo único em React e Tailwind CSS, pronto para copiar para o seu projeto."
            to="/components"
            cta="Abrir os Componentes"
          />
          <Choice
            icon={<HugeiconsIcon icon={SparklesIcon} aria-hidden />}
            title="Ainda não tenho projeto, ou monto com uma IA"
            text="Baixe o .zip de um componente: ele já é um projeto pronto para rodar. Ou use “Copiar para IA” na página da peça e cole na IA que você usa."
            hash="g-start"
            cta="Ver como começar"
          />
        </div>
      </section>

      <section aria-labelledby="g-start" id="g-start" className="scroll-mt-24">
        <SectionHeader id="g-start" title="Começar do zero ou com uma IA" />
        <ol className="flex flex-col gap-5">
          <Step n={1} title="Sem projeto: baixe o .zip e rode">
            <p className="text-sm text-fg-muted">
              Na página de um componente React, abra <em>Pegar o código</em> e use <em>Baixar .zip</em>. Ele traz um projeto completo, já com o componente, o tema e um exemplo. Instale o{' '}
              <a href="https://nodejs.org/pt" target="_blank" rel="noreferrer" className="text-primary-emphasis underline underline-offset-2">
                Node.js
              </a>{' '}
              uma vez, descompacte o arquivo e rode dois comandos na pasta dele. O endereço que aparecer no terminal abre o projeto no navegador.
            </p>
            <Snippet code={startCommands} file="terminal" language="text" />
          </Step>
          <Step n={2} title="Com uma IA (v0, Lovable, Bolt, Cursor, ChatGPT, Claude…): copie o prompt">
            <p className="text-sm text-fg-muted">
              Em qualquer peça, <em>Copiar para IA</em> leva um resumo (objetivo, estrutura, comportamento e dependências) pronto para colar; o prompt completo, com o código, fica no menu “…”. Peça à IA para adaptar textos e cores ao seu projeto e diga em que ferramenta ele roda (React, HTML, WordPress).
            </p>
          </Step>
          <Step n={3} title="Quer um site em HTML, sem instalar nada?">
            <p className="text-sm text-fg-muted">
              No Orthos UI, a aba <em>Arquivo único</em> de cada componente é uma página que funciona sozinha: salve como <code className="font-mono text-xs text-fg">.html</code> e abra no navegador.
            </p>
          </Step>
        </ol>
      </section>

      <section aria-labelledby="g-kit">
        <SectionHeader id="g-kit" title="Orthos UI em três passos" />
        <ol className="flex flex-col gap-5">
          <Step n={1} title="Baixe os dois arquivos da biblioteca e coloque-os na pasta do site">
            <KitDownloads />
          </Step>
          <Step n={2} title="Ligue os arquivos na sua página">
            <p className="text-sm text-fg-muted">
              O <code className="font-mono text-xs text-fg">&lt;link&gt;</code> vai dentro do <code className="font-mono text-xs text-fg">&lt;head&gt;</code>, o{' '}
              <code className="font-mono text-xs text-fg">&lt;script&gt;</code> no fim do <code className="font-mono text-xs text-fg">&lt;body&gt;</code>, e o{' '}
              <code className="font-mono text-xs text-fg">&lt;body&gt;</code> ganha <code className="font-mono text-xs text-fg">class="ac"</code>.
            </p>
            <KitInstallSnippet />
          </Step>
          <Step n={3} title="Abra o componente, copie a aba HTML e cole onde ele deve aparecer">
            <p className="text-sm text-fg-muted">
              Troque os textos e as imagens pelos seus. Se precisar de um só componente, sem a biblioteca, use a aba <em>Arquivo único</em>: é uma página que funciona sozinha.
            </p>
          </Step>
        </ol>
      </section>

      <section aria-labelledby="g-react">
        <SectionHeader id="g-react" title="Componente React em quatro passos" />
        <ol className="flex flex-col gap-5">
          <Step n={1} title="Pegue os arquivos no painel de código do componente">
            <p className="text-sm text-fg-muted">
              Na página do componente, deixe o painel de código em React. <em>Baixar .zip</em> traz um projeto pronto para rodar (<code className="font-mono text-xs text-fg">npm install</code> e{' '}
              <code className="font-mono text-xs text-fg">npm run dev</code>). <em>Copiar arquivos</em> copia todos os arquivos num texto só, cada um com o caminho dele no projeto.
            </p>
          </Step>
          <Step n={2} title="Instale as dependências que a página mostra">
            <p className="text-sm text-fg-muted">Em “Usar em outro projeto”, a lista Dependências traz o comando de instalação. Quase sempre são estes pacotes:</p>
            <Snippet code={install} file="terminal" language="text" />
          </Step>
          <Step n={3} title="Importe o tema do THOTH depois do Tailwind CSS 4">
            <p className="text-sm text-fg-muted">
              Os componentes usam classes como <code className="font-mono text-xs text-fg">bg-surface</code> e <code className="font-mono text-xs text-fg">text-fg</code>, que vêm do arquivo{' '}
              <code className="font-mono text-xs text-fg">thoth-theme.css</code>. Ele vem junto nos arquivos copiados e no .zip: importe-o no CSS de entrada, logo depois do Tailwind. Para usar as suas cores, mude-as em{' '}
              <Link to="/design-system" className="text-primary-emphasis underline underline-offset-2">
                Sistema de design
              </Link>
              , exporte os tokens e cole o CSS depois do tema.
            </p>
            <Snippet code={theme} file="src/index.css" language="css" />
          </Step>
          <Step n={4} title="Mantenha as pastas e use no seu código">
            <p className="text-sm text-fg-muted">
              Salve cada arquivo no caminho que ele mostra (por exemplo, <code className="font-mono text-xs text-fg">src/components/button/Button.tsx</code>): os arquivos se importam uns aos outros por caminhos relativos.
            </p>
            <Snippet code={usage} file="src/App.tsx" language="tsx" />
          </Step>
        </ol>
      </section>

      <section aria-labelledby="g-shortcuts">
        <SectionHeader id="g-shortcuts" title="Atalhos que ajudam" />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Tip icon={<HugeiconsIcon icon={SlidersHorizontalIcon} aria-hidden />} title="Área de testes" text="Ajuste as propriedades até ficar do seu jeito: o código muda junto e o link guarda a configuração." to="/playground" />
          <Tip icon={<HugeiconsIcon icon={SparklesIcon} aria-hidden />} title="Copiar para IA" text="Em qualquer página de componente, animação, tela ou Orthos UI, copia um resumo da peça (objetivo, estrutura, comportamento e dependências) para colar numa IA. O completo, com o código, fica no menu “…” e na aba Prompt para IA." to="/components" />
          <Tip icon={<HugeiconsIcon icon={SourceCodeIcon} aria-hidden />} title="Editor de código" text="A segunda aba da Área de testes: o mesmo componente, agora no código, para mexer à vontade antes de levar." to="/code" />
          <Tip icon={<HugeiconsIcon icon={PaintBoardIcon} aria-hidden />} title="Sistema de design" text="Mude cores e fontes, confira o contraste e exporte os tokens para o seu projeto." to="/design-system" />
        </div>
      </section>

      <section aria-labelledby="g-faq">
        <SectionHeader id="g-faq" title="Dúvidas comuns" />
        <Accordion
          items={[
            {
              id: 'colors',
              title: 'O componente apareceu sem cores no meu projeto. O que houve?',
              content: 'Falta o tema. Importe o thoth-theme.css no CSS de entrada, logo depois do Tailwind (passo 3 do React). Ele vem junto em Copiar arquivos e no .zip do painel de código.',
            },
            {
              id: 'icons',
              title: 'Os ícones não aparecem.',
              content: 'Instale os pacotes @hugeicons/react e @hugeicons/core-free-icons (passo 2). No Orthos UI os ícones já vêm desenhados dentro do próprio HTML.',
            },
            {
              id: 'mix',
              title: 'Posso usar o Orthos UI num projeto React?',
              content: 'Pode, mas prefira os Componentes React: eles seguem o jeito do React de lidar com estado. O Orthos UI brilha em sites sem framework.',
            },
            {
              id: 'many',
              title: 'Quero vários componentes do Orthos UI na mesma página.',
              content: 'Use os dois arquivos da biblioteca inteira (passo 1 do Orthos UI). Os recortes "CSS isolado" e "JS isolado" são para quem quer um único componente.',
            },
            {
              id: 'data',
              title: 'O que eu salvo no THOTH vai para algum servidor?',
              content: 'Não. Favoritos, histórico, inspirações e trechos salvos ficam neste navegador. Para levar a outro computador, use a cópia de segurança em Configurações.',
            },
          ]}
        />
      </section>
    </div>
  )
}

function Choice({ icon, title, text, to, hash, cta }: { icon: ReactNode; title: string; text: string; to?: string; hash?: string; cta: string }) {
  return (
    <Link
      to={to ?? '.'}
      hash={hash}
      className="group flex flex-col gap-3 rounded-xl border border-border bg-surface p-5 transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring"
    >
      <span className="grid size-9 place-items-center rounded-lg border border-border bg-background-subtle text-fg-muted [&_svg]:size-4">{icon}</span>
      <span className="text-base font-medium text-fg">{title}</span>
      <span className="text-sm text-fg-muted">{text}</span>
      <span className="mt-auto inline-flex items-center gap-1 text-sm text-primary-emphasis">
        {cta} <HugeiconsIcon icon={ArrowRight02Icon} className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </span>
    </Link>
  )
}

function Step({ n, title, children }: { n: number; title: string; children?: ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/15 font-mono text-xs font-semibold text-primary-emphasis">{n}</span>
      <div className="flex min-w-0 flex-1 flex-col gap-2.5 pt-0.5">
        <h3 className="text-sm font-medium text-fg">{title}</h3>
        {children}
      </div>
    </li>
  )
}

function Snippet({ code, file, language }: { code: string; file: string; language: 'css' | 'tsx' | 'text' }) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-background-subtle">
      <div className="flex items-center justify-between border-b border-border bg-surface/60 py-1 pr-1.5 pl-3">
        <span className="font-mono text-2xs text-fg-subtle">{file}</span>
        <CopyButton size="sm" value={code} label={`Copiar ${file}`} />
      </div>
      <CodeBlock code={code} language={language} lineNumbers={language !== 'text'} />
    </div>
  )
}

function Tip({ icon, title, text, to }: { icon: ReactNode; title: string; text: string; to: string }) {
  return (
    <Link
      to={to}
      className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring"
    >
      <span className="flex items-center gap-2 text-sm font-medium text-fg [&_svg]:size-4 [&_svg]:text-fg-subtle">
        {icon} {title}
      </span>
      <span className="text-sm text-fg-muted">{text}</span>
    </Link>
  )
}
