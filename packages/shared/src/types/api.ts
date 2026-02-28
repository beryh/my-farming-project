import { Character, EquipmentSlot } from './character';
import { Item } from './item';

// ===== Common API Response =====
export interface ApiResponse<T = void> {
  success: boolean;
  data?: T;
  error?: string;
}

// ===== Character API =====

// POST /api/character - Create character
export interface CreateCharacterRequest {
  name: string;
  sessionId?: string; // Optional, can be taken from cookie
}

export interface CreateCharacterResponse {
  character: Character;
}

// GET /api/character/:id - Get character
export interface GetCharacterResponse {
  character: Character;
}

// PUT /api/character/:id - Update character
export interface UpdateCharacterRequest {
  level?: number;
  experience?: number;
  stats?: Partial<Character['stats']>;
  currentHealth?: number;
  maxHealth?: number;
  attack?: number;
  defense?: number;
  criticalChance?: number;
  gold?: number;
  actionPoints?: number;
  equipment?: Partial<Record<EquipmentSlot, Item>>;
  inventory?: Item[];
}

export interface UpdateCharacterResponse {
  character: Character;
}

// ===== Session API =====

// GET /api/session - Get session info
export interface GetSessionResponse {
  sessionId: string;
  expiresAt: string;
}
