import { Character } from '@game/shared/types/character'

interface CharacterCardProps {
  character: Character
}

export function CharacterCard({ character }: CharacterCardProps) {
  const healthPercent = (character.currentHealth / character.maxHealth) * 100

  return (
    <div className="character-card">
      <div className="character-header">
        <h3>{character.name}</h3>
        <span className="character-level">Lv {character.level}</span>
      </div>

      <div className="character-stats">
        <div className="stat-row">
          <span className="stat-label">HP</span>
          <div className="stat-bar">
            <div
              className="stat-bar-fill health"
              style={{ width: `${healthPercent}%` }}
            />
            <span className="stat-value">
              {character.currentHealth} / {character.maxHealth}
            </span>
          </div>
        </div>

        <div className="stat-row">
          <span className="stat-label">AP</span>
          <div className="stat-bar">
            <div
              className="stat-bar-fill action"
              style={{
                width: `${(character.actionPoints / character.maxActionPoints) * 100}%`,
              }}
            />
            <span className="stat-value">
              {character.actionPoints} / {character.maxActionPoints}
            </span>
          </div>
        </div>

        <div className="stat-row">
          <span className="stat-label">EXP</span>
          <div className="stat-bar">
            <div
              className="stat-bar-fill exp"
              style={{
                width: `${(character.experience / character.experienceToNextLevel) * 100}%`,
              }}
            />
            <span className="stat-value">
              {character.experience} / {character.experienceToNextLevel}
            </span>
          </div>
        </div>
      </div>

      <div className="character-combat-stats">
        <div className="combat-stat">
          <span className="combat-stat-label">⚔️ 공격력</span>
          <span className="combat-stat-value">{character.attack}</span>
        </div>
        <div className="combat-stat">
          <span className="combat-stat-label">🛡️ 방어력</span>
          <span className="combat-stat-value">{character.defense}</span>
        </div>
        <div className="combat-stat">
          <span className="combat-stat-label">💰 골드</span>
          <span className="combat-stat-value">{character.gold}</span>
        </div>
        <div className="combat-stat">
          <span className="combat-stat-label">⚡ 크리티컬</span>
          <span className="combat-stat-value">{character.criticalChance}%</span>
        </div>
      </div>
    </div>
  )
}
