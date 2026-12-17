# Regras de Negócio — ERP de Gestão de Estoque

## 1. Produtos e Categorias

- Todo produto possui um **SKU único** (case-insensitive, normalizado em maiúsculas).
- Produtos pertencem a uma **Categoria** e podem estar vinculados a um **Fornecedor** principal.
- Cada produto possui:
  - `current_quantity` (quantidade atual em estoque, >= 0).
  - `min_stock_level` (estoque mínimo para disparo de alerta crítico).
  - `unit_cost` e `sale_price` (valores monetários em `Decimal`, nunca negativos).
- Um produto com `current_quantity <= min_stock_level` é classificado como **Estoque Crítico / Alerta de Reposição**.

---

## 2. Movimentações de Estoque (`StockMovement`)

- Toda alteração de saldo de estoque deve ocorrer por meio de uma movimentação registrada:
  - `IN` (Entrada): compra de fornecedor, devolução de cliente, ajuste positivo. Soma à quantidade atual.
  - `OUT` (Saída): venda, consumo interno, perda/avaria, ajuste negativo. Subtrai da quantidade atual.
- **Regra de Saldo Negativo:** Nenhuma movimentação de saída (`OUT`) pode resultar em `current_quantity < 0`. Caso a quantidade solicitada seja maior que o saldo disponível, a API deve lançar `InsufficientStockException` (HTTP 422).
- **Rastreabilidade:** Toda movimentação registra `product_id`, `movement_type`, `quantity`, `reason`, `performed_by` (usuário autenticado) e `created_at` (UTC).

---

## 3. Segurança e Controle de Acesso (RBAC)

- **Roles iniciais:**
  - `admin`: acesso total (produtos, movimentações, usuários, relatórios).
  - `manager`: gestão de produtos, fornecedores e movimentações.
  - `operator`: consulta de estoque e registro de entradas/saídas.
- Todas as rotas de negócio exigem token JWT válido no header `Authorization: Bearer <token>`.
