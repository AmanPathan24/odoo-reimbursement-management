---
wave: 1
depends_on: []
files_modified:
  - server/modules/fx/currencyService.js
  - server/modules/fx/routes.js
  - server/modules/fx/controller.js
  - server/app.js
autonomous: true
---

# 01-PLAN: Live Currency Engine Core Service

## Objective
Implement a resilient Node.js module capable of lazy-loading live FX rates from `exchangerate-api.com` and fetching ISO currency tuples from `restcountries` with a strict 60m TTL cache and 24h fallback.

## Context
**Requirements:** REQ-19, REQ-20
**Decisions Addressed:**
- **D-01 & D-02:** Lazy loaded FX fetching with a 60m process memory cache and a 24-hour fallback limit.
- **D-03:** Accurate extraction of currencies mapped from standard ISO country endpoints.

## Tasks

### 1. Build `currencyService.js` Fetcher & Cache Wrapper
```xml
<task>
  <action>
    Create a new directory `server/modules/fx/` and initialize `currencyService.js`.
    Implement an exported class `FXService`.
    Include an in-memory dictionary `this.cache = { timestamp: null, rate: null }`.
    Implement an async method `getRate(baseCurrency = 'EUR', targetCurrency = 'USD')`.
    Within `getRate`: 
     - Check if `this.cache.timestamp` is within 60 minutes (`3600000` ms). If so, return `this.cache.rate`.
     - Request `https://open.er-api.com/v6/latest/${baseCurrency}` using native `fetch`.
     - If fetch succeeds: update `this.cache` timestamp and rate, then return the derived target currency multiplier.
     - If fetch fails: Check if the cache is older than 24 hours (`86400000` ms). If older, throw an exact Error text: "FX API unreachable and cache expired". If younger than 24h, silently return the stale cached rate.
  </action>
  <read_first>
    - .planning/phases/07-live-currency-engine/07-CONTEXT.md
  </read_first>
  <acceptance_criteria>
    - `server/modules/fx/currencyService.js` contains `class FXService`
    - `server/modules/fx/currencyService.js` contains string `https://open.er-api.com/v6/latest/`
    - `server/modules/fx/currencyService.js` contains `throw new Error('FX API unreachable and cache expired')`
    - Time mathematical constraints check against 60m (`3600000`) and 24h bounds (`86400000`)
  </acceptance_criteria>
</task>
```

### 2. Build Base Currency Resolver (`restcountries`)
```xml
<task>
  <action>
    Inside `server/modules/fx/currencyService.js`, add a second async method `getBaseCurrencyFromCountry(countryName)`.
    Make a request to `https://restcountries.com/v3.1/name/${countryName}?fullText=true`.
    Parse the JSON payload to extract `[0].currencies` and return the first matched absolute ISO code (e.g. `USD`).
    If the API fails to find the country, throw an exact Error text: "Country currency mapping not found".
  </action>
  <read_first>
    - server/modules/fx/currencyService.js
  </read_first>
  <acceptance_criteria>
    - `server/modules/fx/currencyService.js` contains `getBaseCurrencyFromCountry`
    - `server/modules/fx/currencyService.js` contains URL `https://restcountries.com/v3.1/name/`
    - Code gracefully defaults to parsing `.currencies` dynamically.
  </acceptance_criteria>
</task>
```

### 3. Expose FX Routes & Wiring
```xml
<task>
  <action>
    Create `server/modules/fx/controller.js` and `server/modules/fx/routes.js`.
    In `controller.js`:
     - Bind `const fxService = new FXService()`.
     - Implement `getVariables(req, res)` that takes `?base=EUR&target=USD` and calls `fxService.getRate()`, responding with JSON `{ rate: float }`.
     - Implement `resolveCurrency(req, res)` taking `?country=France` and returning `{ currency: "EUR" }`.
    In `routes.js`: Expose both GET handlers on `/api/fx/rate` and `/api/fx/resolve`.
    In `server/app.js`: Import and bind `app.use('/api/fx', fxRoutes)`.
  </action>
  <read_first>
    - server/app.js
    - server/modules/fx/currencyService.js
  </read_first>
  <acceptance_criteria>
    - `server/modules/fx/routes.js` contains `router.get('/rate'` and `router.get('/resolve'`
    - `server/app.js` contains `app.use('/api/fx'`
    - API endpoint correctly instantiates `currencyService.js` instances.
  </acceptance_criteria>
</task>
```

## Verification
- Test that `GET /api/fx/resolve?country=France` returns `EUR`.
- Test that `GET /api/fx/rate?base=EUR&target=CAD` returns an accurate floating-point decimal.
- Unit integration is achievable without mocks.

## Must Haves
- The process memory cache MUST completely freeze network outbound requests inside `FXService` for any repeated `getRate()` invokes within the initial 60 minute threshold.
