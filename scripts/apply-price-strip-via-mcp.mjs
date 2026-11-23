/**
 * Split updates into mutation batches (for manual / agent MCP runs).
 * Usage: node scripts/apply-price-strip-via-mcp.mjs [batchSize] [batchIndex]
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', 'data', 'price-strip-updates.json'), 'utf8'),
);

const batchSize = Number(process.argv[2] || 10);
const batchIndex = Number(process.argv[3] || 0);
const start = batchIndex * batchSize;
const batch = data.updates.slice(start, start + batchSize);

if (!batch.length) {
  console.log('No items in batch', batchIndex);
  process.exit(0);
}

console.log(`Batch ${batchIndex}: ${batch.length} products (${start + 1}-${start + batch.length} of ${data.updates.length})`);

const mutation = `mutation productUpdate($input: ProductInput!) {
  productUpdate(input: $input) {
    product { id handle }
    userErrors { field message }
  }
}`;

for (const item of batch) {
  console.log('---');
  console.log(JSON.stringify({ handle: item.handle, query: mutation, variables: { input: { id: item.id, descriptionHtml: item.descriptionHtml } } }));
}