# AppTour

Aplicativo de geração de roteiros turísticos inteligentes.

## Funcionalidades
- Geração de roteiros com Google Maps
- Sistema de créditos
- Autenticação JWT
- Painel administrativo

## Como Executar

1. Instale as dependências: npm install
2. Configure o .env
3. Execute as migrações: npx prisma migrate dev
4. Execute o seed: npx tsx prisma/seed.ts
5. Inicie: npm run dev

## Tecnologias
- Next.js 14 + TypeScript
- Prisma ORM v7 + PostgreSQL
- Tailwind CSS
- Google Maps Platform
- Redis

