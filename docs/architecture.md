# Arquitetura do Sistema — ERP de Gestão de Estoque

## 1. Visão Geral

Este projeto é um **monorepo separado** composto por três diretórios principais na raiz:

- `/backend` — API REST em **Python (FastAPI + Pydantic v2 + SQLAlchemy)** seguindo princípios de **Arquitetura Hexagonal (Ports & Adapters)** e **Clean Architecture**.
- `/frontend` — Aplicação multiplataforma (Mobile iOS/Android + Web responsivo) em **React Native (Expo + TypeScript)** com sistema de **i18n modular** e **Design System Aurora UI + Bento Box**.
- `/docs` — Base de conhecimento viva do projeto (arquitetura, convenções, design system, setup e regras de negócio).

---

## 2. Arquitetura do Backend (`/backend`)

O backend adota separação estrita de responsabilidades em camadas, garantindo que o domínio de negócio permaneça isolado de detalhes de infraestrutura (framework web, banco de dados, bibliotecas de criptografia).

```text
backend/
├── adapters/
│   ├── http/             # Controllers/Routers FastAPI e injeção de dependências
│   └── persistence/      # Modelos ORM (SQLAlchemy), engine e repositórios concretos
├── config/               # Settings (env vars), logging estruturado e app factory
├── domain/
│   ├── entities/         # Entidades puras de negócio (Product, Category, StockMovement, Supplier, User)
│   ├── ports/            # Interfaces/Protocols (contratos de repositórios e serviços externos)
│   ├── schemas/          # DTOs Pydantic para validação de entrada/saída
│   └── services/         # Casos de uso e regras de negócio do ERP
├── exception/            # Exceções customizadas de domínio e handlers globais HTTP
├── middleware/           # Middlewares ASGI (correlation_id, logging de requisições)
├── security/             # Autenticação JWT, hash de senha (Argon2/Bcrypt) e RBAC
└── main.py               # Ponto de entrada da aplicação Uvicorn/FastAPI
```

### Fluxo de uma Requisição

1. **Middleware (`correlation_id_middleware`)**: Intercepta a requisição, lê `X-Correlation-ID` (ou gera um UUIDv4), armazena em `contextvars` para propagação automática nos logs e injeta o header na resposta.
2. **Security (`auth_dependencies`)**: Valida o token JWT (`Authorization: Bearer <token>`) e verifica permissões/roles do usuário.
3. **Adapter HTTP (`adapters/http/*_router.py`)**: Valida payload via Pydantic (`domain/schemas`) e delega ao serviço de domínio.
4. **Domain (`domain/services/*`)**: Executa regras de negócio usando entidades (`domain/entities`) e interfaces (`domain/ports`).
5. **Adapter Persistence (`adapters/persistence/*`)**: Implementa os repositórios definidos nas portas do domínio.
6. **Exception Handlers (`exception/error_handlers.py`)**: Captura exceções de domínio ou inesperadas e retorna JSON padronizado contendo `correlation_id`, `error_code`, `message`, `details` e `timestamp`.

---

## 3. Arquitetura do Frontend (`/frontend`)

O frontend utiliza **Expo + React Native + TypeScript** com suporte nativo a Web (`react-native-web`) e layout responsivo via `useWindowDimensions`.

```text
frontend/
├── src/
│   ├── components/       # Componentes visuais reutilizáveis (KPIs, gráficos SVG, ações rápidas)
│   ├── i18n/             # Configuração i18next e traduções modulares (pt-BR, en-US)
│   ├── screens/          # Telas da aplicação (LoginScreen, DashboardScreen, ...)
│   ├── services/         # Cliente HTTP (com X-Correlation-ID e JWT) e serviços de API
│   └── theme/            # Tokens Aurora/Bento Box, AuroraBackground, BentoCard, PillTabs
└── App.tsx               # Raiz da aplicação e roteamento inicial autenticado
```

---

## 4. Rastreabilidade e Observabilidade

- Toda requisição HTTP recebe um `correlation_id` único.
- Todos os logs emitidos durante o ciclo de vida da requisição incluem `[correlation_id=...]` automaticamente via `logging.Filter`.
- O cliente frontend envia `X-Correlation-ID` em chamadas para a API e recebe o mesmo ID nas respostas de sucesso ou erro, facilitando depuração ponta a ponta.
