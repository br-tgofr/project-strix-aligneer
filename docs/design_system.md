# Design System — Bento Box + Aurora UI

## 1. Conceito Visual

A interface do ERP combina a leveza atmosférica da **Aurora UI** com a organização modular do **Bento Box**:

- **Fundo & Atmosfera:** Base clara (`#F5F7FB`) com brilhos difusos suaves (efeito aurora) nos cantos e bordas usando tons pastel de verde menta (`#B8F2E6`), azul celeste (`#BFD7FF`) e lilás (`#E2CFEA`).
- **Cards Bento Box:**
  - Cantos bem arredondados (`borderRadius`: `24px` a `28px`).
  - Superfície padrão em branco translúcido (`rgba(255, 255, 255, 0.78)`) com borda sutil (`rgba(255, 255, 255, 0.9)`) e sombra suave.
- **Cards de Destaque (Gradientes Vibrantes):**
  1. **Esmeralda → Verde Água** (`#059669` → `#14B8A6`): Valor Total em Estoque / Entradas.
  2. **Roxo Vibrante → Magenta** (`#7C3AED` → `#EC4899`): Alertas de Estoque Baixo / Produtos Críticos.
  3. **Azul Royal → Azul Ciano** (`#2563EB` → `#06B6D4`): Total de Itens / Movimentações do Mês.

---

## 2. Navegação e Controles

- **Menus e Filtros em Pílula (*Pill-shaped*):**
  - `borderRadius: 9999`.
  - **Item ativo:** fundo preto sólido (`#111827`) com texto branco (`#FFFFFF`).
  - **Item inativo:** fundo branco translúcido (`rgba(255, 255, 255, 0.72)`) com texto grafite (`#374151`).
- **Inputs de Formulário:**
  - Cantos arredondados (`16px`–`18px`), fundo branco translúcido, borda sutil e foco destacado em azul royal (`#2563EB`).

---

## 3. Anatomia do Dashboard Inicial

1. **Cabeçalho:**
   - Saudação personalizada ao usuário logado + subtítulo de contexto.
   - Barra de busca em formato pílula + botão de notificações com badge + seletor de idioma (`PT-BR` / `EN-US`).
   - Barra de navegação em pílulas (Visão Geral, Produtos, Movimentações, Fornecedores).
2. **Linha Superior (3 KPIs em Gradiente):**
   - Cada KPI exibe ícone, valor principal, variação percentual e mini gráfico (sparkline/barras).
3. **Área Inferior em Grid Bento Box:**
   - **Distribuição por Categoria:** Gráfico Donut colorido com legenda interativa/detalhada.
   - **Entradas vs. Saídas:** Gráfico de linha comparativo com seletor em pílula (`Semana` / `Mês` / `Ano`).
   - **Card Lateral de Ações Rápidas / Assistente de Estoque:** Destaque para registrar entrada, registrar saída, cadastrar produto e resumo de alertas críticos.
