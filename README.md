# Voz Segura

Interface de um canal corporativo de denúncias anônimas, criada com Next.js, TypeScript e Tailwind CSS.

## Executar localmente

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`.

## Rotas

- `/` — página inicial pública
- `/denunciar` — registro, revisão e comprovante da denúncia
- `/acompanhar` — consulta de andamento por protocolo
- `/admin` — painel de gestão, administradores e auditoria

As denúncias e consultas públicas já utilizam a API e o PostgreSQL. O dashboard administrativo ainda contém dados demonstrativos até a implementação da autenticação e das rotas administrativas protegidas.

## API e requisições

Todas as operações de dados passam por Route Handlers do Next.js. Os componentes utilizam TanStack React Query para controlar estado de carregamento, sucesso e erro, sem acessar o Prisma diretamente.

- `POST /api/denuncias` — valida e registra uma denúncia, gerando protocolo e senha no servidor.
- `POST /api/acompanhar` — valida protocolo e senha e retorna apenas o histórico visível ao denunciante.

O Prisma e a `DATABASE_URL` são utilizados exclusivamente no servidor.

## Autenticação administrativa

- O login emite um JWT curto em cookie `HttpOnly`, `SameSite=Strict` e `Secure` em produção.
- Cada requisição protegida valida a assinatura do token e confirma no banco que a sessão continua ativa.
- Após cinco tentativas inválidas, a conta é bloqueada temporariamente por 15 minutos.
- Contas criadas ou redefinidas recebem uma senha temporária por e-mail e são obrigadas a alterá-la no primeiro acesso.
- Trocas e redefinições de senha revogam as demais sessões da conta.
- Criação de contas, login, falhas, logout, troca de senha, redefinições e notificações são registrados na auditoria.
- Somente `SUPER_ADMIN` e `ADMIN` podem criar ou redefinir administradores; apenas `SUPER_ADMIN` pode administrar outra conta `SUPER_ADMIN`.

Não existe cadastro público. O primeiro `SUPER_ADMIN` deve ser provisionado uma única vez por um operador autorizado. Configure temporariamente `BOOTSTRAP_ADMIN_NAME`, `BOOTSTRAP_ADMIN_EMAIL` e `BOOTSTRAP_ADMIN_PASSWORD`, aplique o schema e execute:

```bash
npm run db:bootstrap-admin
```

O comando recusa a operação caso já exista qualquer administrador, registra a criação na auditoria e nunca imprime a senha. Remova as variáveis `BOOTSTRAP_ADMIN_*` do ambiente após o uso. Depois disso, todas as demais contas devem ser criadas pelo painel.

Em bancos criados por uma versão anterior do projeto, o bootstrap adiciona de forma idempotente as colunas de autenticação que estiverem ausentes. Ele não remove nem sobrescreve dados existentes.

As notificações usam Resend quando `RESEND_API_KEY` está configurada, ou Brevo quando `BREVO_API_KEY` está disponível. O remetente é lido de `SMTP_FROM`.

Os e-mails de novas denúncias são gravados em uma fila persistente no PostgreSQL e possuem até cinco tentativas. Configure `CRON_SECRET` e agende uma chamada periódica para `POST /api/cron/notificacoes` com o cabeçalho `Authorization: Bearer <CRON_SECRET>`. O painel também tenta processar tarefas pendentes quando um administrador consulta as notificações.

## Anexos no Google Drive

Os anexos das denúncias são enviados pelo servidor para uma pasta privada do Google Drive. Configure uma conta dedicada, crie um cliente OAuth do tipo aplicativo para computador e cadastre `http://localhost:53682/oauth2callback` como URL de retorno. Depois, configure `GOOGLE_DRIVE_CLIENT_ID` e `GOOGLE_DRIVE_CLIENT_SECRET` e execute:

```bash
npm run google-drive:authorize
```

Salve o refresh token exibido em `GOOGLE_DRIVE_REFRESH_TOKEN` e informe o identificador da pasta privada em `GOOGLE_DRIVE_FOLDER_ID`. Os arquivos não recebem permissão pública; downloads administrativos passam pela API autenticada e são registrados na auditoria.

## Banco de dados

O projeto usa PostgreSQL com Prisma ORM. A conexão é lida da variável `DATABASE_URL` já configurada no arquivo `.env`.

```bash
npm run db:validate
npm run db:generate
npm run db:migrate
npm run db:studio
```

O schema principal está em `prisma/schema.prisma`. Também há um script PostgreSQL idempotente em `database/schema.sql` para criação manual das tabelas:

```bash
psql "$DATABASE_URL" -f database/schema.sql
```

Nenhum script de banco é executado automaticamente. Antes de aplicar em produção, revise permissões, backups e a política de retenção de dados.

## Formatação

```bash
npm run format
npm run format:check
```
