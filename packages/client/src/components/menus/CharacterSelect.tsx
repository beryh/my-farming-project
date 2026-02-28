import { useState, useEffect } from 'react';
import { Character } from '@game/shared';
import { gameApi } from '../../api/game-api';

interface CharacterSelectProps {
  onSelectCharacter: (character: Character) => void;
  onCreateNew: () => void;
}

export function CharacterSelect({ onSelectCharacter, onCreateNew }: CharacterSelectProps) {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCharacters();
  }, []);

  const loadCharacters = async () => {
    try {
      setLoading(true);
      setError(null);
      const chars = await gameApi.getAllCharacters();
      setCharacters(chars);
    } catch (err) {
      console.error('Failed to load characters:', err);
      setError('캐릭터 목록을 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (characterId: string) => {
    if (!confirm('정말로 이 캐릭터를 삭제하시겠습니까?')) {
      return;
    }

    try {
      await gameApi.deleteCharacter(characterId);
      setCharacters(characters.filter((c) => c.id !== characterId));
    } catch (err) {
      console.error('Failed to delete character:', err);
      alert('캐릭터 삭제에 실패했습니다.');
    }
  };

  if (loading) {
    return (
      <div className="character-select-container">
        <h2>캐릭터 불러오는 중...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="character-select-container">
        <h2>오류 발생</h2>
        <p>{error}</p>
        <button onClick={loadCharacters}>다시 시도</button>
        <button onClick={onCreateNew}>새 캐릭터 생성</button>
      </div>
    );
  }

  return (
    <div className="character-select-container">
      <h1>캐릭터 선택</h1>

      {characters.length === 0 ? (
        <div className="no-characters">
          <p>저장된 캐릭터가 없습니다.</p>
          <button onClick={onCreateNew} className="create-button">
            새 캐릭터 생성
          </button>
        </div>
      ) : (
        <>
          <div className="character-list">
            {characters.map((char) => (
              <div key={char.id} className="character-card">
                <div className="character-info">
                  <h3>{char.name}</h3>
                  <p>레벨 {char.level}</p>
                  <p>체력: {char.currentHealth} / {char.maxHealth}</p>
                  <p>골드: {char.gold}</p>
                  <p>행동력: {char.actionPoints} / {char.maxActionPoints}</p>
                </div>
                <div className="character-actions">
                  <button
                    onClick={() => onSelectCharacter(char)}
                    className="select-button"
                  >
                    선택
                  </button>
                  <button
                    onClick={() => handleDelete(char.id)}
                    className="delete-button"
                  >
                    삭제
                  </button>
                </div>
              </div>
            ))}
          </div>
          <button onClick={onCreateNew} className="create-new-button">
            새 캐릭터 생성
          </button>
        </>
      )}
    </div>
  );
}
