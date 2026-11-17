# Documentação de Deploy e Atualização — API Vitrine Virtual (AWS Lightsail)

## 1. Visão Geral da Infraestrutura
- **Provedor:** AWS Lightsail (Ubuntu Linux)
- **IP Público / Estático:** `54.84.233.2`
- **Porta Pública da API:** `80` (HTTP padrão — mapeada no Docker para a porta `8000` interna do container `app`)
- **Diretório da Aplicação na VPS:** `~/gestao-api-main`
- **Containers Docker (`docker-compose.yml`):**
  - `app`: PHP 8.1 CLI (`php artisan serve --host=0.0.0.0 --port=8000`)
  - `db`: MySQL 8.0 (banco `vitrine`, persistido no volume `dbdata`)
  - `mailpit`: Servidor SMTP local para captura de e-mails de teste (porta `8025`)

---

## 2. Configuração de Rede (AWS Lightsail)
1. **IP Estático:** Na aba **Networking** do Lightsail, criar e vincular um *Static IP* à instância para garantir que o IP não mude caso a VPS seja reiniciada.
2. **Firewall (IPv4):** Na aba **Networking** da instância, manter abertas as portas:
   - **SSH (TCP 22):** Para acesso administrativo via terminal.
   - **HTTP (TCP 80):** Para comunicação pública do aplicativo/clientes com a API.

---

## 3. Preparação do Pacote de Deploy (Ambiente Local - Windows)
Para evitar lentidão ou loops no envio via `scp` (causados pela pasta `vendor`), o projeto é compactado em um arquivo `.zip` sem a pasta `vendor` (que é instalada diretamente no container).

1. Garantir que o `.dockercompose.yml` exponha a porta `80` (`"${APP_PORT:-80}:8000"`) e possua `restart: unless-stopped` nos serviços.
2. Compactar o projeto via PowerShell (incluindo arquivos ocultos como `.env`):
   ```powershell
   Get-ChildItem -Path "C:\caminho\do\projeto" -Force | Compress-Archive -DestinationPath "C:\caminho\gestao-api-deploy.zip" -Force
   ```

---

## 4. Processo de Deploy / Atualização na VPS

### Passo 4.1 — Enviar o pacote `.zip` para a VPS
No PowerShell (máquina local):
```powershell
scp -i "C:\caminho\para\sua-chave.pem" "C:\caminho\gestao-api-deploy.zip" ubuntu@54.84.233.2:~
```

### Passo 4.2 — Acessar a VPS via SSH
```powershell
ssh -i "C:\caminho\para\sua-chave.pem" ubuntu@54.84.233.2
```

### Passo 4.3 — Parar versão anterior e extrair a nova versão
Dentro da VPS:
```bash
# 1. Parar e remover containers anteriores (liberando a porta 80)
sudo docker rm -f $(sudo docker ps -aq)

# 2. Remover pasta antiga e descompactar a nova versão
cd ~
sudo rm -rf ~/gestao-api-main
sudo apt update && sudo apt install unzip -y
unzip ~/gestao-api-deploy.zip -d ~/gestao-api-main
```

### Passo 4.4 — Configurar variáveis de ambiente (`.env`) e permissões
```bash
cd ~/gestao-api-main

# Garante que o .env existe e aponta para o container MySQL (db)
cp -n .env.example .env
sed -i 's/DB_HOST=127.0.0.1/DB_HOST=db/' .env
sed -i 's/DB_DATABASE=laravel/DB_DATABASE=vitrine/' .env
sed -i 's/DB_USERNAME=helder/DB_USERNAME=root/' .env
sed -i 's/DB_PASSWORD=/DB_PASSWORD=/' .env

# Ajusta dono e permissões de escrita do Laravel (storage e cache)
sudo chown -R 1000:1000 ~/gestao-api-main
sudo chmod -R 775 ~/gestao-api-main/storage ~/gestao-api-main/bootstrap/cache
```

### Passo 4.5 — Subir os containers Docker
```bash
sudo docker compose up -d --build
```
Para acompanhar a instalação automática do `composer install` até o servidor iniciar:
```bash
sudo docker compose logs -f app
```
*(Aguardar até aparecer `Starting Laravel development server: http://0.0.0.0:8000` e pressionar `Ctrl + C`).*

---

## 5. População do Banco de Dados (Migrations, Seeders e Passport)

Com o container `app` em execução, rodar os comandos abaixo para criar as tabelas, estados, cidades (com coordenadas IBGE), usuários iniciais e chaves OAuth2:

```bash
cd ~/gestao-api-main

# 1. Gera a APP_KEY da aplicação
sudo docker compose exec app php artisan key:generate

# 2. Executa migrate:fresh + RolesAndPermissionsSeeder + StatesSeeder + CitiesSeeder +
#    DemoSeeder (company@system.com + produtos) + GuanambiTestMerchantsSeeder +
#    PublicShowcaseTestSeeder + passport:install
sudo docker compose exec app php artisan app:refresh

# 3. Cria o usuário Super Admin (admin@system.com), Categorias e Configurações
sudo docker compose exec app php artisan db:seed --class=UserSeeder --force
sudo docker compose exec app php artisan db:seed --class=CategoriesSeeder --force
sudo docker compose exec app php artisan db:seed --class=SettingsSeeder --force
```

> **Nota para atualizações futuras sem apagar dados:** Caso queira apenas rodar novas migrations sem zerar o banco de dados existente, substitua o `php artisan app:refresh` por:
> ```bash
> sudo docker compose exec app php artisan migrate --force
> ```

---

## 6. Credenciais Padrão e Verificação

### Usuários criados pelos Seeders:
| Papel | E-mail | Senha |
| :--- | :--- | :--- |
| **SUPER_ADMIN** | `admin@system.com` | `123123123` |
| **COMPANY** | `company@system.com` | `123123123` |

### Comandos úteis de verificação e manutenção:
- **Testar retorno de estados pela API:**
  ```bash
  curl -i -H "Accept: application/json" "http://54.84.233.2/api/states?paginate=false"
  ```
- **Listar containers ativos:**
  ```bash
  sudo docker ps
  ```
- **Visualizar logs da API em tempo real:**
  ```bash
  cd ~/gestao-api-main && sudo docker compose logs -f app
  ```
- **Reiniciar os containers:**
  ```bash
  cd ~/gestao-api-main && sudo docker compose restart
  ```
