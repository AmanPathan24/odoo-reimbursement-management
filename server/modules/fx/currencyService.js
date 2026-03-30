class FXService {
  constructor() {
    this.cache = {}; // e.g., { 'EUR': { timestamp: Number, rates: Object } }
    this.CACHE_TTL = 3600000;       // 60 minutes in ms
    this.CACHE_FALLBACK = 86400000; // 24 hours in ms
  }

  /**
   * Translates the live exchange rate for a given target.
   * Caches results in-memory with a 60m TTL and 24h fallback.
   * 
   * @param {string} baseCurrency ISO code (e.g., 'EUR')
   * @param {string} targetCurrency ISO code (e.g., 'USD')
   * @returns {Promise<number>} Exchange float multiplier
   */
  async getRate(baseCurrency = 'EUR', targetCurrency = 'USD') {
    // Identity check shortcut
    if (baseCurrency === targetCurrency) return 1.0;

    const now = Date.now();
    const cached = this.cache[baseCurrency];

    // Priority Check: Return live cache if under 60m old
    if (cached && (now - cached.timestamp < this.CACHE_TTL)) {
      if (cached.rates[targetCurrency] !== undefined) {
        return cached.rates[targetCurrency];
      }
    }

    try {
      const response = await fetch(`https://open.er-api.com/v6/latest/${baseCurrency}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();

      if (data.result !== 'success') {
        throw new Error('exchangerate-api returned failed state');
      }

      // Update strictly only on total success
      this.cache[baseCurrency] = {
        timestamp: now,
        rates: data.rates
      };

      if (data.rates[targetCurrency] === undefined) {
        throw new Error(`Target currency ${targetCurrency} is not supported by API.`);
      }

      return data.rates[targetCurrency];

    } catch (err) {
      // API Offline/Fallback routine: Allow stale check up to 24h
      if (cached && (now - cached.timestamp < this.CACHE_FALLBACK)) {
        console.warn(`[FXService] Warning: API Unreachable. Falling back to stale ${baseCurrency} cache (${now - cached.timestamp}ms old).`);
        if (cached.rates[targetCurrency] !== undefined) {
          return cached.rates[targetCurrency];
        }
      }

      // Hard panic condition
      console.error(`[FXService] Critical: ${err.message}`);
      throw new Error('FX API unreachable and cache expired');
    }
  }

  /**
   * Retrieves the ISO 4217 Currency mapping array for an identified country.
   * Returns the first mapped Tuple strictly.
   * 
   * @param {string} countryName (e.g., 'France')
   * @returns {Promise<string>} Target ISO code (e.g., 'EUR')
   */
  async getBaseCurrencyFromCountry(countryName) {
    if (!countryName) throw new Error('Country name must be provided');

    try {
      // restcountries API defaults to exact matches when fullText=true
      const response = await fetch(`https://restcountries.com/v3.1/name/${encodeURIComponent(countryName)}?fullText=true`);
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Country currency mapping not found');
        }
        throw new Error(`restcountries API error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Data is an array of matches. Index 0 is safe assuming fullText=true uniqueness
      const currencyMap = data[0].currencies;
      
      if (!currencyMap) {
        throw new Error('Country currency mapping not found');
      }

      // Extract the first Top-Level Object Key (Currency ISO String ID)
      const currencyKeys = Object.keys(currencyMap);
      if (currencyKeys.length === 0) {
        throw new Error('Country currency mapping not found');
      }

      return currencyKeys[0]; // Resolves to "EUR", "USD", "INR", etc.

    } catch (err) {
      if (err.message === 'Country currency mapping not found') {
        throw err; // Persist expected behavior message downstream
      }
      console.error(`[FXService] Base Resolution Failed: ${err.message}`);
      throw new Error('Country currency mapping not found'); // Graceful degrade per Acceptance criteria
    }
  }
}

module.exports = FXService;
