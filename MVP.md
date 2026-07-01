
- **Frontend**: Aplicação React (com Next.js para SSR e otimização SEO) ou Vue.js. Responsivo, mobile-first.
- **Backend**: Node.js (Express) ou Python (Django/Flask). Escolha: **Node.js + Express** para simplicidade e agilidade.
- **Banco de Dados**: PostgreSQL (relacional) para usuários, estabelecimentos, roteiros, transações. Redis para cache de geocodificação e rotas (opcional).
- **Hospedagem**: AWS (EC2, RDS) ou Vercel/Netlify (frontend) + Heroku/Railway (backend). Sugestão: utilizar contêineres Docker para facilidade.

### 3.2 Modelo de Dados (Entidades Principais)

- **User**: id, email, password_hash, full_name, credits_balance, created_at, last_login.
- **Establishment**: id, name, category, address, latitude, longitude, description, photos (JSON array), opening_hours (JSON), is_active, is_approved, region (bairro), average_price_range, cuisine_type.
- **Roteiro**: id, user_id, title, duration (hours), start_location (lat/lng), created_at, is_public (bool), items (JSON array – lista de places e ordem).
- **RoteiroItem**: id, roteiro_id, establishment_id (ou place_id), order, time_spent_estimate (min), transport_mode, estimated_cost (opcional).
- **CreditTransaction**: id, user_id, amount, transaction_type (purchase, usage, refund), created_at, stripe_payment_intent_id (se aplicável).
- **Subscription**: id, establishment_id, plan_type (basic, premium), start_date, end_date, status, stripe_subscription_id.

### 3.3 Integrações Externas

#### a) Google Maps Platform
- **Geocoding API**: converter endereços em coordenadas.
- **Distance Matrix API**: calcular distâncias e tempo de viagem entre pontos (considerando trânsito em tempo real).
- **Places API**: buscar atrações e restaurantes (usado como fallback ou para enriquecimento).
- **Maps JavaScript API**: exibir mapas interativos (frontend).
- **Atenção**: otimizar chamadas com cache para reduzir custos.

#### b) Estimativa de Tarifas (Uber/99)
- Utilizar as próprias APIs públicas de estimativa (Uber Price API, 99 API) ou construir um modelo heurístico baseado em distância e fator horário (para MVP).
- Sugestão: usar dados históricos médios por km e multiplicar por um fator de horário (ex: pico = 1.4, noturno = 1.2). Isso evita custos e simplifica.

#### c) Gateway de Pagamento
- Stripe ou Asaas (para Brasil) para compra de créditos e assinaturas recorrentes.
- Webhooks para processar eventos de pagamento.

#### d) Serviço de E-mail
- SendGrid ou Amazon SES para envio de confirmações, recuperação de senha e marketing (opcional).

#### e) Autenticação
- JWT para autenticação stateless. Opcional: OAuth2 com Google.

### 3.4 Lógica de Geração de Roteiro (Core)

1. **Coleta de entrada**: duração, interesses, ponto de partida.
2. **Filtragem de estabelecimentos** (ativos e aprovados) com base em categoria/região.
3. **Ordenação e agrupamento**:
   - Exemplo: se interesse = gastronomia → priorizar restaurantes e cafés.
   - Utilizar o algoritmo de *Traveling Salesman Problem* simplificado (vizinho mais próximo) para ordenar pontos de forma a minimizar distância total.
4. **Alocação de tempo**: cada atração recebe um tempo estimado (ex: parque = 1.5h, museu = 2h), e entre elas insere pausas para alimentação se o horário for adequado (ex: almoço/jantar).
5. **Cálculo de custo**: para cada trecho, estimar tarifa com base na distância e fator horário.
6. **Validação**: garantir que o roteiro caiba no tempo total (com folga).

### 3.5 Sistema de Créditos

- Tabela `User` com campo `credits_balance`.
- Ações que consomem créditos são verificadas antes de processar.
- Lógica de debitar créditos e registrar transação.
- Pacotes pré-definidos (configuráveis via painel admin).

### 3.6 Painel Administrativo

- Interface separada para administradores (autenticação com role).
- CRUD de estabelecimentos, usuários, pacotes de crédito.
- Aprovação manual de novos estabelecimentos (curadoria).

---

## 4. Fluxo do Usuário (Exemplo)

1. Acessa o web app, vê a tela inicial com CTA "Montar meu roteiro".
2. Preenche um formulário simples: duração, interesses, partida (digita endereço ou usa geolocalização).
3. Clica em "Gerar Roteiro Gratuito" → recebe um roteiro básico (sem mapa, sem custos) sem custo.
4. Visualiza o roteiro em lista, com atrações e horários sugeridos.
5. Se desejar exportar para Google Maps ou ver tarifas, é solicitado que compre créditos.
6. Faz o pagamento, recebe créditos, e agora pode realizar essas ações.
7. Após o passeio, pode avaliar o roteiro (opcional).

---

## 5. Tecnologias Recomendadas (Stack)

### Frontend
- **Next.js 14** (React) – com App Router para roteamento e SSR.
- **Tailwind CSS** para estilização rápida e responsiva.
- **React Hook Form** para formulários.
- **Leaflet** ou **Google Maps React** para exibição de mapas (usando Maps JavaScript API).

### Backend
- **Node.js + Express** (TypeScript opcional, mas recomendado).
- **Prisma ORM** para modelagem e interação com PostgreSQL.
- **JWT** para autenticação.
- **Bcrypt** para hash de senhas.
- **Axios** para chamadas às APIs externas.
- **Node-cache** ou **Redis** para cache de respostas da API (geocodificação, distâncias).

### Banco de Dados
- **PostgreSQL** (via Supabase ou AWS RDS).
- **Redis** para cache e filas (se necessário).

### Infraestrutura
- **Docker** para containerização.
- **GitHub Actions** para CI/CD.
- Hospedagem:
  - Frontend: **Vercel** (Next.js otimizado).
  - Backend: **Railway** ou **AWS Elastic Beanstalk**.
  - Banco: **Supabase** (PostgreSQL) ou **AWS RDS**.

### Monitoramento e Logs
- **Sentry** para erros (frontend e backend).
- **Logtail** ou **Datadog** para logs estruturados.

---

## 6. Considerações de Custos (APIs)

- **Google Maps Platform**: estimar volume de requisições no MVP.
  - Distance Matrix: ~$0.005 por elemento (origem-destino). Para roteiros com 5 atrações, ~25 elementos = $0.125 por roteiro.
  - Geocoding: ~$0.005 por requisição.
  - Places: ~$0.03 por detalhes.
  - **Estratégia de redução**: cache de distâncias entre pontos populares (regiões) e uso de dados estáticos para atrações fixas.

- **Pagamento**: taxa de transação (Stripe ~2.9% + R$0,30).

- **Hospedagem**: estimar ~$50/mês inicial.

---

## 7. Roteiro de Desenvolvimento (Sugestão para o Agente)

### Fase 1: Setup e Estrutura Base
- Configurar projeto Next.js com Tailwind.
- Configurar backend Node.js/Express com Prisma e PostgreSQL (local).
- Criar modelos de banco de dados iniciais.
- Implementar autenticação JWT (cadastro/login).

### Fase 2: Integrações com Google Maps
- Implementar geocodificação e Distance Matrix com cache.
- Criar serviço para buscar estabelecimentos (mockados inicialmente).

### Fase 3: Lógica de Roteiro
- Algoritmo de geração de roteiro (backtracking simplificado).
- Endpoint POST `/api/roteiro` que recebe parâmetros e retorna roteiro.
- Frontend: formulário e exibição do roteiro em lista.

### Fase 4: Créditos e Pagamentos
- Implementar compra de créditos via Stripe (checkout session).
- Endpoints para debitar créditos nas ações avançadas.
- Dashboard de usuário com saldo.

### Fase 5: Painel Administrativo
- Área restrita para curadores (aprovar estabelecimentos, ver usuários).
- CRUD de estabelecimentos.

### Fase 6: Parceiros (SaaS)
- Cadastro de estabelecimentos com plano de assinatura (Stripe subscriptions).
- Dashboard do parceiro com métricas básicas.

### Fase 7: Testes e Otimizações
- Testes unitários e de integração (Jest, Supertest).
- Performance e cache.
- Deploy em produção.

---

## 8. Critérios de Aceitação do MVP

- Usuário consegue criar roteiro gratuito em < 3 segundos.
- O roteiro considera distâncias e tempos realistas.
- A compra de créditos via Stripe funciona end-to-end.
- O roteiro exportado para Google Maps abre a lista de paradas corretamente.
- Parceiro consegue se cadastrar e ver seus dados no dashboard.
- Administrador aprova/rejeita estabelecimentos.

---

## 9. Próximos Passos (Pós-MVP)

- Aplicativo nativo (React Native).
- Recomendação baseada em IA mais avançada (aprendizado por feedback).
- Parceria com plataformas de mobilidade (links afiliados).
- Expansão para outras cidades.

---

## 10. Observações Finais

- **Curadoria Humana**: manter um banco de dados de estabelecimentos validados manualmente, com fotos e descrições de qualidade.
- **SEO**: apostar em conteúdo (páginas de bairros, atrações) para atrair tráfego orgânico.
- **Privacidade**: respeitar LGPD, com política de privacidade clara.
- **Segurança**: usar HTTPS, sanitizar entradas, proteger rotas de admin.

---

**Este documento serve como guia de desenvolvimento para o agente de IA. Qualquer dúvida ou ajuste, consultar o Product Owner.**