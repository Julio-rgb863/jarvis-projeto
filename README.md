<div align="center">

# JARVIS

**Just A Rather Very Intelligent System**

Um copiloto financeiro pessoal com IA: conversa naturalmente, analisa seus dados, simula investimentos e explica cada recomendação.

![Status](https://img.shields.io/badge/status-em%20desenvolvimento-f5a524?style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Expo](https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white)

</div>

---

## Sobre o projeto

O JARVIS é um assistente financeiro de uso **exclusivamente pessoal**, inspirado no assistente do Tony Stark. A ideia é reunir a vida financeira em um só lugar e ter uma IA que ajude a decidir, sempre mostrando **vantagens, desvantagens e riscos**.

Princípios do projeto:

- **Um único usuário.** Sem multiusuário, planos ou assinaturas.
- **Transparência.** Toda recomendação vem com justificativa. A IA nunca inventa informações.
- **Privacidade primeiro.** Dados financeiros ficam sob controle do dono.
- **Sem ações automáticas.** Nenhuma operação financeira é executada sem autorização explícita.

## Funcionalidades planejadas

| Área              | O que faz                                                                                               |
| ----------------- | ------------------------------------------------------------------------------------------------------- |
| **Dashboard**     | Patrimônio, saldo consolidado, fluxo de caixa, cartões, faturas e reserva de emergência                 |
| **Bancos**        | Integração com Nubank, Itaú e Mercado Pago via Open Finance                                             |
| **Simulador**     | Juros compostos, aportes mensais, Tesouro x CDB, ETF x FII, com cenários otimista, neutro e conservador |
| **IA financeira** | Responde perguntas como "posso comprar um notebook?" ou "qual investimento faz sentido?"                |
| **Insights**      | Análises automáticas de gastos, patrimônio e renda                                                      |
| **Metas**         | Casa, carro, viagem, reserva e aposentadoria, com aporte ideal e prazo estimado                         |
| **Alertas**       | Contas vencendo, gastos incomuns, fatura fechando e metas atingidas                                     |

## Stack

| Camada        | Tecnologias                                  |
| ------------- | -------------------------------------------- |
| **Mobile**    | React Native, Expo, Expo Router, React Query |
| **API**       | NestJS, Prisma, Zod, JWT                     |
| **Dados**     | PostgreSQL, Redis                            |
| **Infra**     | Docker, GitHub Actions                       |
| **Monorepo**  | pnpm, Turborepo                              |
| **Qualidade** | TypeScript, Biome, Husky                     |

## Arquitetura

```mermaid
flowchart LR
    A[App Mobile<br/>Expo] -->|HTTPS + JWT| B[API NestJS]
    B --> C[(PostgreSQL)]
    B --> D[(Redis)]
    B --> E[Agente de IA]
    B --> F[Open Finance]
    F --> G[Nubank · Itaú · Mercado Pago]
```

Os domínios (`finance`, `investments`, `banks`, `ai`, `analytics`, `notifications`) ficam como **módulos dentro da API**, seguindo Clean Architecture. Em `packages/` ficam apenas os códigos compartilhados entre app e API.

## Estrutura de pastas

```
jarvis-projeto/
├── apps/
│   ├── api/          # NestJS (em breve)
│   └── mobile/       # Expo (em breve)
├── packages/
│   ├── config/       # configurações compartilhadas
│   └── types/        # tipos e schemas compartilhados
├── docker-compose.yml
├── turbo.json
├── pnpm-workspace.yaml
└── biome.json
```

## Como rodar

### Pré-requisitos

- Node.js 22 (LTS)
- pnpm
- Docker Desktop
- Git

### Passo a passo

```bash
# 1. Clonar o repositório
git clone https://github.com/Julio-rgb863/jarvis-projeto.git
cd jarvis-projeto

# 2. Instalar as dependências
pnpm install

# 3. Criar o arquivo de variáveis de ambiente
copy .env.example .env      # Windows
# cp .env.example .env      # Linux/macOS

# 4. Subir PostgreSQL e Redis
docker compose up -d
```

### Variáveis de ambiente

```env
DATABASE_URL="postgresql://jarvis:jarvis_dev@localhost:5433/jarvis?schema=public"
REDIS_URL="redis://localhost:6379"
```

> O PostgreSQL usa a porta **5433** no host para evitar conflito com instalações locais na 5432.

### Scripts

| Comando          | Descrição                                 |
| ---------------- | ----------------------------------------- |
| `pnpm dev`       | Inicia os apps em modo de desenvolvimento |
| `pnpm build`     | Gera o build de todos os pacotes          |
| `pnpm lint`      | Roda o lint                               |
| `pnpm typecheck` | Verifica os tipos                         |
| `pnpm test`      | Executa os testes                         |

## Segurança

- Credenciais apenas em variáveis de ambiente (`.env` fora do Git)
- Bancos expostos somente em `127.0.0.1`
- Autenticação com JWT, com biometria (Face ID / digital) no app
- Criptografia de dados sensíveis e logs de auditoria
- Hook de pré-commit com Biome para barrar problemas antes do histórico

## Roadmap

- [x] Monorepo com pnpm, Turborepo, Biome e Husky
- [x] Docker com PostgreSQL e Redis
- [ ] API NestJS com Prisma
- [ ] Modelagem do banco (contas, transações, metas, investimentos)
- [ ] Autenticação e biometria
- [ ] App Expo com dashboard
- [ ] Simuladores de investimento
- [ ] Agente de IA financeiro
- [ ] Integração Open Finance
- [ ] Insights e alertas automáticos

## Aviso

O JARVIS é um projeto pessoal de estudo e organização financeira. As análises e simulações **não constituem recomendação de investimento**.

## Autor

**Júlio Rolim** · [@Julio-rgb863](https://github.com/Julio-rgb863)
