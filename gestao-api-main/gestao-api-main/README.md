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

**Atalho:** na raiz do repositório, `./scripts/api.sh` faz todos os passos abaixo: cria e ajusta o `.env`, sobe os containers, gera a chave e popula o banco, mas só se ele estiver vazio. `./scripts/api.sh --reset` recria o banco do zero e `./scripts/api.sh --down` para os containers.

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
   ```

   `app:refresh` recria o banco, as roles e permissões, os estados e municípios, a empresa demo, os comerciantes de teste de Guanambi, os dados de teste da vitrine pública (comentários e uma loja desativada) e as credenciais do Passport. Não precisa de internet.

### Estados e municípios

Os dados vêm do IBGE e ficam versionados em `database/data/states.json` e `database/data/cities.json`. Os IDs são os códigos do IBGE (ex.: Bahia = `29`, Salvador = `2927408`). São carregados pelo `StatesSeeder` e pelo `CitiesSeeder`, nessa ordem, antes do `DemoSeeder`.

Para atualizar os arquivos com os dados atuais do IBGE (precisa de internet):

```bash
docker compose exec app php artisan app:sync-locations
```

As cidades também têm `latitude` e `longitude` da sede municipal, usadas por `GET /cities/nearest`. A API de localidades do IBGE não fornece coordenadas; elas vêm do dataset [kelvins/municipios-brasileiros](https://github.com/kelvins/municipios-brasileiros) (licença MIT, mesmos códigos IBGE), baixado pelo mesmo `app:sync-locations` e versionado no `cities.json`. Se o download falhar, o comando mantém as coordenadas que já estão no arquivo.

Para carregar as coordenadas num banco que já existe (produção, por exemplo), sem recriar nada:

```bash
php artisan db:seed --class=CitiesSeeder
```

### Comerciantes de teste (Guanambi)

O `GuanambiTestMerchantsSeeder` cria 25 comerciantes fictícios de setores variados em Guanambi (BA, código IBGE `2911709`), para testar a vitrine pública. Roda no `app:refresh`, ou sozinho num banco que já existe (rodar de novo não duplica):

```bash
docker compose exec app php artisan db:seed --class=GuanambiTestMerchantsSeeder
```

Tudo é marcado como teste: nomes começam com `[TESTE]`, e-mails `teste+guanambi-NN@vitrine.test`, celulares `77 9 0000-00NN` (inexistentes: o link do WhatsApp não chega a ninguém), Instagram só com prefixo `teste.vitrine.` e endereço na "Rua de Teste". Os usuários têm a senha `123123123`. O seeder recusa rodar com `APP_ENV=production`.

Para remover: `app:refresh` (recria o banco inteiro).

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

### Dois clones na mesma máquina

O Docker Compose dá ao projeto o nome da pasta (`gestao-api-main`), que é o mesmo em qualquer clone. Por isso, dois clones na mesma máquina usam os mesmos containers e o **mesmo banco**. Para rodar um segundo clone isolado, dê outro nome ao projeto e outras portas no terminal desse clone:

```bash
export COMPOSE_PROJECT_NAME=vitrine-teste APP_PORT=8001 FORWARD_DB_PORT=3308 FORWARD_MAILPIT_DASHBOARD_PORT=8026
./scripts/api.sh
```

Esse clone terá banco próprio, e a API dele responde em `http://<seu IP>:8001/api`. Ajuste o `API_URL_DEV` do app de acordo. Para apagar tudo dele depois, rode `docker compose down -v` nesta pasta, com as mesmas variáveis exportadas.

### Problemas conhecidos no ambiente local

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
| GET | `/cities/nearest?latitude=&longitude=` | público | Cidade com a sede municipal mais próxima (404 se nenhuma a até ~330 km) |
| GET | `/public/companies?city_id=<ibge>&page=` | público | Empresas ativas da cidade, 24 por página, só com `id`, `name`, `neighborhood`, `instagram` e `whatsapp` |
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

### Vitrine pública (rotas sem login)

`/cities/nearest` e `/public/companies` existem para a vitrine web pública. `/public/companies` é uma rota própria, e não `/companies` aberta, de propósito: `/companies` devolve o modelo inteiro (documento, e-mail, `user_id`) e aceita filtros arbitrários na query string (`where[]`, `like[]`, `search[]`). Os campos públicos ficam em `app/Http/Resources/PublicCompanyResource.php`; campo novo ali entra à mão.

**Throttle por IP e a vitrine web.** O limite `throttle:api` conta rotas sem login por IP. A vitrine web chama a API a partir do próprio servidor e repassa o IP do visitante em `X-Forwarded-For`, mas a API só usa esse header se confiar no servidor da vitrine:

```
TRUSTED_PROXIES=<IP do servidor da vitrine web>
```

Sem isso, todos os visitantes da web dividem o mesmo limite de 60/min. Nunca use `*`: qualquer um forjaria o próprio IP. Ver `config/trustedproxy.php`.

### Rotas sem uso efetivo

Estas rotas existem, mas nenhum papel tem a permissão necessária ou o código está quebrado.

- `/clients/*` e `/vendas/*`: retornam `403`, inclusive para o ADMIN.
- `*/create` e `*/{id}/edit`: gerados pelo `Route::resource` sem método no controller; retornam `500`.
- `GET /user`: usa o guard `sanctum`, mas os tokens são do Passport; sempre retorna `401`. Use `/auth/user`.
