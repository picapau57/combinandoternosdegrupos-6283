# Design — Sistema de Ternos de Grupos

Público: apostadores do jogo do bicho. Precisa ser vibrante, legível em celular e rápido de operar com o dedo.

## Cores

Fundo escuro "cassino noturno" com acentos neon (sem gradiente roxo em branco).

| Token | Valor | Uso |
|---|---|---|
| `--bg` | `#070A16` | fundo geral |
| `--bg-2` | `#0E1430` | painéis / cards |
| `--bg-3` | `#161E44` | células inativas, inputs |
| `--lime` | `#C6FF3D` | ação principal (gerar), grupos marcados |
| `--magenta` | `#FF2E88` | limpar / destaque secundário |
| `--cyan` | `#22E5FF` | conferidor, links, contadores |
| `--gold` | `#FFC53D` | terno premiado (3 acertos) |
| `--orange` | `#FF7A2F` | 2 acertos |
| `--text` | `#F4F7FF` | texto |
| `--muted` | `#8E9AC7` | texto secundário |

Fundo com malha radial (verde-limão + magenta a 8% de opacidade) + textura de ruído leve.

## Tipografia

- Display: **Anton** — títulos, números dos grupos, ternos (tabular, tracking largo).
- Corpo: **Poppins** — 400/500/600.
- Números sempre `tabular-nums`, dois dígitos (`01`, `07`).

## Layout

- Coluna única centralizada, máx. `1100px`, padding `16–24px`.
- Grade de grupos: `5 colunas` no desktop, `5` no mobile com células quadradas (aspect-square) — número grande + animal em minúsculo.
- Barra de ações fixa/sticky no topo do painel: Gerar 25 embaralhados · Embaralhar · Limpar tudo · PDF · TXT · Copiar.
- Conferidor: 5 caixas (1º ao 5º prêmio) em linha, teclado numérico no mobile (`inputMode="numeric"`).
- Lista de ternos: grid responsivo de chips (`repeat(auto-fill,minmax(150px,1fr))`), cada chip com 3 dezenas; dezena sorteada pintada de ciano, terno com 3 acertos em dourado com brilho.

## Componentes

- Botões: cantos `12px`, peso 600, sombra colorida sólida (sem blur exagerado), estado `:active` com `translateY(1px)`.
- Célula de grupo marcada: fundo limão, texto escuro, sombra limão.
- Chip de terno: fundo `--bg-3`, borda 1px translúcida; 3 acertos = borda dourada + `box-shadow` dourado.

## Movimento

Uma entrada orquestrada: painéis com fade-up escalonado (60ms) no load. Ternos aparecem com fade rápido (120ms). Nada piscando durante uso.

## UX

- Tudo client-side, estado salvo em `localStorage` (grupos marcados, ternos, resultado).
- Máximo de 60 ternos; se as combinações passarem de 60, sorteia 60 aleatórias (RNG semeada = estável até embaralhar).
- Exportação PDF/TXT apenas com os ternos, sem numeração, pronto para copiar/colar na banca.
