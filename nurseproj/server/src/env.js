import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
// Load .env from server/ or the project root, whichever folder the command is run from.
// Variables already set by the host (Vercel, Docker) always win.
const here = path.dirname(fileURLToPath(import.meta.url));
for (const file of ['../.env', '../../.env']) dotenv.config({ path: path.resolve(here, file) });
