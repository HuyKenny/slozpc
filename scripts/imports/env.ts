// Local convenience: on Kenny's machine, load keys from ~/ai/credentials (never committed). In CI the same variables
// come from GitHub environment secrets. Values are never printed.
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export function loadLocalEnv() {
  const dir = join(homedir(), 'ai', 'credentials');
  const envFile = join(dir, '.slozpc-credentials.env');
  if (existsSync(envFile)) {
    for (const line of readFileSync(envFile, 'utf8').split('\n')) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m?.[1] && process.env[m[1]] === undefined) process.env[m[1]] = m[2]!.replace(/^["']|["']$/g, '');
    }
  }
  const feeds = join(dir, '.slozpc-feeds.json');
  if (existsSync(feeds) && !process.env.FEEDS_JSON) process.env.FEEDS_JSON = readFileSync(feeds, 'utf8');
}

export const cjEnv = () => ({
  token: process.env.CJ_PERSONAL_ACCESS_TOKEN || process.env.CJ_API_KEY || '',
  companyId: process.env.CJ_COMPANY_ID || process.env.CJ_CID || '',
  pid: process.env.CJ_WEBSITE_ID || process.env.CJ_PID || '',
});
