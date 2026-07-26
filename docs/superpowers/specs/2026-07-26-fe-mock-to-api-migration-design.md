# FE Mock Data → Real API Migration

**Date:** 2026-07-26  
**Status:** Approved

## Problem

The frontend loads 10 `<script>` tags of static mock data (`window.LUORO`) on every page load. 13 pages read from this mock layer via `src/data/index.js`. The real backend is complete and running at `localhost:4000/v1`. The goal is to remove all mock data and have every page fetch from the live API.

## What's Already Done

- `src/api/client.js` + `src/api/index.js` — full API client, all endpoints defined
- `src/context/AuthContext.jsx` — login/register/me fully wired
- `src/pages/Search/index.jsx` — uses `useProperties(filters)` custom hook calling the API

## Approach: React Query + Shared Hooks

Install `@tanstack/react-query`. All data fetching goes through thin hooks in `src/hooks/`. Pages import the hook they need — no business logic in hooks, just the query key + api call.

## Shared Hooks (`src/hooks/`)

| Hook | Query key | API call |
|------|-----------|----------|
| `useProperty(id)` | `['property', id]` | `api.getProperty(id)` |
| `useProperties(filters)` | `['properties', filters]` | `api.getProperties(filters)` |
| `useAgency(id)` | `['agency', id]` | `api.getAgency(id)` |
| `useAgencies(params)` | `['agencies', params]` | `api.getAgencies(params)` |
| `useAgent(id)` | `['agent', id]` | `api.getAgent(id)` |
| `useAgents(params)` | `['agents', params]` | `api.getAgents(params)` |
| `useDeveloper(id)` | `['developer', id]` | `api.getDeveloper(id)` |
| `useDevelopers(params)` | `['developers', params]` | `api.getDevelopers(params)` |
| `useComplex(id)` | `['complex', id]` | `api.getComplex(id)` |
| `useComplexes(params)` | `['complexes', params]` | `api.getComplexes(params)` |
| `useSaved()` | `['saved']` | `api.getSaved()` |
| `usePricing()` | `['pricing']` | `api.getPricing()` |

Each hook returns `{ data, isLoading, isError, error }` — the raw React Query result.

## Loading / Error Pattern

Two tiny shared components, used inline in every migrated page:

```jsx
// src/components/PageSpinner.jsx  — centered spinner
// src/components/PageError.jsx    — "Something went wrong" + message

// Usage in every page:
if (isLoading) return <PageSpinner />
if (isError)   return <PageError message={error.message} />
```

## Pages to Migrate (13)

| Page | Current mock call | Hook to use | BE response already includes |
|------|-------------------|-------------|-------------------------------|
| PropertyDetail | `db.propertyById(id)` | `useProperty(id)` | photos, agent, agency, priceHistory |
| AgencyDetail | `db.agencyById(id)`, `db.agents` | `useAgency(id)` | agents[], listings[] |
| AgentDetail | `db.agentById(id)`, `db.properties` | `useAgent(id)` + `useProperties({agentId})` | — |
| DeveloperDetail | `db.developerById(id)` | `useDeveloper(id)` | complexes[] |
| ComplexDetail | `db.complexById(id)` | `useComplex(id)` | unitTypes[], photos[] |
| Agencies | `db.agencies` | `useAgencies()` | paginated list |
| Developers | `db.developers` | `useDevelopers()` | paginated list |
| Account (saved tab) | `db.properties` filtered | `useSaved()` | property objects |
| AgencyDashboard | `db.agencies[0]`, `db.properties` | `useQuery` → `/v1/agency-dashboard/listings` | listings with stats |
| Home/FeaturedAgencies | `db.agencies.slice(0,6)` | `useAgencies({ limit: 6 })` | — |
| Home/NewlyListed | `db.properties` newest | `useProperties({ sort:'newest', limit:6 })` | — |
| Neighbourhood | `db.properties` | `useProperties({ city })` | — |
| Compare | `db.searchView()` | `useQueryClient().getQueryData(['properties', filters])` | reads Search cache |
| Search | custom hook (already API) | refactor to `useProperties()` RQ hook | already working |

## `main.jsx` Change

```jsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
const queryClient = new QueryClient()

<QueryClientProvider client={queryClient}>
  <App />
</QueryClientProvider>
```

## Cleanup (after all pages migrated)

1. Remove 10 `<script src="/data/...">` tags from `index.html`
2. Delete `data/` directory (13 files)
3. Delete `src/data/index.js`

## Success Criteria

- No references to `window.LUORO` or `src/data/index.js` in any React file
- All 13 pages render live data from `localhost:4000/v1`
- Loading state shown while fetching; error state shown on failure
- `data/` directory deleted, 0 script tags loading mock data in `index.html`
