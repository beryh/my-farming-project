import { useState, useEffect } from 'react'
import { useGameStore } from '../../state/game-store'
import { EncounterLog } from './EncounterLog'
import { GamePhase } from '@game/shared/types/game-state'

export function DungeonProgress() {
  const character = useGameStore((state) => state.character)
  const currentDungeon = useGameStore((state) => state.currentDungeon)
  const phase = useGameStore((state) => state.phase)
  const stepDungeon = useGameStore((state) => state.stepDungeon)
  const exitDungeon = useGameStore((state) => state.exitDungeon)
  const [autoProgress, setAutoProgress] = useState(false)

  // Auto progress logic
  useEffect(() => {
    if (!autoProgress) return
    if (!character || !currentDungeon) return
    if (phase !== GamePhase.IN_DUNGEON) {
      setAutoProgress(false)
      return
    }

    // Check if can continue
    if (character.actionPoints < 5) {
      setAutoProgress(false)
      alert('행동력이 부족하여 자동 진행을 중단합니다.')
      return
    }

    if (currentDungeon.stepsCompleted >= currentDungeon.totalSteps) {
      setAutoProgress(false)
      return
    }

    const timer = setTimeout(() => {
      stepDungeon()
    }, 3000)

    return () => clearTimeout(timer)
  }, [autoProgress, character, currentDungeon, phase, stepDungeon])

  if (!character || !currentDungeon) return null

  const progress =
    (currentDungeon.stepsCompleted / currentDungeon.totalSteps) * 100

  const canProgress = character.actionPoints >= 5

  return (
    <div className="dungeon-progress-container">
      {/* 상단 고정 영역 */}
      <div className="dungeon-fixed-header">
        <div className="dungeon-header">
          <h2>던전 진행 중</h2>
          {autoProgress && (
            <div className="auto-progress-indicator">
              ⚡ 자동 진행 중... (3초마다)
            </div>
          )}
        </div>

        <div className="dungeon-stats-grid">
          <div className="stat-box">
            <span className="stat-icon">❤️</span>
            <span className="stat-text">
              {character.currentHealth}/{character.maxHealth}
            </span>
          </div>
          <div className="stat-box">
            <span className="stat-icon">⚡</span>
            <span className="stat-text">
              {character.actionPoints}/{character.maxActionPoints}
            </span>
          </div>
          <div className="stat-box">
            <span className="stat-icon">💰</span>
            <span className="stat-text">{character.gold}</span>
          </div>
          <div className="stat-box">
            <span className="stat-icon">⭐</span>
            <span className="stat-text">Lv {character.level}</span>
          </div>
        </div>

        <div className="progress-section">
          <div className="progress-info">
            <span>
              {currentDungeon.stepsCompleted} / {currentDungeon.totalSteps}
            </span>
            <span>{Math.floor(progress)}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      {/* 중간 스크롤 영역 (로그) */}
      <div className="dungeon-log-area">
        <EncounterLog encounters={currentDungeon.encounterLog} />
      </div>

      {/* 하단 고정 영역 (액션 버튼) */}
      <div className="dungeon-fixed-actions">
        <button
          className="btn-primary"
          onClick={stepDungeon}
          disabled={!canProgress || autoProgress}
        >
          계속 진행 (행동력 -5)
        </button>
        <button
          className={`btn-${autoProgress ? 'warning' : 'success'}`}
          onClick={() => setAutoProgress(!autoProgress)}
          disabled={!canProgress}
        >
          {autoProgress ? '⏸ 자동 중지' : '▶ 자동 진행'}
        </button>
        <button className="btn-secondary" onClick={exitDungeon}>
          던전 나가기
        </button>
      </div>
    </div>
  )
}
