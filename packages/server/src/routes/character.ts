import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { getDatabase } from '../db/client.js';
import { CharacterService } from '../services/character-service.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import {
  ApiResponse,
  CreateCharacterResponse,
  GetCharacterResponse,
} from '@game/shared';

const router: Router = Router();

// Validation schemas
const createCharacterSchema = z.object({
  name: z.string().min(1).max(20),
});

/**
 * POST /api/character
 * Create a new character
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthenticatedRequest;
    const sessionId = authReq.sessionId;

    if (!sessionId) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized',
      } as ApiResponse);
      return;
    }

    // Validate request body
    const validation = createCharacterSchema.safeParse(req.body);
    if (!validation.success) {
      res.status(400).json({
        success: false,
        error: 'Invalid character name',
      } as ApiResponse);
      return;
    }

    const { name } = validation.data;

    // Create character
    const db = getDatabase();
    const characterService = new CharacterService(db);
    const character = characterService.createCharacter(sessionId, name);

    res.status(201).json({
      success: true,
      data: { character },
    } as ApiResponse<CreateCharacterResponse>);
  } catch (error) {
    console.error('Error creating character:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create character',
    } as ApiResponse);
  }
});

/**
 * GET /api/character/:id
 * Get character by ID
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthenticatedRequest;
    const sessionId = authReq.sessionId;

    if (!sessionId) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized',
      } as ApiResponse);
      return;
    }

    const characterId = req.params.id;

    // Get character
    const db = getDatabase();
    const characterService = new CharacterService(db);
    const character = characterService.getCharacter(characterId, sessionId);

    if (!character) {
      res.status(404).json({
        success: false,
        error: 'Character not found',
      } as ApiResponse);
      return;
    }

    res.status(200).json({
      success: true,
      data: { character },
    } as ApiResponse<GetCharacterResponse>);
  } catch (error) {
    console.error('Error getting character:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get character',
    } as ApiResponse);
  }
});

/**
 * GET /api/character
 * Get all characters for current session
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthenticatedRequest;
    const sessionId = authReq.sessionId;

    if (!sessionId) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized',
      } as ApiResponse);
      return;
    }

    // Get all characters
    const db = getDatabase();
    const characterService = new CharacterService(db);
    const characters = characterService.getCharactersBySession(sessionId);

    res.status(200).json({
      success: true,
      data: { characters },
    } as ApiResponse<{ characters: any[] }>);
  } catch (error) {
    console.error('Error getting characters:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get characters',
    } as ApiResponse);
  }
});

/**
 * PUT /api/character/:id
 * Update character
 */
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthenticatedRequest;
    const sessionId = authReq.sessionId;

    if (!sessionId) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized',
      } as ApiResponse);
      return;
    }

    const characterId = req.params.id;
    const updates = req.body;

    // Update character
    const db = getDatabase();
    const characterService = new CharacterService(db);
    const character = characterService.updateCharacter(characterId, sessionId, updates);

    if (!character) {
      res.status(404).json({
        success: false,
        error: 'Character not found',
      } as ApiResponse);
      return;
    }

    res.status(200).json({
      success: true,
      data: { character },
    } as ApiResponse<GetCharacterResponse>);
  } catch (error) {
    console.error('Error updating character:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update character',
    } as ApiResponse);
  }
});

/**
 * DELETE /api/character/:id
 * Delete character
 */
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthenticatedRequest;
    const sessionId = authReq.sessionId;

    if (!sessionId) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized',
      } as ApiResponse);
      return;
    }

    const characterId = req.params.id;

    // Delete character
    const db = getDatabase();
    const characterService = new CharacterService(db);
    const deleted = characterService.deleteCharacter(characterId, sessionId);

    if (!deleted) {
      res.status(404).json({
        success: false,
        error: 'Character not found',
      } as ApiResponse);
      return;
    }

    res.status(200).json({
      success: true,
    } as ApiResponse);
  } catch (error) {
    console.error('Error deleting character:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete character',
    } as ApiResponse);
  }
});

export default router;
