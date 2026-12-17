# Design System — Bento Box + Aurora UI

## 1. Conceito Visual

A interface do ERP combina a leveza atmosférica da **Aurora UI** com a organização modular do **Bento Box**:

- **Fundo & Atmosfera (`AuroraBackground`):** Base clara (`#F5F7FB`) com 3 orbes de gradiente difuso pastel que flutuam suavemente em loop contínuo (`Animated.loop`):
  - Verde menta (`rgba(134, 239, 172, 0.35)`)
  - Azul celeste (`rgba(147, 197, 253, 0.38)`)
  - Lilás (`rgba(216, 180, 254, 0.35)`)
- **Cards Bento Box (`BentoCard`):**
  - Cantos bem arredondados (`borderRadius`: `24px` a `28px`).
  - Superfície padrão em branco translúcido (`rgba(255, 255, 255, 0.80)`) com borda sutil (`rgba(255, 255, 255, 0.92)`) e sombra suave.
- **Cards de Destaque (Gradientes Vibrantes):**
  1. **Esmeralda → Verde Água** (`#059669` → `#14B8A6`): Valor Total em Estoque / Entradas.
  2. **Roxo Vibrante → Magenta** (`#7C3AED` → `#EC4899`): Alertas de Estoque Baixo / Produtos Críticos.
  3. **Azul Royal → Azul Ciano** (`#2563EB` → `#06B6D4`): Total de Itens / Movimentações do Mês.

---

## 2. Navegação, Controles e Espaçamento

- **Menus e Filtros em Pílula (*Pill-shaped* — `PillTabs`):**
  - `borderRadius: 9999`.
  - **Item ativo:** fundo preto sólido (`#111827`) com texto branco (`#FFFFFF`).
  - **Item inativo:** fundo branco translúcido (`rgba(255, 255, 255, 0.72)`) com texto grafite (`#374151`).
- **Inputs de Formulário:**
  - Cantos arredondados (`14px`–`16px`), fundo claro, borda sutil (`#E2E8F0`).
- **Regra de Espaçamento:**
  - Cabeçalhos de seção que possuem botões ou filtros (ex: `+ Novo Produto` em Produtos, filtros e `+ Entrada / − Saída` em Movimentações) devem manter **`marginBottom >= 16px`** em relação ao grid ou lista abaixo para evitar visual comprimido.
  - Entre cards em um grid Bento Box, utilizar `gap: 14px` a `16px`.

---

## 3. Micro-interações e Animações

- **Compatibilidade Web + Mobile:**
  - Utilizar `useNativeDriver: Platform.OS !== 'web'` nas animações `Animated` para garantir execução fluida tanto na Web quanto em dispositivos nativos.
- **Hover e Clique nos Bento Cards:**
  - Todos os cards de conteúdo (`BentoCard` com `hoverable = true`) aplicam elevação (`translateY: -4`) e escala suave (`scale: 1.015`) ao passar o mouse na Web (`onHoverIn` / `onHoverOut`), além de entrada escalonada (`fade-in` + `slide-up` com `delayMs`).
  - Containers pai que agrupam múltiplos cards usam `hoverable={false}` para que o hover atue individualmente em cada item interno.
- **Contagem Animada nos KPIs (`KpiCard`):**
  - Os valores numéricos principais executam contagem progressiva (*ease-out* cúbico) ao carregar ou atualizar os dados da API.
- **Gráficos Limpos:**
  - Os gráficos (Donut por Categoria e Linhas Entradas vs. Saídas) mantêm renderização estática e nítida, com interatividade sob demanda (clique em fatias/legendas, troca de período e seleção de pontos no eixo X).

---

## 4. Boas Práticas de Código (Frontend)

- **Zero Textos Hardcoded:** Todo texto visível ao usuário deve vir de `useTranslation('<namespace>')` (`common`, `auth`, `dashboard`, `products`, `stock_movements`) com equivalência obrigatória em `pt-BR` e `en-US`.
- **Reutilização:** Centralizar estilos e animações de cards em `BentoCard`, seletores em `PillTabs` e chamadas HTTP em `apiClient` (sempre propagando `X-Correlation-ID` e `Authorization: Bearer`).
- **Segurança & Sessão:** Nunca expor credenciais no código-fonte. Variáveis locais ficam em `.env.local` (ignorado pelo Git) e a sessão JWT é validada em `/api/v1/auth/me` ao restaurar do `sessionStorage`.
