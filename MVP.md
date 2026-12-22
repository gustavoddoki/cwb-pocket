# Curitiba guide and itinerary planner

## Product scope

CWB Pocket focuses on visits within Curitiba. Visitors can browse a curated catalog by neighborhood and combine nearby parks, markets, cafés, museums, and landmarks into a walking itinerary based on their time and interests.

## Current implementation

| Area | Behavior |
| --- | --- |
| Guide | `/guide` displays active, approved Curitiba places. `GET /api/establishments` exposes the same catalog with category and neighborhood filters. |
| Planner | `/itineraries/new` collects the starting address, local start time, available hours, and categories. `POST /api/itineraries` saves the route and its ordered stops. |
| Optimizer | A nearest-neighbor heuristic picks stops that fit the time budget. It uses Haversine distance, an estimated walking pace of 5 km/h, and visit lengths by category. It reserves time for one meal break when the estimated itinerary crosses a meal-window boundary. |
| History | `GET /api/itineraries` lists the signed-in user's saved routes. Previous routes retain their stop records after the Curitiba catalog migration. |
| Optional guide notes | `POST /api/itineraries/[id]/guide` generates short, Brazilian Portuguese visitor tips using the local Codex CLI. |
| Account and credits | Registration, login, and the credit dashboard predate the Curitiba pivot. The planner and local Codex guide have no app credit charge. The existing credit endpoint records simulated purchases. |

The previous planner link at `/roteiro/novo` redirects to `/itineraries/new`. API clients should use `/api/itineraries` and the English `itinerary` and `itineraries` response keys.

## Next product milestones

- Add source URLs and last-verified dates to each place. Use published opening hours to keep closed venues out of an itinerary.
- Estimate street-level travel times for walking and Curitiba transit and show them alongside visit lengths.
- Let visitors compare itineraries by neighborhood, available time, and interests. Add a place curation workflow as the catalog grows.

## Provider boundary

The itinerary service owns the stop order and visit estimates. The guide provider receives a list of approved Curitiba stops and returns plain-text visitor tips. The endpoint authenticates the app user, checks itinerary ownership, and passes up to 12 ordered stop names, neighborhoods, and visit estimates. It never sends the user's account data, itinerary title, or starting address.

The first provider invokes `codex exec` in a temporary directory, reuses the CLI's local ChatGPT authentication, and runs with a read-only sandbox and shell and web search disabled. It writes the last message to the temporary directory and deletes it after reading it. The integration permits a single job at a time, limits the response, and stops runs that exceed 90 seconds. The provider is opt-in, restricted to the loopback development server, and unavailable in production builds.

A hosted version would need per-user authentication, account isolation, and usage handling before accepting customer subscriptions. Evaluate [Codex App Server](https://learn.chatgpt.com/docs/app-server) for deeper account integration and streaming.

## Catalog data

The seed contains seven Curitiba locations with approximate coordinates for planning. It adds missing entries and preserves existing ones. Entries from the old demo catalog with no Curitiba city tag remain available in previously saved routes.

- Jardim Botânico de Curitiba. [Curitiba Tourism](https://turismo.curitiba.pr.gov.br/noticias/natureza-cultura-e-gastronomia-fazem-de-curitiba-um-bom-destino-para-viagens-solo/84612)
- Parque Tanguá, Passeio Público, and Ópera de Arame. [Curitiba parks and woodlands, page 1](https://turismo.curitiba.pr.gov.br/conteudos/parques-e-bosques/3/1) · [Curitiba parks and woodlands, page 2](https://turismo.curitiba.pr.gov.br/conteudos/parques-e-bosques/3/2)
- Museu Oscar Niemeyer. [Museum visitor information](https://www.museuoscarniemeyer.org.br/visite)
- Mercado Municipal de Curitiba. [Curitiba Tourism market directory](https://turismo.curitiba.pr.gov.br/conteudos/mercado-municipal/152/)
- Café do Paço. [Curitiba Tourism café directory](https://turismo.curitiba.pr.gov.br/conteudos/bancos/cafes/27)
