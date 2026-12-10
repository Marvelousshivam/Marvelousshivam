import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ROOT_DIR = path.resolve(__dirname, '..', '..');

export function resolveRoot(...segments) {
  return path.join(ROOT_DIR, ...segments);
}

export function readJson(relPath, fallback = null) {
  const fullPath = resolveRoot(relPath);
  if (!fs.existsSync(fullPath)) return fallback;
  return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
}

export function writeJson(relPath, data) {
  const fullPath = resolveRoot(relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

export function writeText(relPath, content) {
  const fullPath = resolveRoot(relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf8');
}

export function loadProfileConfig() {
  const cfg = readJson('config/profile.json');
  if (!cfg) {
    throw new Error('Missing config/profile.json');
  }
  return cfg;
}

export async function fetchWithHeaders(url, { accept = 'application/json' } = {}) {
  const headers = {
    'User-Agent': 'Marvelousshivam-Profile-Generator/1.0',
    Accept: accept,
  };
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (token && url.includes('api.github.com')) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${url}`);
  }
  return res;
}
