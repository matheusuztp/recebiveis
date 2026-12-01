# Recebíveis — lotes com processamento assíncrono

Um cedente (empresa) envia um CSV com as duplicatas que quer antecipar. A API guarda o lote e responde na hora; um **worker** consome a fila do **RabbitMQ**, valida linha por linha, calcula o **deságio** de cada recebível e grava tudo no **PostgreSQL**. O front em **Next.js** acompanha o status e mostra os erros apontados por linha e campo.

Projeto de portfólio feito com a stack de uma fintech de crédito estruturado: TypeScript, NestJS, Next.js/React, PostgreSQL, RabbitMQ, Jest, Docker e GitHub Actions.

## Arquitetura

```mermaid
flowchart LR
  web[Next.js<br/>apps/web] -->|REST + JWT| api[API NestJS<br/>apps/api]
  api -->|salva lote pending| db[(PostgreSQL)]
  api -->|batch.uploaded| mq[[RabbitMQ<br/>fila batches]]
  mq --> worker[Worker NestJS<br/>mesmo código, outro processo]
  worker -->|recebíveis + erros + totais<br/>numa transação| db
  web -.->|polling do status| api
```

1. `POST /assignors/:id/batches` recebe o CSV, grava o lote como `pending` e publica `batch.uploaded`. A resposta é `202 Accepted`.
2. O worker reivindica o lote (`pending → processing`), lê o CSV, valida, calcula o deságio e grava o resultado. O status final é `done` ou, se der erro inesperado, `failed` com o motivo.
3. A tela faz polling enquanto o lote está na fila ou processando.

## Como rodar

Requisitos: Docker. Para desenvolver: Node 22+.

```bash
docker compose up --build
```

- Front: http://localhost:3000. Crie uma conta na tela de login.
- API: http://localhost:3001
- Painel do RabbitMQ: http://localhost:15672 (guest / guest)

Na tela do cedente há um **CSV de exemplo** para baixar (`apps/web/public/exemplo-lote.csv`), com linhas válidas e inválidas.

### Modo desenvolvimento

```bash
docker compose up -d postgres rabbitmq        # só a infra
cp apps/api/.env.example apps/api/.env
npm install
npm run start:dev -w api                      # API em :3001 (aplica as migrations)
npm run start:worker:dev -w api               # worker
npm run dev -w web                            # front em :3000
```

### Qualidade

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

O CI (`.github/workflows/ci.yml`) roda esses mesmos passos e o build das imagens Docker a cada push e pull request.

## Formato do CSV

Separador `;`, primeira linha é o cabeçalho (maiúsculas e minúsculas tanto faz):

| coluna             | exemplo              | regra                                         |
| ------------------ | -------------------- | --------------------------------------------- |
| `numero_documento` | `NF-1001`            | obrigatório, único no arquivo e no cedente    |
| `cpf_cnpj_sacado`  | `11.222.333/0001-81` | CPF ou CNPJ com dígitos verificadores válidos |
| `valor`            | `12.500,00`          | maior que zero; aceita `1.234,56` e `1234.56` |
| `vencimento`       | `15/02/2027`         | data futura, até 365 dias; aceita ISO         |

## API

Todas as rotas exigem `Authorization: Bearer <token>`, exceto as de autenticação e `/health`.

| método | rota                     | descrição                                 |
| ------ | ------------------------ | ----------------------------------------- |
| POST   | `/auth/register`         | cria conta e devolve o token              |
| POST   | `/auth/login`            | devolve o token                           |
| GET    | `/auth/me`               | usuário do token                          |
| POST   | `/assignors`             | cadastra cedente (`name`, `cnpj`)         |
| GET    | `/assignors`             | lista os cedentes do usuário              |
| GET    | `/assignors/:id`         | detalhe do cedente                        |
| POST   | `/assignors/:id/batches` | envia CSV (multipart, campo `file`, 1 MB) |
| GET    | `/assignors/:id/batches` | lotes do cedente                          |
| GET    | `/batches/:id`           | lote + recebíveis aceitos + erros         |

## Decisões técnicas

**Processamento assíncrono num processo separado.** Validar e precificar um lote pode demorar, então a API só grava e enfileira. O worker é o mesmo código NestJS com outro ponto de entrada (`src/worker.ts`) e outra imagem em execução. Dá para escalar os dois de forma independente.

**Idempotência no consumo.** O RabbitMQ garante entrega _pelo menos uma vez_, então a mesma mensagem pode chegar duas vezes. O worker "reivindica" o lote com um `UPDATE ... WHERE status = 'pending'`: se nenhuma linha muda, outro consumidor já pegou o lote e a mensagem é descartada. O ack é manual e só acontece depois do processamento.

**Consistência.** Recebíveis, erros e totais do lote entram numa única transação. Uma duplicata que o cedente já enviou em outro lote vira erro de linha, e um `UNIQUE (assignor_id, document_number)` no banco segura o caso de corrida.

**Dinheiro em centavos inteiros.** Nada de `float` para valores: tudo trafega em centavos (`bigint` no Postgres). O deságio usa juros compostos, `valor presente = face / (1 + taxa)^(dias/30)`. O arredondamento acontece uma vez só, no valor presente, e o deságio é a diferença exata, então face = presente + deságio sempre fecha.

**Datas sem fuso.** O vencimento é só "dia" (`YYYY-MM-DD`). O "hoje" usado no cálculo é a data de Brasília: às 22h de 31/12, ainda é dia 31.

**Erros por linha, não por arquivo.** Uma linha inválida não derruba o lote. Cada problema aponta linha e campo, e as linhas válidas seguem.

**Validação na borda com Zod.** Corpos, parâmetros e variáveis de ambiente são validados com Zod pelo `StandardSchemaValidationPipe` do NestJS 12. Uma env faltando impede a aplicação de subir.

**Segurança.** O guard de JWT é global: toda rota é protegida, a não ser que seja marcada com `@Public()`. Senhas usam `scrypt` nativo do Node, com salt e comparação em tempo constante. Cada usuário só enxerga os próprios cedentes e lotes, e o recurso de outro usuário responde 404, não 403, para não revelar que existe.

**Regras de negócio como funções puras.** CSV, CPF/CNPJ, dinheiro, datas e deságio ficam em `apps/api/src/receivables/domain` e `src/shared`, sem framework, e são cobertos pelos testes Jest. Os services do Nest só orquestram banco e fila.

## Estrutura

```
apps/
  api/                 NestJS 12 (ESM) — API HTTP e worker
    src/auth/          cadastro, login, guard JWT global
    src/assignors/     cedentes
    src/batches/       upload, consulta, worker (consumer + processor)
    src/receivables/   entidade e regras de domínio (CSV, deságio)
    src/database/      TypeORM + migrations em SQL
    src/queue/         configuração do RabbitMQ
  web/                 Next.js 16 + React 19 + Tailwind
    src/app/           rotas (login, cedentes, lotes)
    src/hooks/         busca de dados e polling
    src/lib/           cliente da API, formatação, sessão
```

## Próximos passos (fora do MVP)

- **Transactional outbox:** hoje, se a fila cair entre o `INSERT` do lote e o `emit`, o lote fica `pending`. Com outbox, a mensagem é gravada na mesma transação e publicada depois.
- **Dead-letter queue** e reprocessamento de lotes `failed`.
- Token em **cookie httpOnly** em vez de `localStorage`.
- Testes e2e (API com Postgres e RabbitMQ reais via Testcontainers; front com Playwright).
- Paginação nas listagens e upload direto para storage (S3/GCS) em arquivos grandes.
