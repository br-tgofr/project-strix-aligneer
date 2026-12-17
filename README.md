# Strix ERP — Gestão de Estoque de Produtos

ERP de Gestão de Estoque com arquitetura limpa e escalável em **monorepo separado**, combinando **Python (FastAPI)** no backend e **React Native (Expo + TypeScript)** multiplataforma (Web e Mobile) no frontend.

---

## Estrutura do Projeto

```text
.
├── backend/       # API REST em Python (FastAPI, Pydantic v2, Arquitetura Hexagonal)
├── frontend/      # App React Native (Expo + TypeScript, i18n modular, Aurora UI + Bento Box)
├── docs/          # Base de conhecimento (arquitetura, convenções, design system, regras)
├── dev.sh         # Script unificado para subir Backend e Frontend juntos
└── .gitignore     # Regras de segurança e arquivos ignorados
```

---

## Stack Tecnológica

- **Backend:** Python 3.11+, FastAPI, Pydantic v2, SQLAlchemy, Argon2 (`argon2-cffi`), JWT (`PyJWT`), middleware de `correlation_id` em todos os logs e respostas.
- **Frontend:** React Native (Expo SDK 52), TypeScript (`strict`), `i18next` / `react-i18next` (`pt-BR` e `en-US` separados por funcionalidade), `react-native-svg`, `expo-linear-gradient`.
- **Design System:** Bento Box com cantos arredondados (`24px`–`28px`), Aurora UI pastel e controles em pílula (*pill-shaped*).

---

## Pré-requisitos

- **Python** 3.11+
- **Node.js** 20+ e `npm`

---

## Instalação Inicial (primeira vez)

### 1. Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env.local  # Caso ainda não exista
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env.local  # Caso ainda não exista
```

---

## Execução Rápida (`dev.sh`)

Na raiz do projeto, execute:

```bash
# Sobe Backend (porta 8000) + Frontend Expo Web
./dev.sh

# Ou para abrir o Expo em modo Mobile (QR Code / Simulador)
./dev.sh --mobile
```

Pressione `Ctrl+C` para encerrar ambos os processos com segurança.

### Endpoints Úteis (Local)

- **Healthcheck:** `http://localhost:8000/api/v1/health`
- **Documentação Swagger:** `http://localhost:8000/api/v1/docs`

### Credenciais de Demonstração (Local)

- **E-mail:** `admin@erpestoque.local`
- **Senha:** `Admin@123`

*(Configuradas em `backend/.env.local` — nunca utilize credenciais de desenvolvimento em produção.)*

---

## Documentação (`/docs`)

- [Arquitetura do Sistema](docs/architecture.md)
- [Convenções e Padrões de Código](docs/conventions.md)
- [Design System (Aurora UI + Bento Box)](docs/design_system.md)
- [Regras de Negócio do ERP](docs/business_rules.md)
- [Guia de Setup Detalhado](docs/setup_guide.md)
