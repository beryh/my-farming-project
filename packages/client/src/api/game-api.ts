import apiClient from './api-client';
import {
  ApiResponse,
  CreateCharacterResponse,
  GetCharacterResponse,
  Character,
} from '@game/shared';

/**
 * Character API
 */
export const gameApi = {
  /**
   * Create a new character
   */
  createCharacter: async (name: string): Promise<Character> => {
    const response = await apiClient.post<ApiResponse<CreateCharacterResponse>>(
      '/character',
      { name }
    );

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to create character');
    }

    return response.data.data.character;
  },

  /**
   * Get character by ID
   */
  getCharacter: async (characterId: string): Promise<Character> => {
    const response = await apiClient.get<ApiResponse<GetCharacterResponse>>(
      `/character/${characterId}`
    );

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to get character');
    }

    return response.data.data.character;
  },

  /**
   * Get all characters for current session
   */
  getAllCharacters: async (): Promise<Character[]> => {
    const response = await apiClient.get<ApiResponse<{ characters: Character[] }>>(
      '/character'
    );

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to get characters');
    }

    return response.data.data.characters;
  },

  /**
   * Update character
   */
  updateCharacter: async (
    characterId: string,
    updates: Partial<Character>
  ): Promise<Character> => {
    const response = await apiClient.put<ApiResponse<{ character: Character }>>(
      `/character/${characterId}`,
      updates
    );

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to update character');
    }

    return response.data.data.character;
  },

  /**
   * Delete character
   */
  deleteCharacter: async (characterId: string): Promise<void> => {
    const response = await apiClient.delete<ApiResponse>(`/character/${characterId}`);

    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to delete character');
    }
  },
};
