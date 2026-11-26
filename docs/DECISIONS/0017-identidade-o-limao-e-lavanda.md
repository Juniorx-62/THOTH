# 0017. Identidade do site: O · Limão e lavanda

Data: 2026-11-25. Status: aceita. Substitui a 0016.

## Contexto
Depois de ver a L aplicada, o usuário voltou ao quadro das identidades e escolheu a **O · Limão e lavanda** (limão, carvão e lavanda elétrica), derivada de uma das suas referências.

## Decisão
Uma identidade, nos tokens do site (`brand/tokens/source.ts`):
- **Cor:** limão `#FFF21A` na ação e no foco, com texto carvão `#171717` por cima (15:1). Lavanda elétrica para seleção, localização e o losango do símbolo (`#A668FF` no escuro, `#7036D6` no claro). Neutros: carvão `#171717` e osso `#F6F6F0` no escuro; papel `#F7F6F0` e carvão no claro. Como texto sobre fundo, o limão aparece como limão no escuro e como mostarda `#6B5F00` no claro (4,5:1 ou mais).
- **Estados afastados da marca:** aviso em laranja (`#FF9A3D` / `#9A4A00`), para não se confundir com o limão, e erro em vermelho-rosado (`#FF5C7C` / `#C0113F`), para não se confundir com a lavanda. Sucesso e informação mantidos.
- **Botão principal:** ganha um contorno interno fino (`ring-black/15`), porque o limão sobre fundo claro quase não tem silhueta.
- **Tipografia:** Geist; títulos de página e de seção em peso 800 e espaçamento -0.04em; Geist Mono nos rótulos.
- **Forma:** cantos de 6 a 24 px; bordas finas, com borda forte de 3:1 nos campos.
- **Sem enfeite:** sem textura, régua, marcas de corte nem gradientes. Movimento só nas frases do início (entrada palavra por palavra, termo que alterna, brilho que acompanha o cursor em lavanda), com a palavra de destaque da manchete em limão (mostarda no claro).
- **Símbolo:** crescente com losango lavanda; logos, ícones, favicon e imagem de compartilhamento regenerados.
- Contraste AA conferido nos dois temas por `npm run check:contrast` (parte do `verify`).

## Alternativas
As outras 19, em especial a L (escolhida e aplicada antes, nesta mesma sessão): registradas em `docs/identity/` e nos artefatos, fora do app.

## Riscos conhecidos
- Limão como cor de ação sobre fundo claro é o ponto mais frágil: depende do contorno do botão e do texto escuro; links e seleção usam a mostarda e a lavanda.
- Aviso (laranja) e limão ainda são vizinhos no círculo de cores; os estados vêm sempre com texto e ícone.
- Bordas fortes mais presentes em campos e botões (por causa do 3:1).
- Peças do catálogo com cor fixa própria (animações, seletor de cor, globo) não foram migradas.
- Não validada por pessoas; celular e telas além de início, Componentes, Guias e Configurações não conferidos.
