import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { stripDescriptionPrices, descriptionHasProductPrice } from './strip-product-description-prices.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

function parseMcpExport(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  const start = text.indexOf('{"data"');
  if (start === -1) throw new Error(`No JSON in ${filePath}`);
  const end = text.indexOf('</DATA-RETURNED-BY-SETUP-MCP-TOOL');
  const jsonText = end === -1 ? text.slice(start) : text.slice(start, end).trim();
  return JSON.parse(jsonText);
}

const exports = [
  path.join(
    process.env.USERPROFILE || '',
    '.cursor/projects/d-dtex-com-bd-Cursor-project/agent-tools/34f0126f-ab1d-40bf-ad41-111ce18e21ad.txt',
  ),
  path.join(
    process.env.USERPROFILE || '',
    '.cursor/projects/d-dtex-com-bd-Cursor-project/agent-tools/02ad49ff-fd58-48e9-9a7d-ae7805478ac1.txt',
  ),
];

const allNodes = [];
for (const f of exports) {
  if (!fs.existsSync(f)) {
    console.warn('Missing export:', f);
    continue;
  }
  const data = parseMcpExport(f);
  allNodes.push(...data.data.products.nodes);
}

const seen = new Set();
const updates = [];
let unchanged = 0;

for (const p of allNodes) {
  if (seen.has(p.id)) continue;
  seen.add(p.id);
  const html = p.descriptionHtml || '';
  if (!descriptionHasProductPrice(html)) {
    unchanged++;
    continue;
  }
  updates.push({
    id: p.id,
    handle: p.handle,
    title: p.title,
    descriptionHtml: stripDescriptionPrices(html),
  });
}

const outPath = path.join(root, 'data', 'price-strip-updates.json');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify({ generatedAt: new Date().toISOString(), updates }, null, 2));

console.log('Products total:', seen.size);
console.log('Needs update:', updates.length);
console.log('Unchanged:', unchanged);
console.log('Written:', outPath);