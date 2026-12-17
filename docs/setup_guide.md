# Guia de Setup Local

## 1. Pré-requisitos

- **Python:** 3.11+
- **Node.js:** 20+ (com `npm` ou `yarn`)
- **Expo CLI** (via `npx expo`)

---

## 2. Configurando o Backend (`/backend`)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate  # No Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

### Variáveis de Ambiente

Copie o arquivo de exemplo caso ainda não exista `.env.local`:

```bash
cp .env.example .env.local
```

Ajuste `JWT_SECRET_KEY` e `DATABASE_URL` no `.env.local` conforme seu ambiente.

### Executar a API

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

- Documentação interativa (Swagger): `http://localhost:8000/docs`
- Healthcheck: `http://localhost:8000/api/v1/health`

---

## 3. Configurando o Frontend (`/frontend`)

```bash
cd frontend
npm install
```

### Executar no Navegador (Web) ou Mobile (Expo)

```bash
# Web
npx expo start --web

# Mobile (Expo Go / Simulador)
npx expo start
```

> **Credenciais de demonstração (ambiente local):**  
> Usuário padrão configurado para testes iniciais: `admin@erpestoque.local` / `Admin@123` (ou via endpoint `/api/v1/auth/login`).
