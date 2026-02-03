# Backend - Vânia Flores

Este diretório contém todos os scripts SQL necessários para configurar o banco de dados do e-commerce.

## Arquivos

Execute os scripts na seguinte ordem:

1. **01-schema.sql** - Criação das tabelas e estrutura do banco
2. **02-functions.sql** - Funções e triggers do banco
3. **03-policies.sql** - Políticas de segurança (RLS)
4. **04-seed-data.sql** - Dados iniciais (produtos)

## Requisitos

- PostgreSQL 14+ ou Supabase
- Extensão `pgcrypto` habilitada (para `gen_random_uuid()`)

## Como usar com Supabase

1. Crie um projeto no [Supabase](https://supabase.com)
2. Vá em **SQL Editor**
3. Execute cada arquivo SQL na ordem indicada
4. Configure as variáveis de ambiente no seu frontend:
   - `SUPABASE_URL` - URL do seu projeto
   - `SUPABASE_ANON_KEY` - Chave pública (anon key)

## Configuração do Admin

No arquivo `02-functions.sql`, altere o email na função `assign_admin_on_signup()` para o email do administrador da sua loja:

```sql
IF NEW.email = 'seu-email@exemplo.com' THEN
```

## Autenticação

O sistema usa Supabase Auth. Configure no painel do Supabase:

1. **Authentication > Providers** - Habilite Email
2. **Authentication > Email Templates** - Personalize os emails
3. **Authentication > URL Configuration** - Configure as URLs de redirecionamento

## Estrutura das Tabelas

### profiles
Armazena informações adicionais dos usuários.

### user_roles
Define quem é admin ou usuário comum.

### products
Catálogo de produtos da loja.

### cart_items
Itens no carrinho de cada usuário.

### orders
Pedidos realizados.

### order_items
Itens de cada pedido.

## Segurança

Todas as tabelas usam Row Level Security (RLS):
- Usuários só veem seus próprios dados
- Apenas admins podem gerenciar produtos
- Produtos ativos são visíveis publicamente
