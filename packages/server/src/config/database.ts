import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DATABASE_CONFIG = {
  filename: process.env.DATABASE_PATH || path.join(__dirname, '../../data/game.db'),
  options: {
    verbose: process.env.NODE_ENV === 'development' ? console.log : undefined,
  },
} as const;
