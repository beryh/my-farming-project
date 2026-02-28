import { useState } from 'react'
import { useGameStore } from '../../state/game-store'
import { CharacterSelect } from './CharacterSelect'
import { Character } from '@game/shared'

type MenuMode = 'select' | 'create';

export function MainMenu() {
  const [mode, setMode] = useState<MenuMode>('select')
  const [characterName, setCharacterName] = useState('')
  const startNewGame = useGameStore((state) => state.startNewGame)
  const loadCharacter = useGameStore((state) => state.loadCharacter)

  const handleStart = async () => {
    if (!characterName.trim()) {
      alert('캐릭터 이름을 입력해주세요!')
      return
    }
    await startNewGame(characterName.trim())
  }

  const handleSelectCharacter = (character: Character) => {
    loadCharacter(character)
  }

  const handleCreateNew = () => {
    setMode('create')
    setCharacterName('')
  }

  if (mode === 'select') {
    return (
      <CharacterSelect
        onSelectCharacter={handleSelectCharacter}
        onCreateNew={handleCreateNew}
      />
    )
  }

  return (
    <div className="menu-container">
      <div className="menu-card">
        <button
          onClick={() => setMode('select')}
          className="back-button"
          style={{ marginBottom: '1rem' }}
        >
          ← 캐릭터 선택으로 돌아가기
        </button>
        <h2>새 게임 시작</h2>
        <div className="form-group">
          <label htmlFor="character-name">캐릭터 이름</label>
          <input
            id="character-name"
            type="text"
            value={characterName}
            onChange={(e) => setCharacterName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleStart()}
            placeholder="용사의 이름을 입력하세요"
            maxLength={20}
            autoFocus
          />
        </div>
        <button className="btn-primary" onClick={handleStart}>
          모험 시작
        </button>

        <div className="game-info">
          <h3>게임 설명</h3>
          <ul>
            <li>클릭으로 던전을 진행합니다</li>
            <li>몬스터, 보물, 빈칸을 랜덤하게 만납니다</li>
            <li>전투는 자동으로 진행됩니다</li>
            <li>패배하면 던전에서 얻은 보상을 모두 잃습니다</li>
            <li>행동력은 매일 자정에 회복됩니다</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
