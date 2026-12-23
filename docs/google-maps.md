# Google Maps Platform integration plan

Status — proposal. No credentials or paid services are needed for the current app. Ship each phase independently behind a default-off flag. Keep the Curitiba catalog, guest swipes, saved itineraries and external walking links usable throughout.

## 0. Provision a controlled pilot

- Use separate development and production projects with billing enabled. Enable only the API under test. Set quotas, usage alerts and budget notifications before live testing. Budget notifications do not stop spending.
- Keep GOOGLE_MAPS_API_KEY for existing server-side geocoding. Add GOOGLE_PLACES_API_KEY for Places API (New). Add GOOGLE_ROUTES_API_KEY for Routes API. Restrict each to its API and known outbound IPs using fixed egress where necessary. Use NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY only for Maps JavaScript API, restricted by allowed website origins and API. Configure NEXT_PUBLIC_GOOGLE_MAP_ID for advanced markers. Keep values out of Git, logs and error responses.
- Introduce GOOGLE_PLACES_ENABLED, GOOGLE_ROUTES_ENABLED and NEXT_PUBLIC_GOOGLE_MAP_ENABLED. Pass effective availability to the client. Disable a feature on missing configuration. Use shared rate limits per guest session/IP or authenticated user plus a global daily allowance. Fail back to local behavior if the limiter is unavailable.
- Publish privacy and terms pages before launch. Explain which location data goes to Google. Never forward account details, raw prompts or Google responses to the AI provider. Use local catalog facts for AI tips.

## 1. Enrich place details

1. Add nullable unique google_place_id to Establishment in prisma/schema.prisma. Manually verify matches for the seven current attractions using name, address and entrance location. Keep local IDs as the application contract. Leave ambiguous matches empty.
2. Add a server adapter and GET /api/places/[id]/details. Resolve only local Curitiba IDs through lib/catalog.ts. Request pt-BR and a fixed field mask. Start with photos and required attributions. Enable currentOpeningHours, rating and userRatingCount only after reviewing the higher billing tier. Treat missing hours as unknown.
3. In PlaceDeck and CityGuide, keep local images on the feed. Fetch live information only when someone opens details. Offer a Google photo there using a fresh photo resource name, a server-side media request bounded to the display size and visible author credits. Never accept arbitrary media URLs. Skip Next image optimization for this content and prevent browser, CDN and server caching. Preserve local images on failure.
4. Store only the Google place ID. Keep provider content separate from local facts and show required Google Maps branding, source links and author attribution. Handle expired references by refreshing details on the next explicit open.

Acceptance — swiping costs zero requests. Closing or changing a card cancels obsolete requests. Missing photos, invalid IDs, quota errors and slow responses never block selection.

## 2. Check walking time before saving

- Keep services/itinerary-generator.ts as the local ordering and fallback engine. It currently estimates walking at 5 km/h from straight-line distances. Separate candidate ordering from time filtering so estimates cannot discard selected stops before the provider check.
- Add authenticated POST /api/itineraries/preview. Share validation with app/api/itineraries/route.ts. Resolve the start using the existing geocoder and validate unique catalog IDs. On explicit review, call Compute Routes in WALK mode with the start as origin, final stop as destination and remaining stops as ordered intermediates. Treat a first stop at the origin as a visit with zero initial travel. Skip routing for a single visit at the origin.
- Request leg durations, distances and an encoded polyline. Sum travel, visits and breaks once. Show the required walking beta warning about potentially missing sidewalks and pedestrian paths in Portuguese. If over budget, show the excess and offer more time or manual removal. Never silently omit a choice.
- Keep live results transient with no-store responses. Save user-confirmed local stop IDs, order and local visit estimates only. Revalidate ownership, selection and duration on save. If live validation is required again, count that call separately. On timeout, incomplete legs or quota exhaustion, label the local estimate and ask for confirmation before saving.
- Later, evaluate Compute Route Matrix for flexible end points. Minimize walking time across selected stops from a fixed start using directed durations. Exclude unreachable legs. Compare against the local order before offering a change. Cap the pilot at seven stops and keep this separately switchable because billing scales with origin-destination pairs.

Acceptance — test duplicate IDs, foreign IDs, coincident start, one and seven stops, unreachable legs, exact time limit, meal breaks, provider outage and rejected unauthorized requests. Preview must never create an itinerary.

## 3. Add the mobile map

Load Maps JavaScript API via dynamic import only when the user opens the map in review or a saved itinerary. Render numbered markers and the route polyline on a Google map. Fit bounds above the bottom navigation and keep attribution visible. Recompute on explicit opening when no live route exists. Keep the accessible list in components/Stops.tsx and external directions available if the SDK fails. Request device location only after an explicit action and retain manual start entry.

Acceptance — test 320 px and 375 px layouts, keyboard navigation, denied location access, blocked scripts and slow networks. Switching between map and list should reuse the mounted map during the same view.

## Cost and release checks

For 100 sessions with three detail opens, one photo per detail, one route preview and one map load each, forecast 300 Place Details calls, 300 photo requests, 100 Compute Routes calls and 100 dynamic map loads. A second live check on every save adds up to 100 route calls. A separate seven-by-seven matrix per session would add 4,900 elements. Use the current SKU rates, field masks, monthly allowances and actual project usage before setting limits.

Use synthetic provider fixtures in CI. Run a restricted live smoke test per phase. Track request counts by SKU, latency, errors and fallback rate without recording coordinates or addresses. Roll back by disabling the affected flag and redeploying, including rebuilding public browser configuration. Leave nullable IDs intact.

## Official references

- [API key restrictions](https://developers.google.com/maps/api-security-best-practices) and [pricing](https://developers.google.com/maps/billing-and-pricing/pricing)
- [Place Details fields](https://developers.google.com/maps/documentation/places/web-service/place-details), [photo handling](https://developers.google.com/maps/documentation/places/web-service/place-photos) and [Places policies](https://developers.google.com/maps/documentation/places/web-service/policies)
- [Travel modes and warnings](https://developers.google.com/maps/documentation/routes/route-opt), [Routes policies](https://developers.google.com/maps/documentation/routes/policies) and [Routes billing](https://developers.google.com/maps/documentation/routes/usage-and-billing)
- [Maps JavaScript API loading](https://developers.google.com/maps/documentation/javascript/load-maps-js-api)
