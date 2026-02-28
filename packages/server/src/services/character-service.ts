import { Database } from 'sql.js';
import { Character, EquipmentSlot } from '@game/shared';
import { Item } from '@game/shared';
import { nanoid } from 'nanoid';

// Initial stats for new character
const INITIAL_STATS = {
  strength: 10,
  dexterity: 10,
  vitality: 10,
  intelligence: 10,
};

export class CharacterService {
  constructor(private db: Database) {}

  /**
   * Create a new character for a session
   */
  createCharacter(sessionId: string, name: string): Character {
    const characterId = nanoid();

    // Calculate initial derived stats
    const maxHealth = 50 + INITIAL_STATS.vitality * 5;
    const attack = 5 + Math.floor(INITIAL_STATS.strength * 1.5);
    const defense = Math.floor(INITIAL_STATS.vitality * 0.5);
    const criticalChance = 5 + Math.floor(INITIAL_STATS.dexterity * 0.3);

    // Calculate experience needed for level 2
    const experienceToNextLevel = 100;

    const now = new Date().toISOString();

    // Insert character into database
    this.db.run(
      `INSERT INTO characters (
        id, session_id, name, level, experience,
        strength, dexterity, vitality, intelligence,
        current_health, max_health, attack, defense, critical_chance,
        gold, action_points, last_action_point_recovery,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        characterId,
        sessionId,
        name,
        1, // level
        0, // experience
        INITIAL_STATS.strength,
        INITIAL_STATS.dexterity,
        INITIAL_STATS.vitality,
        INITIAL_STATS.intelligence,
        maxHealth, // current_health
        maxHealth, // max_health
        attack,
        defense,
        criticalChance,
        0, // gold
        200, // action_points
        now, // last_action_point_recovery
        now, // created_at
        now, // updated_at
      ]
    );

    // Create character object
    const character: Character = {
      id: characterId,
      name,
      level: 1,
      experience: 0,
      experienceToNextLevel,
      stats: {
        strength: INITIAL_STATS.strength,
        dexterity: INITIAL_STATS.dexterity,
        vitality: INITIAL_STATS.vitality,
        intelligence: INITIAL_STATS.intelligence,
      },
      currentHealth: maxHealth,
      maxHealth,
      attack,
      defense,
      criticalChance,
      gold: 0,
      actionPoints: 200,
      maxActionPoints: 200,
      materials: {},
      equipment: {},
      inventory: [],
    };

    return character;
  }

  /**
   * Get character by ID
   */
  getCharacter(characterId: string, sessionId: string): Character | null {
    // Get character data
    const charResult = this.db.exec(
      'SELECT * FROM characters WHERE id = ? AND session_id = ?',
      [characterId, sessionId]
    );

    if (charResult.length === 0 || charResult[0].values.length === 0) {
      return null;
    }

    const columns = charResult[0].columns;
    const values = charResult[0].values[0];

    // Create object from result
    const charData: Record<string, any> = {};
    columns.forEach((col, idx) => {
      charData[col] = values[idx];
    });

    // Get equipped items
    const equipResult = this.db.exec(
      'SELECT slot, item_data FROM equipped_items WHERE character_id = ?',
      [characterId]
    );

    const equipment: Partial<Record<EquipmentSlot, Item>> = {};

    if (equipResult.length > 0 && equipResult[0].values.length > 0) {
      equipResult[0].values.forEach((row) => {
        const slot = row[0] as EquipmentSlot;
        const itemData = row[1] as string;
        equipment[slot] = JSON.parse(itemData);
      });
    }

    // Get inventory items
    const invResult = this.db.exec(
      'SELECT item_data FROM inventory_items WHERE character_id = ? ORDER BY slot_index',
      [characterId]
    );

    const inventory: Item[] = [];
    if (invResult.length > 0 && invResult[0].values.length > 0) {
      invResult[0].values.forEach((row) => {
        const itemData = row[0] as string;
        inventory.push(JSON.parse(itemData));
      });
    }

    // Calculate experience to next level
    const level = charData.level as number;
    const experienceToNextLevel = 100 * Math.pow(1.5, level - 1);

    // Construct character object
    const character: Character = {
      id: charData.id as string,
      name: charData.name as string,
      level,
      experience: charData.experience as number,
      experienceToNextLevel,
      stats: {
        strength: charData.strength as number,
        dexterity: charData.dexterity as number,
        vitality: charData.vitality as number,
        intelligence: charData.intelligence as number,
      },
      currentHealth: charData.current_health as number,
      maxHealth: charData.max_health as number,
      attack: charData.attack as number,
      defense: charData.defense as number,
      criticalChance: charData.critical_chance as number,
      gold: charData.gold as number,
      actionPoints: charData.action_points as number,
      maxActionPoints: 200,
      materials: {},
      equipment,
      inventory,
    };

    return character;
  }

  /**
   * Get all characters for a session
   */
  getCharactersBySession(sessionId: string): Character[] {
    const result = this.db.exec(
      'SELECT id FROM characters WHERE session_id = ? ORDER BY created_at DESC',
      [sessionId]
    );

    if (result.length === 0 || result[0].values.length === 0) {
      return [];
    }

    const characters: Character[] = [];
    result[0].values.forEach((row) => {
      const characterId = row[0] as string;
      const character = this.getCharacter(characterId, sessionId);
      if (character) {
        characters.push(character);
      }
    });

    return characters;
  }

  /**
   * Update character
   */
  updateCharacter(
    characterId: string,
    sessionId: string,
    updates: Partial<Character>
  ): Character | null {
    // Verify ownership
    const existing = this.getCharacter(characterId, sessionId);
    if (!existing) {
      return null;
    }

    const now = new Date().toISOString();

    // Build update query dynamically
    const updateFields: string[] = [];
    const updateValues: any[] = [];

    if (updates.level !== undefined) {
      updateFields.push('level = ?');
      updateValues.push(updates.level);
    }
    if (updates.experience !== undefined) {
      updateFields.push('experience = ?');
      updateValues.push(updates.experience);
    }
    if (updates.stats) {
      if (updates.stats.strength !== undefined) {
        updateFields.push('strength = ?');
        updateValues.push(updates.stats.strength);
      }
      if (updates.stats.dexterity !== undefined) {
        updateFields.push('dexterity = ?');
        updateValues.push(updates.stats.dexterity);
      }
      if (updates.stats.vitality !== undefined) {
        updateFields.push('vitality = ?');
        updateValues.push(updates.stats.vitality);
      }
      if (updates.stats.intelligence !== undefined) {
        updateFields.push('intelligence = ?');
        updateValues.push(updates.stats.intelligence);
      }
    }
    if (updates.currentHealth !== undefined) {
      updateFields.push('current_health = ?');
      updateValues.push(updates.currentHealth);
    }
    if (updates.maxHealth !== undefined) {
      updateFields.push('max_health = ?');
      updateValues.push(updates.maxHealth);
    }
    if (updates.attack !== undefined) {
      updateFields.push('attack = ?');
      updateValues.push(updates.attack);
    }
    if (updates.defense !== undefined) {
      updateFields.push('defense = ?');
      updateValues.push(updates.defense);
    }
    if (updates.criticalChance !== undefined) {
      updateFields.push('critical_chance = ?');
      updateValues.push(updates.criticalChance);
    }
    if (updates.gold !== undefined) {
      updateFields.push('gold = ?');
      updateValues.push(updates.gold);
    }
    if (updates.actionPoints !== undefined) {
      updateFields.push('action_points = ?');
      updateValues.push(updates.actionPoints);
    }

    // Always update updated_at
    updateFields.push('updated_at = ?');
    updateValues.push(now);

    // Execute update
    if (updateFields.length > 1) {
      // More than just updated_at
      updateValues.push(characterId);
      this.db.run(
        `UPDATE characters SET ${updateFields.join(', ')} WHERE id = ?`,
        updateValues
      );
    }

    // Update equipment if provided
    if (updates.equipment) {
      // Delete all existing equipment
      this.db.run('DELETE FROM equipped_items WHERE character_id = ?', [characterId]);

      // Insert new equipment
      Object.entries(updates.equipment).forEach(([slot, item]) => {
        if (item) {
          this.db.run(
            'INSERT INTO equipped_items (character_id, slot, item_data) VALUES (?, ?, ?)',
            [characterId, slot, JSON.stringify(item)]
          );
        }
      });
    }

    // Update inventory if provided
    if (updates.inventory) {
      // Delete all existing inventory
      this.db.run('DELETE FROM inventory_items WHERE character_id = ?', [characterId]);

      // Insert new inventory
      updates.inventory.forEach((item, index) => {
        this.db.run(
          'INSERT INTO inventory_items (id, character_id, item_data, slot_index) VALUES (?, ?, ?, ?)',
          [nanoid(), characterId, JSON.stringify(item), index]
        );
      });
    }

    // Return updated character
    return this.getCharacter(characterId, sessionId);
  }

  /**
   * Delete a character
   */
  deleteCharacter(characterId: string, sessionId: string): boolean {
    // Verify ownership
    const charResult = this.db.exec(
      'SELECT id FROM characters WHERE id = ? AND session_id = ?',
      [characterId, sessionId]
    );

    if (charResult.length === 0 || charResult[0].values.length === 0) {
      return false;
    }

    // Delete character (cascades to equipment, inventory, dungeon_progress)
    this.db.run('DELETE FROM characters WHERE id = ?', [characterId]);

    return true;
  }
}
