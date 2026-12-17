# Padrões de Código e Convenções

## 1. Convenções Gerais

- **Idioma do código:** Todo código-fonte (nomes de arquivos, classes, funções, variáveis, tabelas, rotas e comentários técnicos) deve ser escrito em **inglês**.
- **Documentação:** A pasta `/docs` pode ser mantida em português (pt-BR) para alinhamento com o time de produto/negócio.
- **Segredos e Credenciais:** Nunca versionar `.env`, `.env.local`, chaves privadas ou tokens. Toda configuração sensível deve ser lida via variáveis de ambiente e documentada em `.env.example`.

---

## 2. Padrões do Backend (Python)

- **Nomenclatura estrita `snake_case`:**
  - Arquivos e módulos: `snake_case.py` (ex: `product_service.py`, `correlation_id_middleware.py`).
  - Funções, métodos e variáveis: `snake_case` (ex: `calculate_stock_value`, `min_stock_level`).
  - Classes e Enums: `PascalCase` (ex: `ProductService`, `MovementType`).
  - Constantes de módulo: `UPPER_SNAKE_CASE` (ex: `DEFAULT_PAGE_SIZE`).
- **Tipagem Forte:**
  - Todas as funções e métodos devem possuir type hints completos nos parâmetros e no retorno (`from __future__ import annotations`).
  - Valores monetários e quantidades fracionadas devem usar `Decimal`, nunca `float`.
  - Datas devem usar `datetime` timezone-aware em UTC (`datetime.now(timezone.utc)`).
- **Tratamento de Erros:**
  - Nunca retornar HTTP 500 genérico para erros de negócio.
  - Lançar exceções específicas de `exception/domain_exceptions.py` (ex: `InsufficientStockException`, `EntityNotFoundException`).

---

## 3. Padrões do Frontend (React Native / TypeScript)

- **Tipagem:** `strict: true` no `tsconfig.json`. Evitar `any`; definir interfaces explícitas para props, payloads de API e modelos de estado.
- **Responsividade:** Toda tela deve funcionar tanto em **mobile** (iOS/Android) quanto em **web** (desktop/tablet) usando flexbox responsivo e breakpoints baseados em `useWindowDimensions`.
- **Internacionalização (i18n) Obrigatória:**
  - **Proibido texto hardcoded** visível ao usuário nos componentes.
  - Usar `useTranslation('<namespace>')` do `react-i18next`.
  - Arquivos de tradução separados por **funcionalidade** dentro de `src/i18n/locales/<idioma>/`:
    - `common.json` — textos globais, botões, navegação, erros genéricos.
    - `auth.json` — login, logout, mensagens de autenticação.
    - `dashboard.json` — KPIs, saudações, gráficos, ações rápidas.
    - `products.json` — catálogo, SKU, categorias, estoque mínimo.
    - `stock_movements.json` — entradas, saídas, ajustes, motivos.
  - Ao adicionar uma nova chave em `pt-BR`, adicionar obrigatoriamente a chave equivalente em `en-US`.
