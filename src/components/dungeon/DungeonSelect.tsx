import { useState } from 'react'
import { useGameStore } from '../../state/game-store'

const DUNGEONS = [
  { level: 1, range: 'Lv 1-10', requiredLevel: 1 },
  { level: 11, range: 'Lv 11-20', requiredLevel: 11 },
  { level: 21, range: 'Lv 21-30', requiredLevel: 21 },
  { level: 31, range: 'Lv 31-40', requiredLevel: 31 },
  { level: 41, range: 'Lv 41-50', requiredLevel: 41 },
]

export function DungeonSelect() {
  const character = useGameStore((state) => state.character)
  const enterDungeon = useGameStore((state) => state.enterDungeon)
  const [currentIndex, setCurrentIndex] = useState(0)

  if (!character) return null

  // Show all dungeons
  const currentDungeon = DUNGEONS[currentIndex]
  const isLocked = character.level < currentDungeon.requiredLevel

  const handlePrev = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 1))
  }

  const handleNext = () => {
    setCurrentIndex((prev) => Math.min(DUNGEONS.length - 1, prev + 1))
  }

  return (
    <div className="dungeon-select-wrapper">
      <div className="dungeon-carousel-section">
        <h2>던전 선택</h2>

        <div className="dungeon-carousel">
          <button
            className="carousel-btn prev"
            onClick={handlePrev}
            disabled={currentIndex === 0}
          >
            ❮
          </button>

          <div className="dungeon-card-large">
            <div className="dungeon-card-header">
              <h3>{currentDungeon.range}</h3>
              {isLocked ? (
                <div className="dungeon-lock-badge">
                  🔒 레벨 {currentDungeon.requiredLevel} 필요
                </div>
              ) : (
                <div className="dungeon-available-badge">✓ 입장 가능</div>
              )}
            </div>

            <div className="dungeon-card-info">
              <div className="dungeon-info-item">
                <span className="info-label">권장 레벨</span>
                <span className="info-value">
                  {currentDungeon.level} ~ {currentDungeon.level + 9}
                </span>
              </div>
              <div className="dungeon-info-item">
                <span className="info-label">난이도</span>
                <span className="info-value">
                  {Math.floor(currentDungeon.level / 10) + 1}단계
                </span>
              </div>
              <div className="dungeon-info-item">
                <span className="info-label">소모 행동력</span>
                <span className="info-value">5 / 스텝</span>
              </div>
            </div>

            <button
              className={`btn-enter-dungeon ${isLocked ? 'locked' : ''}`}
              onClick={() => !isLocked && enterDungeon(currentDungeon.level)}
              disabled={isLocked}
            >
              {isLocked ? '레벨이 부족합니다' : '던전 입장'}
            </button>
          </div>

          <button
            className="carousel-btn next"
            onClick={handleNext}
            disabled={currentIndex >= DUNGEONS.length - 1}
          >
            ❯
          </button>
        </div>

        <div className="carousel-dots">
          {DUNGEONS.map((_, index) => (
            <button
              key={index}
              className={`dot ${index === currentIndex ? 'active' : ''}`}
              onClick={() => setCurrentIndex(index)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
