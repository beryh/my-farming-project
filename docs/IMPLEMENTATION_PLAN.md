# Roguelike Dungeon Game - 구현 계획서

## 📋 목차

1. [전체 로드맵](#전체-로드맵)
2. [Phase 1: 기반 구축 ✅](#phase-1-기반-구축-)
3. [Phase 2: 전투 시스템](#phase-2-전투-시스템)
4. [Phase 3: 아이템 & 장비](#phase-3-아이템--장비)
5. [Phase 4: 절차적 생성](#phase-4-절차적-생성)
6. [Phase 5: 스킬 시스템](#phase-5-스킬-시스템)
7. [Phase 6: 메타 진행](#phase-6-메타-진행)
8. [Phase 7: 완성도 & 밸런스](#phase-7-완성도--밸런스)
9. [검증 체크리스트](#검증-체크리스트)

---

## 전체 로드맵

### 타임라인 요약

| Phase | 주제 | 예상 시간 | 상태 |
|-------|------|-----------|------|
| Phase 1 | 기반 구축 | 8-12h | ✅ 완료 |
| Phase 2 | 전투 시스템 | 10-15h | 📋 예정 |
| Phase 3 | 아이템 & 장비 | 12-16h | 📋 예정 |
| Phase 4 | 절차적 생성 | 10-14h | 📋 예정 |
| Phase 5 | 스킬 시스템 | 14-18h | 📋 예정 |
| Phase 6 | 메타 진행 | 10-14h | 📋 예정 |
| Phase 7 | 완성도 & 밸런스 | 12-16h | 📋 예정 |
| **총계** | **전체 개발** | **76-105h** | **14%** |

### 마일스톤

```
✅ M1: 기본 이동 가능 (Phase 1)
⬜ M2: 전투 가능 (Phase 2)
⬜ M3: 아이템 장착 가능 (Phase 3)
⬜ M4: 무한 던전 (Phase 4)
⬜ M5: 캐릭터 빌드 (Phase 5)
⬜ M6: 메타 진행 (Phase 6)
⬜ M7: 릴리스 준비 (Phase 7)
```

---

## Phase 1: 기반 구축 ✅

### 목표
플레이어가 간단한 던전을 이동할 수 있음

### 완료된 작업

#### 1. 프로젝트 설정 ✅
```bash
✅ package.json 생성
✅ vite.config.ts 설정
✅ tsconfig.json 설정
✅ .gitignore 설정
✅ 의존성 설치
   - React 18.2.0
   - TypeScript 5.3.3
   - Zustand 4.5.0
   - Immer 10.0.3
   - nanoid 5.0.4
   - rot-js 2.2.0
   - Vitest 1.1.3
```

#### 2. 타입 시스템 ✅
```typescript
✅ src/types/game-state.ts
   - GamePhase enum
   - GameMessage interface
   - GameState interface

✅ src/types/character.ts
   - Position interface
   - Stats interface
   - Character interface
   - getExperienceForLevel()
   - calculateDerivedStats()

✅ src/types/dungeon.ts
   - TileType enum
   - Tile interface
   - Enemy interface
   - Dungeon interface
   - isWalkable()
   - getEnemyAtPosition()
```

#### 3. 상태 관리 ✅
```typescript
✅ src/state/game-store.ts
   - GameState + GameActions
   - startNewGame()
   - movePlayer()
   - addMessage()
   - resetToMenu()
   - Zustand + Immer 미들웨어
```

#### 4. 게임 시스템 ✅
```typescript
✅ src/systems/character/character-factory.ts
   - createCharacter()

✅ src/data/test-dungeon.ts
   - createTestDungeon()
   - 하드코딩된 4개 방 + 복도

✅ src/utils/random.ts
   - SeededRandom 클래스
   - hashSeed()
   - next(), nextInt(), nextFloat()
   - choice(), weightedChoice()
   - rollPercentage(), shuffle()
```

#### 5. UI 컴포넌트 ✅
```typescript
✅ src/components/layout/GameLayout.tsx
   - 메인 레이아웃 컨테이너

✅ src/components/menus/MainMenu.tsx
   - 캐릭터 생성
   - 게임 시작

✅ src/components/dungeon/DungeonView.tsx
   - ASCII 던전 렌더링
   - 플레이어 (@)
   - 적 (G, R)
   - 벽 (#), 바닥 (.), 계단 (>)

✅ src/components/dungeon/MessageLog.tsx
   - 최근 10개 메시지 표시
   - 턴 번호
   - 메시지 타입별 색상

✅ src/components/character/CharacterSheet.tsx
   - 캐릭터 이름, 레벨
   - 체력/XP 바
   - 기본/파생 스탯
   - 컨트롤 힌트

✅ src/App.tsx
   - 키보드 입력 처리 (WASD, ESC)
   - 페이즈별 렌더링
```

#### 6. 테스트 ✅
```typescript
✅ src/utils/random.test.ts (22 tests)
✅ src/types/character.test.ts (11 tests)
✅ src/types/dungeon.test.ts (8 tests)
✅ src/systems/character/character-factory.test.ts (10 tests)

총 51 테스트 - 모두 통과 ✅
핵심 시스템 커버리지: 80%+
```

#### 7. 빌드 & 검증 ✅
```bash
✅ npm run test (모든 테스트 통과)
✅ npm run build (빌드 성공)
✅ npm run dev (개발 서버 실행)
```

### 결과물 ✅
- 플레이어가 WASD로 던전 이동 가능
- 벽 충돌 감지
- 적 충돌 시 메시지 표시 (전투는 Phase 2)
- 캐릭터 스탯 UI 표시
- 메시지 로그 동작

### 예상 시간: 8-12시간
### 실제 소요: ~10시간

---

## Phase 2: 전투 시스템

### 목표
기능적인 턴제 전투와 레벨링

### 예상 시간: 10-15시간

### 1. 타입 정의 (1-2h)

#### `src/types/combat.ts`
```typescript
export type CombatantId = string

export interface CombatState {
  enemies: Enemy[]
  turnOrder: CombatantId[]
  currentTurnIndex: number
  playerActionPending: boolean
}

export type CombatActionType = 'attack' | 'item' | 'flee'

export interface CombatAction {
  type: CombatActionType
  actorId: CombatantId
  targetId?: CombatantId
  itemId?: string
}

export interface DamageResult {
  damage: number
  isCritical: boolean
  isKill: boolean
  newHealth: number
}

export enum AIType {
  MELEE = 'melee',
  RANGED = 'ranged',
  CASTER = 'caster',
}
```

### 2. 전투 시스템 구현 (4-6h)

#### `src/systems/combat/damage-calculation.ts`
```typescript
export function calculateDamage(
  attacker: Character | Enemy,
  defender: Character | Enemy,
  rng: SeededRandom
): DamageResult {
  // 1. 기본 데미지
  const baseDamage = attacker.attack - defender.defense

  // 2. 크리티컬 확률 체크
  const isCritical = rng.next() < attacker.criticalChance

  // 3. 최종 데미지 계산
  let finalDamage = isCritical ? baseDamage * 2 : baseDamage
  finalDamage = Math.max(1, Math.floor(finalDamage))

  // 4. 적용
  const newHealth = Math.max(0, defender.health - finalDamage)
  const isKill = newHealth === 0

  return {
    damage: finalDamage,
    isCritical,
    isKill,
    newHealth,
  }
}
```

#### `src/systems/combat/turn-order.ts`
```typescript
export function calculateTurnOrder(
  character: Character,
  enemies: Enemy[],
  rng: SeededRandom
): CombatantId[] {
  const combatants: Array<{ id: string; initiative: number }> = []

  // 플레이어
  combatants.push({
    id: 'player',
    initiative: character.stats.dexterity + rng.nextInt(1, 10),
  })

  // 적들
  for (const enemy of enemies) {
    combatants.push({
      id: enemy.id,
      initiative: (enemy.dexterity || 10) + rng.nextInt(1, 10),
    })
  }

  // 내림차순 정렬
  return combatants
    .sort((a, b) => b.initiative - a.initiative)
    .map(c => c.id)
}

export function getNextTurn(
  turnOrder: CombatantId[],
  currentIndex: number
): number {
  return (currentIndex + 1) % turnOrder.length
}
```

#### `src/systems/combat/ai-behavior.ts`
```typescript
export function determineAIAction(
  enemy: Enemy,
  character: Character,
  otherEnemies: Enemy[]
): CombatAction {
  // Phase 2: 기본 근접 AI
  return {
    type: 'attack',
    actorId: enemy.id,
    targetId: 'player',
  }
}

// Phase 4+: 고급 AI
export function determineAdvancedAIAction(
  enemy: Enemy,
  character: Character,
  otherEnemies: Enemy[]
): CombatAction {
  // 체력 30% 이하면 도망
  if (enemy.health < enemy.maxHealth * 0.3) {
    return { type: 'flee', actorId: enemy.id }
  }

  // 기본 공격
  return {
    type: 'attack',
    actorId: enemy.id,
    targetId: 'player',
  }
}
```

#### `src/systems/combat/index.ts`
```typescript
export function processCombatAction(
  state: GameState,
  action: CombatAction,
  rng: SeededRandom
): void {
  const { combat, character } = state

  switch (action.type) {
    case 'attack': {
      const attacker = action.actorId === 'player'
        ? character
        : combat.enemies.find(e => e.id === action.actorId)

      const defender = action.targetId === 'player'
        ? character
        : combat.enemies.find(e => e.id === action.targetId)

      if (!attacker || !defender) return

      const result = calculateDamage(attacker, defender, rng)

      // 데미지 적용
      defender.health = result.newHealth

      // 메시지
      const attackerName = action.actorId === 'player' ? character.name : attacker.name
      const defenderName = action.targetId === 'player' ? character.name : defender.name

      state.messages.push({
        id: nanoid(),
        text: `${attackerName}이(가) ${defenderName}에게 ${result.damage} 데미지!${result.isCritical ? ' 크리티컬!' : ''}`,
        type: 'combat',
        turn: state.turn,
      })

      // 처치 확인
      if (result.isKill) {
        if (action.targetId === 'player') {
          // 플레이어 사망
          state.phase = GamePhase.DEATH
        } else {
          // 적 처치
          combat.enemies = combat.enemies.filter(e => e.id !== action.targetId)

          // XP 획득
          const xpGained = defender.experienceValue
          character.experience += xpGained

          state.messages.push({
            id: nanoid(),
            text: `${defender.name}을(를) 처치! ${xpGained} XP 획득`,
            type: 'success',
            turn: state.turn,
          })

          // 레벨업 확인
          if (character.experience >= character.experienceToNextLevel) {
            levelUp(character)
            state.messages.push({
              id: nanoid(),
              text: `레벨 업! 이제 레벨 ${character.level}`,
              type: 'success',
              turn: state.turn,
            })
          }

          // 전투 종료 확인
          if (combat.enemies.length === 0) {
            state.phase = GamePhase.EXPLORING
            state.combat = null
          }
        }
      }

      break
    }

    case 'flee': {
      // 50% 확률 성공
      if (rng.next() < 0.5) {
        state.phase = GamePhase.EXPLORING
        state.combat = null
        state.messages.push({
          id: nanoid(),
          text: '도망쳤다!',
          type: 'success',
          turn: state.turn,
        })
      } else {
        state.messages.push({
          id: nanoid(),
          text: '도망치는데 실패했다!',
          type: 'warning',
          turn: state.turn,
        })
      }
      break
    }
  }

  // 다음 턴
  combat.currentTurnIndex = getNextTurn(combat.turnOrder, combat.currentTurnIndex)
  combat.playerActionPending = combat.turnOrder[combat.currentTurnIndex] === 'player'
}
```

### 3. 레벨링 시스템 (2-3h)

#### `src/systems/character/leveling.ts`
```typescript
export function levelUp(character: Character): void {
  character.level += 1
  character.experience -= character.experienceToNextLevel
  character.experienceToNextLevel = getExperienceForLevel(character.level + 1)

  // 스탯 증가
  character.stats.strength += 2
  character.stats.dexterity += 2
  character.stats.vitality += 2
  character.stats.intelligence += 2

  // 파생 스탯 재계산
  Object.assign(character.stats, calculateDerivedStats(character.stats))

  // 체력 회복
  character.maxHealth = 100 + character.stats.vitality * 5
  character.health = character.maxHealth
}

export function gainExperience(character: Character, amount: number): boolean {
  character.experience += amount

  if (character.experience >= character.experienceToNextLevel) {
    levelUp(character)
    return true  // 레벨업 발생
  }

  return false
}
```

### 4. UI 컴포넌트 (2-3h)

#### `src/components/combat/CombatInterface.tsx`
```typescript
export function CombatInterface() {
  const combat = useGameStore(state => state.combat)
  const character = useGameStore(state => state.character)
  const performAction = useGameStore(state => state.performAction)

  if (!combat) return null

  const currentTurnId = combat.turnOrder[combat.currentTurnIndex]
  const isPlayerTurn = currentTurnId === 'player'

  const handleAttack = (enemyId: string) => {
    performAction({
      type: 'attack',
      actorId: 'player',
      targetId: enemyId,
    })
  }

  const handleFlee = () => {
    performAction({
      type: 'flee',
      actorId: 'player',
    })
  }

  return (
    <div className="combat-interface">
      <h2>⚔️ 전투 중!</h2>

      {/* 적 리스트 */}
      <div className="enemy-list">
        {combat.enemies.map((enemy) => (
          <div key={enemy.id} className="enemy-card">
            <h3>{enemy.name} (Lv {enemy.level || 1})</h3>
            <div className="health-bar">
              <div
                className="health-fill"
                style={{ width: `${(enemy.health / enemy.maxHealth) * 100}%` }}
              />
            </div>
            <div className="health-text">
              {enemy.health} / {enemy.maxHealth}
            </div>
            {isPlayerTurn && (
              <button onClick={() => handleAttack(enemy.id)}>
                공격
              </button>
            )}
          </div>
        ))}
      </div>

      {/* 행동 버튼 */}
      {isPlayerTurn && (
        <div className="action-buttons">
          <button onClick={handleFlee} className="flee-button">
            도망 (50%)
          </button>
        </div>
      )}

      {!isPlayerTurn && (
        <div className="enemy-turn-indicator">
          적의 턴...
        </div>
      )}
    </div>
  )
}
```

#### `src/components/menus/DeathScreen.tsx`
```typescript
export function DeathScreen() {
  const character = useGameStore(state => state.character)
  const turn = useGameStore(state => state.turn)
  const depth = useGameStore(state => state.dungeon.depth)
  const resetToMenu = useGameStore(state => state.resetToMenu)

  return (
    <div className="death-screen">
      <h1>💀 당신은 죽었습니다</h1>

      <div className="death-stats">
        <h2>{character.name}의 여정</h2>
        <div className="stat-row">
          <span>최종 레벨:</span>
          <span>{character.level}</span>
        </div>
        <div className="stat-row">
          <span>도달 깊이:</span>
          <span>{depth}층</span>
        </div>
        <div className="stat-row">
          <span>생존 턴:</span>
          <span>{turn}</span>
        </div>
      </div>

      <button onClick={resetToMenu} className="restart-button">
        메인 메뉴로
      </button>
    </div>
  )
}
```

### 5. 게임 스토어 업데이트 (1-2h)

#### `src/state/game-store.ts` 수정
```typescript
// 액션 추가
startCombat: (enemies: Enemy[]) => {
  set((state) => {
    const rng = new SeededRandom(state.seed + state.turn)

    state.combat = {
      enemies: [...enemies],
      turnOrder: calculateTurnOrder(state.character, enemies, rng),
      currentTurnIndex: 0,
      playerActionPending: true,
    }

    state.phase = GamePhase.COMBAT
  })
},

performAction: (action: CombatAction) => {
  set((state) => {
    const rng = new SeededRandom(state.seed + state.turn)
    processCombatAction(state, action, rng)

    // 적 턴 자동 진행
    if (!state.combat.playerActionPending) {
      processEnemyTurns(state, rng)
    }

    state.turn += 1
  })
},
```

### 6. 테스트 작성 (1-2h)

```typescript
// src/systems/combat/damage-calculation.test.ts
describe('calculateDamage', () => {
  it('should calculate basic damage', () => { /* ... */ })
  it('should handle critical hits', () => { /* ... */ })
  it('should ensure minimum 1 damage', () => { /* ... */ })
})

// src/systems/combat/turn-order.test.ts
describe('calculateTurnOrder', () => {
  it('should sort by initiative', () => { /* ... */ })
  it('should be deterministic with same seed', () => { /* ... */ })
})

// src/systems/character/leveling.test.ts
describe('levelUp', () => {
  it('should increase stats', () => { /* ... */ })
  it('should fully heal character', () => { /* ... */ })
})
```

### 검증 체크리스트
- [ ] 적과 충돌 시 전투 시작
- [ ] 턴 순서 올바르게 동작
- [ ] 플레이어가 적 공격 가능
- [ ] 적이 플레이어 공격
- [ ] 크리티컬 히트 발생
- [ ] 적 처치 시 XP 획득
- [ ] 레벨업 시 스탯 증가
- [ ] 플레이어 사망 시 죽음 화면
- [ ] 도망 기능 동작
- [ ] 전투 메시지 로그 표시

---

## Phase 3: 아이템 & 장비

### 목표
랜덤 아이템이 있는 전체 장비 시스템

### 예상 시간: 12-16시간

### 상세 계획
(구현 시 작성 예정)

### 검증 체크리스트
- [ ] 적 처치 시 아이템 드롭
- [ ] 아이템 픽업 가능
- [ ] 인벤토리 UI 동작
- [ ] 장비 슬롯 8개 표시
- [ ] 아이템 장착/해제
- [ ] 장비 변경 시 스탯 갱신
- [ ] 희귀도 색상 표시
- [ ] 접사 생성 동작
- [ ] 툴팁 표시

---

## Phase 4: 절차적 생성

### 목표
깊이가 있는 랜덤 던전

### 예상 시간: 10-14시간

### 상세 계획
(구현 시 작성 예정)

### 검증 체크리스트
- [ ] BSP 알고리즘으로 던전 생성
- [ ] 모든 방 연결됨
- [ ] 계단으로 다음 층 이동
- [ ] 깊이에 따라 적 강해짐
- [ ] 깊이에 따라 아이템 품질 증가
- [ ] FOV 시스템 동작
- [ ] 탐험된 영역 표시

---

## Phase 5: 스킬 시스템

### 목표
스킬 트리를 통한 캐릭터 빌드

### 예상 시간: 14-18시간

### 상세 계획
(구현 시 작성 예정)

### 검증 체크리스트
- [ ] 스킬 트리 UI 표시
- [ ] 레벨업 시 스킬 포인트 획득
- [ ] 스킬 언락 가능
- [ ] 액티브 스킬 전투에서 사용
- [ ] 패시브 스킬 스탯에 반영
- [ ] 스킬 의존성 동작
- [ ] 3가지 특화 경로 구현

---

## Phase 6: 메타 진행

### 목표
영구 업그레이드가 있는 영구 죽음

### 예상 시간: 10-14시간

### 상세 계획
(구현 시 작성 예정)

### 검증 체크리스트
- [ ] 적 처치 시 영혼 획득
- [ ] 영혼 죽어도 유지
- [ ] 업그레이드 상점 UI
- [ ] 업그레이드 구매 동작
- [ ] 업적 시스템 동작
- [ ] 통계 추적
- [ ] LocalStorage 저장/로드
- [ ] 죽음 시 메타 화폐 획득

---

## Phase 7: 완성도 & 밸런스

### 목표
30분 루프가 있는 플레이 가능한 MVP

### 예상 시간: 12-16시간

### 상세 계획
(구현 시 작성 예정)

### 검증 체크리스트
- [ ] 게임 밸런스 조정
- [ ] UI 폴리싱
- [ ] 튜토리얼/도움말
- [ ] 버그 수정
- [ ] 성능 최적화
- [ ] 80%+ 테스트 커버리지
- [ ] 프로덕션 빌드

---

## 검증 체크리스트

### 전체 게임 플로우 (E2E)

#### 1. 게임 시작
- [ ] 메인 메뉴 표시
- [ ] 캐릭터 이름 입력
- [ ] 게임 시작 버튼 동작

#### 2. 탐험
- [ ] WASD로 이동
- [ ] 벽 충돌 감지
- [ ] FOV 시스템 동작
- [ ] 메시지 로그 표시

#### 3. 전투
- [ ] 적과 충돌 시 전투 시작
- [ ] 턴제 전투 동작
- [ ] 데미지 계산 정확
- [ ] 적 AI 동작
- [ ] 전투 승리 시 XP 획득

#### 4. 레벨링
- [ ] XP 충분 시 레벨업
- [ ] 스탯 증가
- [ ] 스킬 포인트 획득
- [ ] 레벨업 알림

#### 5. 아이템
- [ ] 적 처치 시 드롭
- [ ] 픽업 가능
- [ ] 장비 장착
- [ ] 스탯 반영

#### 6. 던전 진행
- [ ] 계단 이동
- [ ] 새 던전 생성
- [ ] 깊이 증가
- [ ] 난이도 증가

#### 7. 스킬
- [ ] 스킬 트리 열기
- [ ] 스킬 언락
- [ ] 스킬 사용
- [ ] 효과 적용

#### 8. 죽음
- [ ] HP 0 시 죽음 화면
- [ ] 통계 표시
- [ ] 메타 화폐 획득
- [ ] 메인 메뉴 복귀

#### 9. 메타 진행
- [ ] 영혼 누적
- [ ] 업그레이드 구매
- [ ] 다음 런에 반영

### 성능 체크리스트
- [ ] 60 FPS 유지
- [ ] 번들 크기 < 500KB
- [ ] 초기 로딩 < 3초
- [ ] 메모리 누수 없음

### 품질 체크리스트
- [ ] TypeScript 에러 0개
- [ ] ESLint 경고 0개
- [ ] 테스트 커버리지 80%+
- [ ] 모든 브라우저 호환

---

**마지막 업데이트**: 2026-02-28
**현재 Phase**: Phase 1 완료, Phase 2 준비 중
**전체 진행도**: 14% (1/7 phases)
