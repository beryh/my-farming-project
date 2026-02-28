# Roguelike Dungeon Game - 기술 명세서

## 📋 목차

1. [아키텍처 개요](#아키텍처-개요)
2. [상태 관리](#상태-관리)
3. [타입 시스템](#타입-시스템)
4. [게임 시스템](#게임-시스템)
5. [성능 최적화](#성능-최적화)
6. [테스팅 전략](#테스팅-전략)
7. [배포 전략](#배포-전략)

---

## 아키텍처 개요

### 전체 아키텍처

```
┌─────────────────────────────────────────────┐
│              React Components               │  표현 계층
│  (DungeonView, CharacterSheet, etc.)       │
├─────────────────────────────────────────────┤
│          Zustand + Immer Store              │  상태 계층
│  (game-store, ui-store, meta-store)        │
├─────────────────────────────────────────────┤
│            Game Systems                     │  로직 계층
│  (combat, dungeon-gen, item-gen, etc.)     │
├─────────────────────────────────────────────┤
│            Utilities & Data                 │  데이터 계층
│  (random, pathfinding, fov, constants)     │
└─────────────────────────────────────────────┘
```

### 설계 원칙

#### 1. 관심사의 분리 (Separation of Concerns)
```typescript
// ✅ 올바른 방법: 로직과 표현 분리
// systems/combat/damage-calculation.ts
export function calculateDamage(attacker: Character, defender: Character): DamageResult {
  // 순수 로직
}

// components/combat/CombatInterface.tsx
export function CombatInterface() {
  const handleAttack = () => {
    const damage = calculateDamage(character, enemy)  // 로직 사용
    // 렌더링만 담당
  }
}
```

#### 2. 불변성 (Immutability)
```typescript
// ❌ 잘못된 방법: 직접 변경
function movePlayer(state: GameState, direction: Direction) {
  state.character.position.x += dx  // 변경!
  return state
}

// ✅ 올바른 방법: 새 객체 반환 (Immer가 자동 처리)
set((state) => {
  state.character.position.x += dx  // Immer가 불변성 보장
})
```

#### 3. 타입 안정성 (Type Safety)
```typescript
// ✅ 모든 함수와 변수에 타입 명시
function generateItem(level: number, rarity: ItemRarity): Item {
  // 구현
}

// ❌ any 타입 사용 금지
function doSomething(data: any) {  // 절대 안됨!
  // ...
}
```

#### 4. 단일 책임 원칙 (Single Responsibility)
```typescript
// ✅ 각 파일/함수는 하나의 책임만
// item-generation/rarity-roller.ts
export function rollRarity(depth: number): ItemRarity {
  // 희귀도 결정만 담당
}

// item-generation/affix-generator.ts
export function generateAffixes(rarity: ItemRarity): Affix[] {
  // 접사 생성만 담당
}
```

---

## 상태 관리

### Zustand 스토어 구조

#### 1. game-store.ts (메인 게임 상태)

```typescript
interface GameState {
  // 상태
  phase: GamePhase
  character: Character
  dungeon: Dungeon
  combat: CombatState | null
  messages: GameMessage[]
  turn: number
  seed: string
  startedAt: number
}

interface GameActions {
  // 게임 관리
  startNewGame: (name: string, seed?: string) => void
  resetToMenu: () => void

  // 이동
  movePlayer: (direction: Direction) => void

  // 전투 (Phase 2)
  startCombat: (enemies: Enemy[]) => void
  endCombat: () => void
  performAction: (action: CombatAction) => void

  // 던전 (Phase 4)
  descendStairs: () => void
  generateNewDungeon: (depth: number) => void

  // 아이템 (Phase 3)
  pickupItem: (itemId: string) => void
  equipItem: (itemId: string, slot: EquipmentSlot) => void
  unequipItem: (slot: EquipmentSlot) => void

  // 스킬 (Phase 5)
  unlockSkill: (skillId: string) => void
  useSkill: (skillId: string, targetId?: string) => void

  // 유틸리티
  addMessage: (text: string, type: MessageType) => void
}

// Zustand 스토어 생성
export const useGameStore = create<GameState & GameActions>()(
  immer((set, get) => ({
    // 초기 상태
    phase: GamePhase.MENU,
    character: null,
    dungeon: null,
    combat: null,
    messages: [],
    turn: 0,
    seed: '',
    startedAt: 0,

    // 액션 구현
    startNewGame: (name, seed) => set((state) => {
      // Immer가 불변성 자동 처리
      const gameSeed = seed || nanoid()
      state.seed = gameSeed
      state.character = createCharacter(name, { x: 0, y: 0 })
      state.dungeon = generateDungeon(1, gameSeed)
      state.phase = GamePhase.EXPLORING
      state.turn = 0
      state.messages = []
      state.startedAt = Date.now()
    }),

    movePlayer: (direction) => set((state) => {
      // 이동 로직
      const newPos = calculateNewPosition(state.character.position, direction)

      if (!isWalkable(state.dungeon, newPos)) {
        state.messages.push(createMessage('벽에 부딪혔다!', 'info'))
        return
      }

      const enemy = getEnemyAtPosition(state.dungeon, newPos)
      if (enemy) {
        // 전투 시작
        state.combat = createCombatState([enemy])
        state.phase = GamePhase.COMBAT
        return
      }

      state.character.position = newPos
      state.turn += 1
    }),

    // ... 기타 액션들
  }))
)
```

#### 2. ui-store.ts (UI 상태)

```typescript
interface UIState {
  // 모달/패널
  isInventoryOpen: boolean
  isCharacterSheetOpen: boolean
  isSkillTreeOpen: boolean
  isSettingsOpen: boolean

  // 선택 상태
  selectedItemId: string | null
  hoveredTilePos: Position | null

  // 알림
  notifications: Notification[]
}

interface UIActions {
  toggleInventory: () => void
  toggleCharacterSheet: () => void
  toggleSkillTree: () => void
  selectItem: (id: string | null) => void
  addNotification: (notification: Notification) => void
  clearNotifications: () => void
}

export const useUIStore = create<UIState & UIActions>()(
  immer((set) => ({
    // 초기 상태
    isInventoryOpen: false,
    isCharacterSheetOpen: false,
    isSkillTreeOpen: false,
    isSettingsOpen: false,
    selectedItemId: null,
    hoveredTilePos: null,
    notifications: [],

    // 액션
    toggleInventory: () => set((state) => {
      state.isInventoryOpen = !state.isInventoryOpen
    }),
    // ... 기타 액션들
  }))
)
```

#### 3. meta-store.ts (영구 진행 상태)

```typescript
interface MetaState {
  // 메타 화폐
  totalSouls: number

  // 영구 업그레이드
  upgrades: Record<string, number>  // upgradeId -> level

  // 언락
  unlockedClasses: string[]
  unlockedStartingDepths: number[]

  // 업적
  achievements: Record<string, boolean>

  // 통계
  stats: {
    totalRuns: number
    totalDeaths: number
    totalKills: number
    maxDepth: number
    totalPlayTime: number
    legendariesFound: number
  }
}

interface MetaActions {
  addSouls: (amount: number) => void
  purchaseUpgrade: (upgradeId: string) => void
  unlockClass: (classId: string) => void
  completeAchievement: (achievementId: string) => void
  updateStats: (updates: Partial<MetaState['stats']>) => void
  save: () => void
  load: () => void
}

export const useMetaStore = create<MetaState & MetaActions>()(
  persist(
    immer((set, get) => ({
      // 초기 상태
      totalSouls: 0,
      upgrades: {},
      unlockedClasses: ['basic'],
      unlockedStartingDepths: [1],
      achievements: {},
      stats: {
        totalRuns: 0,
        totalDeaths: 0,
        totalKills: 0,
        maxDepth: 0,
        totalPlayTime: 0,
        legendariesFound: 0,
      },

      // 액션
      addSouls: (amount) => set((state) => {
        state.totalSouls += amount
      }),

      purchaseUpgrade: (upgradeId) => set((state) => {
        const upgrade = UPGRADES[upgradeId]
        const currentLevel = state.upgrades[upgradeId] || 0

        if (currentLevel >= upgrade.maxLevel) return
        if (state.totalSouls < upgrade.cost) return

        state.totalSouls -= upgrade.cost
        state.upgrades[upgradeId] = currentLevel + 1
      }),

      save: () => {
        // LocalStorage 자동 저장 (persist 미들웨어)
      },

      load: () => {
        // LocalStorage 자동 로드 (persist 미들웨어)
      },
    })),
    {
      name: 'roguelike-meta',  // LocalStorage 키
      version: 1,
    }
  )
)
```

### 상태 구독 최적화

```typescript
// ❌ 잘못된 방법: 전체 상태 구독
function MyComponent() {
  const state = useGameStore()  // 모든 변경에 리렌더링!
  return <div>{state.character.name}</div>
}

// ✅ 올바른 방법: 필요한 부분만 구독
function MyComponent() {
  const characterName = useGameStore(state => state.character.name)
  return <div>{characterName}</div>
}

// ✅ 여러 값 구독 (shallow 비교)
function MyComponent() {
  const { character, turn } = useGameStore(
    state => ({ character: state.character, turn: state.turn }),
    shallow
  )
  return <div>{character.name} - Turn {turn}</div>
}
```

---

## 타입 시스템

### 핵심 타입 정의

#### types/game-state.ts

```typescript
export enum GamePhase {
  MENU = 'menu',
  EXPLORING = 'exploring',
  COMBAT = 'combat',
  DEATH = 'death',
  VICTORY = 'victory',
}

export enum MessageType {
  INFO = 'info',
  SUCCESS = 'success',
  WARNING = 'warning',
  DANGER = 'danger',
  COMBAT = 'combat',
}

export interface GameMessage {
  id: string
  text: string
  type: MessageType
  turn: number
}

export interface GameState {
  phase: GamePhase
  character: Character
  dungeon: Dungeon
  combat: CombatState | null
  messages: GameMessage[]
  turn: number
  seed: string
  startedAt: number
}
```

#### types/character.ts

```typescript
export interface Position {
  x: number
  y: number
}

export interface Stats {
  // 기본 스탯
  strength: number
  dexterity: number
  vitality: number
  intelligence: number

  // 파생 스탯
  attack: number
  defense: number
  criticalChance: number
  attackSpeed: number
}

export interface Character {
  id: string
  name: string
  level: number
  experience: number
  experienceToNextLevel: number
  position: Position
  health: number
  maxHealth: number
  stats: Stats
  equipment?: Equipment  // Phase 3+
  inventory?: Item[]     // Phase 3+
  skills?: LearnedSkills // Phase 5+
}

// 헬퍼 함수
export function getExperienceForLevel(level: number): number {
  return Math.floor(100 * Math.pow(level, 1.5))
}

export function calculateDerivedStats(
  baseStats: Pick<Stats, 'strength' | 'dexterity' | 'vitality' | 'intelligence'>
): Stats {
  return {
    ...baseStats,
    attack: baseStats.strength * 2 + baseStats.dexterity,
    defense: baseStats.vitality + Math.floor(baseStats.dexterity / 2),
    criticalChance: Math.min(0.5, baseStats.dexterity * 0.01),
    attackSpeed: 1.0 + baseStats.dexterity * 0.01,
  }
}
```

#### types/dungeon.ts

```typescript
export enum TileType {
  WALL = 'wall',
  FLOOR = 'floor',
  DOOR = 'door',
  STAIRS_DOWN = 'stairs_down',
  STAIRS_UP = 'stairs_up',
}

export interface Tile {
  type: TileType
  explored: boolean
  visible: boolean
}

export interface Enemy {
  id: string
  name: string
  position: Position
  health: number
  maxHealth: number
  attack: number
  defense: number
  experienceValue: number
  level?: number
  aiType?: AIType  // Phase 2+
}

export interface Dungeon {
  depth: number
  width: number
  height: number
  tiles: Tile[][]
  enemies: Enemy[]
  spawnPosition: Position
  stairsDownPosition: Position | null
  items?: Item[]  // Phase 3+
}

// 헬퍼 함수
export function isWalkable(dungeon: Dungeon, pos: Position): boolean {
  if (pos.x < 0 || pos.x >= dungeon.width || pos.y < 0 || pos.y >= dungeon.height) {
    return false
  }
  return dungeon.tiles[pos.y][pos.x].type !== TileType.WALL
}

export function getEnemyAtPosition(dungeon: Dungeon, pos: Position): Enemy | null {
  return dungeon.enemies.find(e => e.position.x === pos.x && e.position.y === pos.y) || null
}
```

#### types/items.ts (Phase 3)

```typescript
export enum ItemRarity {
  COMMON = 'common',
  MAGIC = 'magic',
  RARE = 'rare',
  LEGENDARY = 'legendary',
}

export enum ItemType {
  WEAPON = 'weapon',
  ARMOR = 'armor',
  HELMET = 'helmet',
  GLOVES = 'gloves',
  BOOTS = 'boots',
  AMULET = 'amulet',
  RING = 'ring',
  POTION = 'potion',
  SCROLL = 'scroll',
}

export interface Affix {
  id: string
  name: string
  type: 'prefix' | 'suffix'
  stats: Record<string, number>
}

export interface Item {
  id: string
  name: string
  type: ItemType
  rarity: ItemRarity
  level: number
  baseStats: Record<string, number>
  affixes: Affix[]
}

export interface Equipment {
  weapon: Item | null
  armor: Item | null
  helmet: Item | null
  gloves: Item | null
  boots: Item | null
  amulet: Item | null
  ring1: Item | null
  ring2: Item | null
}
```

#### types/combat.ts (Phase 2)

```typescript
export type CombatantId = string

export interface CombatState {
  enemies: Enemy[]
  turnOrder: CombatantId[]
  currentTurnIndex: number
  playerActionPending: boolean
}

export type CombatActionType = 'attack' | 'skill' | 'item' | 'flee'

export interface CombatAction {
  type: CombatActionType
  actorId: CombatantId
  targetId?: CombatantId
  skillId?: string
  itemId?: string
}

export interface DamageResult {
  damage: number
  isCritical: boolean
  isKill: boolean
}
```

---

## 게임 시스템

### 1. 던전 생성 시스템 (Phase 4)

#### systems/dungeon-generation/bsp-generator.ts

```typescript
interface BSPNode {
  x: number
  y: number
  width: number
  height: number
  left?: BSPNode
  right?: BSPNode
  room?: Room
}

interface Room {
  x: number
  y: number
  width: number
  height: number
  center: Position
}

export function generateDungeonBSP(
  width: number,
  height: number,
  seed: string
): Dungeon {
  const rng = new SeededRandom(seed)

  // 1. BSP 트리 생성
  const root: BSPNode = {
    x: 0,
    y: 0,
    width,
    height,
  }

  splitNode(root, rng, 4)  // 4단계 깊이로 분할

  // 2. 각 리프 노드에 방 생성
  const rooms: Room[] = []
  createRooms(root, rng, rooms)

  // 3. 방들을 복도로 연결
  connectRooms(root, rng)

  // 4. 타일 배열 생성
  const tiles = createTiles(width, height, rooms)

  // 5. 적과 아이템 배치
  const enemies = populateEnemies(rooms, depth, rng)
  const items = populateItems(rooms, depth, rng)

  return {
    depth,
    width,
    height,
    tiles,
    enemies,
    items,
    spawnPosition: rooms[0].center,
    stairsDownPosition: rooms[rooms.length - 1].center,
  }
}

function splitNode(node: BSPNode, rng: SeededRandom, depth: number) {
  if (depth === 0) return

  const splitHorizontally = rng.next() > 0.5
  const splitPos = rng.nextInt(
    splitHorizontally ? node.height * 0.3 : node.width * 0.3,
    splitHorizontally ? node.height * 0.7 : node.width * 0.7
  )

  if (splitHorizontally) {
    node.left = {
      x: node.x,
      y: node.y,
      width: node.width,
      height: splitPos,
    }
    node.right = {
      x: node.x,
      y: node.y + splitPos,
      width: node.width,
      height: node.height - splitPos,
    }
  } else {
    node.left = {
      x: node.x,
      y: node.y,
      width: splitPos,
      height: node.height,
    }
    node.right = {
      x: node.x + splitPos,
      y: node.y,
      width: node.width - splitPos,
      height: node.height,
    }
  }

  splitNode(node.left, rng, depth - 1)
  splitNode(node.right, rng, depth - 1)
}
```

### 2. 아이템 생성 시스템 (Phase 3)

#### systems/item-generation/index.ts

```typescript
export function generateItem(
  level: number,
  rarity: ItemRarity,
  type: ItemType,
  rng: SeededRandom
): Item {
  const template = ITEM_TEMPLATES[type]

  // 1. 기본 스탯 계산 (레벨 스케일링)
  const baseStats = scaleStats(template.baseStats, level)

  // 2. 접사 생성
  const affixes = generateAffixes(rarity, level, rng)

  // 3. 이름 생성
  const name = generateItemName(template.name, affixes)

  return {
    id: nanoid(),
    name,
    type,
    rarity,
    level,
    baseStats,
    affixes,
  }
}

function scaleStats(
  baseStats: Record<string, number>,
  level: number
): Record<string, number> {
  const scaled: Record<string, number> = {}

  for (const [stat, value] of Object.entries(baseStats)) {
    scaled[stat] = Math.floor(value * (1 + level * 0.1))
  }

  return scaled
}
```

### 3. 전투 시스템 (Phase 2)

#### systems/combat/damage-calculation.ts

```typescript
export function calculateDamage(
  attacker: Character | Enemy,
  defender: Character | Enemy,
  rng: SeededRandom
): DamageResult {
  // 1. 기본 데미지
  const baseDamage = attacker.attack - defender.defense

  // 2. 크리티컬 체크
  const isCritical = rng.next() < attacker.criticalChance

  // 3. 최종 데미지
  let finalDamage = isCritical ? baseDamage * 2 : baseDamage
  finalDamage = Math.max(1, Math.floor(finalDamage))  // 최소 1 데미지

  // 4. 데미지 적용
  const newHealth = Math.max(0, defender.health - finalDamage)
  const isKill = newHealth === 0

  return {
    damage: finalDamage,
    isCritical,
    isKill,
  }
}
```

#### systems/combat/turn-order.ts

```typescript
export function calculateTurnOrder(
  character: Character,
  enemies: Enemy[],
  rng: SeededRandom
): CombatantId[] {
  const combatants: Array<{ id: string; initiative: number }> = []

  // 플레이어 이니셔티브
  combatants.push({
    id: 'player',
    initiative: character.stats.dexterity + rng.nextInt(1, 10),
  })

  // 적 이니셔티브
  for (const enemy of enemies) {
    combatants.push({
      id: enemy.id,
      initiative: enemy.dexterity + rng.nextInt(1, 10),
    })
  }

  // 이니셔티브 내림차순 정렬
  combatants.sort((a, b) => b.initiative - a.initiative)

  return combatants.map(c => c.id)
}
```

---

## 성능 최적화

### 1. React 최적화

```typescript
// React.memo로 불필요한 리렌더링 방지
export const DungeonView = React.memo(function DungeonView() {
  const dungeon = useGameStore(state => state.dungeon)
  // ...
})

// useMemo로 무거운 계산 메모이제이션
function CharacterSheet() {
  const character = useGameStore(state => state.character)

  const totalStats = useMemo(() => {
    return calculateTotalStats(character.stats, character.equipment)
  }, [character.stats, character.equipment])

  return <div>{/* ... */}</div>
}

// useCallback로 함수 레퍼런스 안정화
function InventoryPanel() {
  const equipItem = useGameStore(state => state.equipItem)

  const handleEquip = useCallback((itemId: string) => {
    equipItem(itemId)
  }, [equipItem])

  return <div>{/* ... */}</div>
}
```

### 2. 번들 크기 최적화

```typescript
// 코드 스플리팅 (React.lazy)
const SkillTree = React.lazy(() => import('./components/character/SkillTree'))
const UpgradeShop = React.lazy(() => import('./components/menus/UpgradeShop'))

function App() {
  return (
    <Suspense fallback={<Loading />}>
      <SkillTree />
    </Suspense>
  )
}
```

### 3. 렌더링 최적화

```typescript
// 가상 스크롤링 (큰 리스트용)
import { FixedSizeList } from 'react-window'

function InventoryList({ items }: { items: Item[] }) {
  const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => (
    <div style={style}>
      <ItemSlot item={items[index]} />
    </div>
  )

  return (
    <FixedSizeList
      height={600}
      itemCount={items.length}
      itemSize={50}
      width="100%"
    >
      {Row}
    </FixedSizeList>
  )
}
```

---

## 테스팅 전략

### 1. 단위 테스트

```typescript
// utils/random.test.ts
describe('SeededRandom', () => {
  it('should generate consistent sequence', () => {
    const rng1 = new SeededRandom('test')
    const rng2 = new SeededRandom('test')

    expect(rng1.next()).toBe(rng2.next())
  })

  it('should generate numbers between 0 and 1', () => {
    const rng = new SeededRandom('test')

    for (let i = 0; i < 100; i++) {
      const value = rng.next()
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThan(1)
    }
  })
})

// systems/combat/damage-calculation.test.ts
describe('calculateDamage', () => {
  it('should calculate basic damage', () => {
    const attacker = { attack: 30, criticalChance: 0 }
    const defender = { defense: 10, health: 100 }
    const rng = new SeededRandom('test')

    const result = calculateDamage(attacker, defender, rng)

    expect(result.damage).toBe(20)  // 30 - 10
    expect(result.isCritical).toBe(false)
  })

  it('should ensure minimum 1 damage', () => {
    const attacker = { attack: 5, criticalChance: 0 }
    const defender = { defense: 20, health: 100 }
    const rng = new SeededRandom('test')

    const result = calculateDamage(attacker, defender, rng)

    expect(result.damage).toBeGreaterThanOrEqual(1)
  })
})
```

### 2. 통합 테스트

```typescript
// systems/combat/combat-system.test.ts
describe('Combat System Integration', () => {
  it('should complete full combat flow', () => {
    const character = createCharacter('Hero', { x: 0, y: 0 })
    const enemy = createEnemy('Goblin', 1)
    const rng = new SeededRandom('test')

    // 전투 시작
    const combat = startCombat(character, [enemy], rng)
    expect(combat.turnOrder.length).toBe(2)

    // 플레이어 공격
    const action: CombatAction = {
      type: 'attack',
      actorId: 'player',
      targetId: enemy.id,
    }

    const result = processCombatAction(combat, action, rng)
    expect(result.damageDealt).toBeGreaterThan(0)

    // 전투 종료 확인
    if (result.isKill) {
      expect(combat.enemies.length).toBe(0)
    }
  })
})
```

### 3. E2E 테스트 (선택사항 - Phase 7)

```typescript
// tests/e2e/game-flow.spec.ts
import { test, expect } from '@playwright/test'

test('complete game run', async ({ page }) => {
  await page.goto('http://localhost:5173')

  // 메인 메뉴
  await expect(page.getByText('ROGUELIKE DUNGEON')).toBeVisible()

  // 캐릭터 생성
  await page.fill('[name="character-name"]', 'TestHero')
  await page.click('button:has-text("Start New Game")')

  // 게임 화면 확인
  await expect(page.locator('.dungeon-view')).toBeVisible()
  await expect(page.locator('.character-sheet')).toBeVisible()

  // 이동
  await page.keyboard.press('w')
  await page.keyboard.press('d')

  // 메시지 로그 확인
  await expect(page.locator('.message-log')).toContainText('Turn')
})
```

---

## 배포 전략

### 1. 빌드 최적화

```bash
# Production 빌드
npm run build

# 빌드 분석
npm run build -- --mode analyze

# 미리보기
npm run preview
```

### 2. 정적 호스팅

**Vercel 배포**:
```bash
# Vercel CLI 설치
npm i -g vercel

# 배포
vercel

# 프로덕션 배포
vercel --prod
```

**Netlify 배포**:
```toml
# netlify.toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### 3. 환경 변수

```typescript
// .env.production
VITE_API_URL=https://api.example.com
VITE_ANALYTICS_ID=GA-XXXXXXXXX

// 사용
const apiUrl = import.meta.env.VITE_API_URL
```

---

## 모니터링 & 에러 추적

### 에러 경계

```typescript
// components/ErrorBoundary.tsx
class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Game Error:', error, errorInfo)
    // Sentry 등에 리포트
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-screen">
          <h1>게임 오류 발생</h1>
          <p>게임을 다시 시작해주세요.</p>
          <button onClick={() => window.location.reload()}>
            재시작
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
```

---

**마지막 업데이트**: 2026-02-28
**버전**: 1.0.0
