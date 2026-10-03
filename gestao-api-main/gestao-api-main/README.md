# API Vitrine Virtual

API REST que atende o app Vitrine Virtual (pasta `gestao-app-main`): cadastro de empresas, vitrine de produtos e serviços, categorias, publicidades, alertas e configurações do app.

## Histórico do código

Este código é **legado**: foi herdado de um time anterior e adicionado inteiro ao repositório no commit inicial (`5504cd8`, 06/08/2026). O histórico anterior não foi preservado, e a pasta da API não teve alterações desde então.

O projeto partiu de um boilerplate ("Laravel Base"), por isso ainda existem recursos genéricos dele, como `clients` e `addresses`.

## Stack

- **PHP 8.1** e **Laravel 9**
- **MySQL 8**
- **Laravel Passport** (autenticação OAuth2 com tokens Bearer)
- **Spatie Laravel Permission** (papéis e permissões)
- **Laravel Auditing** (histórico de alterações)
- **Firebase** (via `kreait/firebase-php`): Storage para imagens e FCM para push

Organização do código: `routes/api.php` → `app/Http/Controllers/Api` → `app/Services` (regras de negócio) → `app/Validators` (validações).

## Rodando localmente (Docker)

Pré-requisitos: Docker com o plugin Compose. O `docker-compose.yml` sobe três serviços:

| Serviço | Imagem | Endereço no host |
|---|---|---|
| `app` | PHP 8.1 (`Dockerfile`) | http://localhost:8000 |
| `db` | `mysql:8.0` | `localhost:3307` (usuário `root`, senha `root`, banco `vitrine`) |
| `mailpit` | `axllent/mailpit` | http://localhost:8025 (e-mails enviados pela API) |

### Primeira execução

1. Crie o `.env` a partir do `.env.example` e ajuste estas variáveis:

   ```
   DB_HOST=db
   DB_PORT=3306
   DB_DATABASE=vitrine
   DB_USERNAME=root
   DB_PASSWORD=
   QUEUE_CONNECTION=sync
   MAIL_HOST=mailpit
   MAIL_PORT=1025
   ```

2. Suba os containers. Na primeira vez o `composer install` roda automaticamente e leva alguns minutos; acompanhe com `docker compose logs -f app`.

   ```bash
   docker compose up -d --build
   ```

3. Gere a chave e popule o banco:

   ```bash
   docker compose exec app php artisan key:generate
   docker compose exec app php artisan app:refresh
   docker compose exec app php artisan db:seed --class=UserSeeder
   docker compose exec app php artisan db:seed --class=CategoriesSeeder
   docker compose exec app php artisan db:seed --class=SettingsSeeder
   docker compose exec app php artisan db:seed --class=CitiesSeeder
   ```

   - `app:refresh` recria o banco, as roles e permissões, os estados, a empresa demo e as credenciais do Passport.
   - `CitiesSeeder` baixa os municípios da API do IBGE e precisa de internet.

### Usuários de teste

| Login | Senha | Papel |
|---|---|---|
| `admin@system.com` | `123123123` | SUPER_ADMIN |
| `company@system.com` | `123123123` | COMPANY |

### Dia a dia

```bash
docker compose up -d                       # sobe tudo
docker compose down                        # para (os dados do banco são mantidos)
docker compose down -v                     # para e apaga o banco
docker compose exec app php artisan <cmd>  # comandos do Laravel
docker compose logs -f app                 # logs da API
```

No emulador Android, o app acessa a API local em `http://10.0.2.2:8000/api`.

### Problemas conhecidos no ambiente local

- **`CitiesSeeder` falha com `Duplicate entry`.** O `DemoSeeder` cria um endereço de exemplo com estados falsos de UF aleatória, e quando a UF coincide com uma real o IBGE devolve cidades repetidas. Remova os estados falsos e rode o seeder de novo:

  ```bash
  docker compose exec app php artisan tinker --execute='$ids = DB::table("states")->where("id",">",53)->pluck("id"); DB::table("addresses")->whereIn("state_id",$ids)->delete(); DB::table("cities")->whereIn("state_id",$ids)->delete(); DB::table("states")->whereIn("id",$ids)->delete();'
  docker compose exec app php artisan db:seed --class=CitiesSeeder
  ```

- **O Amazonas não existe no banco.** O estado não está na lista do `DemoSeeder`.
- **Imagens vão para o Firebase Storage real.** Criar produto ou publicidade com imagem grava no bucket `appuneb.appspot.com`, mesmo localmente.
- **Push notifications não funcionam.** A API usa o endpoint legado do FCM, desligado pelo Google em 2024.

## Deploy

**Produção hoje:** o deploy é **manual**, numa instância **AWS Lightsail**, com o **banco MySQL na mesma instância**. Não existe pipeline automatizado.

**Arquivos legados de deploy serverless:** o repositório ainda contém a configuração de um deploy antigo em AWS Lambda, feito pelo time anterior:

- `serverless.yml`
- `buildspec.yml`
- `infra/enviroment/variables.yml`
- as dependências `bref/*` (no `composer.json`) e `serverless-lift` (no `package.json`)

Esse ambiente foi desativado: o endpoint do API Gateway não existe mais. Esses arquivos **não** são usados no deploy atual.

O `Dockerfile` e o `docker-compose.yml` servem apenas para desenvolvimento local.

## Endpoints

Base URL local: `http://localhost:8000/api`. Rotas protegidas exigem os headers `Authorization: Bearer <access_token>` e `Accept: application/json`.

Referência completa (corpos de requisição, formato de resposta, filtros de listagem, permissões por papel e problemas conhecidos): [`docs/api-endpoints.md`](../../docs/api-endpoints.md).

Na coluna **Acesso**: `público` = sem token, `logado` = qualquer usuário autenticado; os demais valores são a permissão exigida e, entre parênteses, os papéis que a têm hoje.

### Autenticação

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| POST | `/auth/login` | público | Login por e-mail, telefone ou documento |
| GET | `/auth/user` | logado | Dados do usuário logado |
| GET | `/auth/logout` | logado | Revoga o token |
| POST | `/auth/recover_password` | público | Envia código de recuperação por e-mail |
| POST | `/auth/reset_password` | público | Redefine a senha com o código |
| POST | `/auth/change_password` | logado | Troca a senha informando a atual |

### Cadastro, localidades e configurações (públicos)

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| POST | `/empresa/cadastro` | público | Cadastra empresa e usuário `COMPANY` |
| POST | `/cliente/cadastro` | público | Cadastra cliente e usuário `CUSTOMER` |
| GET | `/states` | público | Lista estados |
| GET | `/cities` | público | Lista cidades (filtro: `where[]=state_id,<id>`) |
| GET | `/settings` | público | Configurações do app (chave/valor) |

### Produtos e serviços

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/products-services` | logado | Lista a vitrine |
| POST | `/products-services` | logado (só `COMPANY`, na prática) | Cria produto da empresa logada |
| GET | `/products-services/{id}` | `product-services:show` (ADMIN, COMPANY) | Detalhe com comentários |
| PUT/PATCH | `/products-services/{id}` | `product-services:edit` (COMPANY) | Atualiza |
| DELETE | `/products-services/{id}` | `product-services:delete` (ADMIN, COMPANY) | Remove |
| POST | `/products-services/{id}/comment` | logado | Comenta e avalia (nota de 0 a 5) |

### Administração

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/companies` · `/companies/all` | `companies:list` (ADMIN) | Lista empresas (`/all` inclui as desativadas) |
| POST | `/companies` | logado | Cria empresa |
| GET · PUT/PATCH · DELETE | `/companies/{id}` | `companies:show/edit/delete` (ADMIN) | Detalhe, atualização, desativação |
| PATCH | `/companies/{id}/restore` | `companies:delete` (ADMIN) | Reativa empresa |
| GET | `/categories` | logado | Lista categorias |
| POST · GET · PUT/PATCH · DELETE | `/categories[/{id}]` | `categories:*` (ADMIN) | CRUD de categorias |
| GET | `/publicities` | `publicities:list` (ADMIN, COMPANY) | Lista publicidades |
| POST · GET · PUT/PATCH · DELETE | `/publicities[/{id}]` | `publicities:*` (ADMIN) | CRUD de publicidades |
| GET · POST · PUT/PATCH · DELETE | `/alerts[/{id}]` | `alerts:*` (ADMIN) | CRUD de alertas |
| PUT | `/settings` | `settings:edit` (ADMIN) | Atualiza configurações |
| PUT | `/notifications` | `send-notification` (ADMIN) | Push para todos os aparelhos (**não funciona**) |

### Endereços e comentários

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/addresses` · `/addresses/all` | `addresses:list` (ADMIN, COMPANY) | ADMIN vê todos; os demais, só o próprio |
| POST | `/addresses` | `addresses:create` (CUSTOMER) | Cria endereço |
| GET | `/addresses/{id}` | `addresses:show` (ADMIN, COMPANY) | Detalhe |
| PUT/PATCH | `/addresses/{id}` | `addresses:edit` (COMPANY, CUSTOMER) | Atualiza |
| GET | `/addresses/{id}/audits` | `addresses:audits` (CUSTOMER) | Histórico de alterações |
| GET · POST · PUT/PATCH · DELETE | `/comments[/{id}]` | `comments:*` (COMPANY, CUSTOMER) | CRUD de comentários |

### Rotas sem uso efetivo

Estas rotas existem, mas nenhum papel tem a permissão necessária ou o código está quebrado. Detalhes em [`docs/api-endpoints.md`](../../docs/api-endpoints.md#rotas-sem-uso-efetivo).

- `/clients/*` e `/vendas/*`: retornam `403`, inclusive para o ADMIN.
- `*/create` e `*/{id}/edit`: gerados pelo `Route::resource` sem método no controller; retornam `500`.
- `GET /user`: usa o guard `sanctum`, mas os tokens são do Passport; sempre retorna `401`. Use `/auth/user`.
