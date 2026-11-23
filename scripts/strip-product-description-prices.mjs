/**
 * Remove inline product prices from Shopify descriptionHtml (English + Bengali).
 * Keeps delivery charge lines (Inside/Outside Dhaka).
 */

const BN_DIGIT = '০-৯';

/** @param {string} html */
export function stripDescriptionPrices(html) {
  if (!html || typeof html !== 'string') return html;

  let out = html;

  // Heading suffixes
  out = out.replace(/\s*[–—-]\s*Price in Bangladesh/gi, '');
  out = out.replace(/\s*[–—-]\s*Price in BD/gi, '');

  // English: " Price: ৳380 (regular ৳450)." with optional <strong>/<s>
  out = out.replace(
    /\s*Price:\s*(?:<strong>)?\s*৳\s*[\d,]+(?:\s*<\/strong>)?\s*\(\s*regular\s*(?:<s>)?\s*৳\s*[\d,]+\s*(?:<\/s>)?\s*\)\s*\.?/gi,
  '');

  // English without strike: " Price: <strong>৳380</strong>."
  out = out.replace(
    /\s*Price:\s*(?:<strong>)?\s*৳\s*[\d,]+(?:\s*<\/strong>)?\s*\.?/gi,
  '');

  // Bengali: দাম ৳৩৮০ (রেগুলার ৳৪৫০)।
  out = out.replace(
    new RegExp(
      `\\s*দাম\\s*(?:<strong>)?\\s*৳\\s*[${BN_DIGIT}\\d,]+(?:\\s*<\\/strong>)?\\s*\\(\\s*রেগুলার\\s*৳\\s*[${BN_DIGIT}\\d,]+\\s*\\)\\s*[।.]?`,
      'g',
    ),
  '',
  );

  // Plain-text variants (no HTML tags inside price)
  out = out.replace(/\s*Price:\s*৳\s*[\d,]+\s*(?:\(\s*regular\s*৳\s*[\d,]+\s*\))?\s*\.?/gi, '');

  // Cleanup double spaces before punctuation
  out = out.replace(/\s+([।.])/g, '$1');
  out = out.replace(/\s{2,}/g, ' ');

  return out;
}

/** @returns {boolean} */
export function descriptionHasProductPrice(html) {
  if (!html) return false;
  const stripped = stripDescriptionPrices(html);
  return stripped !== html;
}

const sample = `<h2>Pink Multicolour Floral Print Waffle Curtain – Price in Bangladesh</h2>
<p>A pink-dominant print. Price: <strong>৳380</strong> (regular <s>৳450</s>).</p>
<p>গোলাপি প্রিন্ট। দাম <strong>৳৩৮০</strong> (রেগুলার ৳৪৫০)।</p>
<ul><li>Delivery charge: Inside Dhaka ৳80, Outside Dhaka ৳130</li></ul>`;

if (process.argv[1]?.includes('strip-product-description-prices')) {
  const result = stripDescriptionPrices(sample);
  const changed = descriptionHasProductPrice(sample);
  console.log('changed:', changed);
  console.log(result);
}