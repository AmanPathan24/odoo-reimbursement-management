const FXService = require('./currencyService');
const fxService = new FXService();

/**
 * Handles live exchange rate conversions based on ISO targets.
 */
async function getVariables(req, res) {
  try {
    const { base, target } = req.query;
    
    // Fallbacks
    const resolvedBase = base ? base.toUpperCase() : 'EUR';
    const resolvedTarget = target ? target.toUpperCase() : 'USD';

    const rate = await fxService.getRate(resolvedBase, resolvedTarget);

    return res.status(200).json({
      rate: rate
    });

  } catch (err) {
    if (err.message === 'Target currency USD not supported' || err.message.includes('not supported')) {
      return res.status(400).json({ error: err.message });
    }
    console.error(`[FXController] getVariables error:`, err);
    return res.status(500).json({ error: err.message });
  }
}

/**
 * Resolves standard ISO currency format for specific geographic countries.
 */
async function resolveCurrency(req, res) {
  try {
    const { country } = req.query;

    if (!country) {
      return res.status(400).json({ error: 'Missing country parameter' });
    }

    const isoCode = await fxService.getBaseCurrencyFromCountry(country);

    return res.status(200).json({
      currency: isoCode
    });

  } catch (err) {
    if (err.message === 'Country currency mapping not found') {
      return res.status(404).json({ error: err.message });
    }
    console.error(`[FXController] resolveCurrency error:`, err);
    return res.status(500).json({ error: 'Internal server error resolving currency' });
  }
}

module.exports = {
  getVariables,
  resolveCurrency
};
