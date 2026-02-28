# Roguelike Dungeon Game - 게임 디자인 문서

## 📋 목차

1. [게임 개요](#게임-개요)
2. [핵심 메커니즘](#핵심-메커니즘)
3. [전투 시스템](#전투-시스템)
4. [아이템 시스템](#아이템-시스템)
5. [캐릭터 진행](#캐릭터-진행)
6. [던전 생성](#던전-생성)
7. [메타 진행](#메타-진행)
8. [밸런싱](#밸런싱)
9. [UI/UX 디자인](#uiux-디자인)

---

## 게임 개요

### 장르
**로그라이크 던전 크롤러** (Text-based, Turn-based, Permadeath)

### 플레이 시간
- **단일 런**: 20-40분
- **메타 진행 세션**: 2-4시간
- **완전 완료**: 10-20시간

### 타겟 난이도
- **초반**: 쉬움 (메타 업그레이드 없이도 1-5층 도달 가능)
- **중반**: 보통 (10-15층, 빌드 최적화 필요)
- **후반**: 어려움 (20-25층, 완벽한 빌드 + 실력 필요)

---

## 핵심 메커니즘

### 1. 탐험 (Exploration)

#### 던전 구조
```
25개 층 (깊이 1-25)
├── 각 층은 절차적으로 생성
├── 5-10개 방
├── 연결된 복도
└── 계단 (다음 층으로)
```

#### 시야 시스템 (FOV)
- **시야 반경**: 5-8 타일
- **탐험된 타일**: 흐리게 표시 (방문했지만 현재 보이지 않음)
- **미탐험 타일**: 완전히 검은색
- **현재 시야**: 밝게 표시

#### 이동
- **WASD**: 4방향 이동 (상하좌우)
- **대각선**: 없음 (단순화)
- **턴 비용**: 이동 1칸 = 1턴

---

### 2. 전투 시스템

#### 전투 시작
```
플레이어가 적과 충돌
    ↓
게임 페이즈: EXPLORING → COMBAT
    ↓
턴제 전투 시작
    ↓
이니셔티브 계산 (민첩성 기반)
    ↓
턴 순서 결정
```

#### 턴 순서
```typescript
// 이니셔티브 공식
initiative = dexterity + random(1-10)

// 높은 이니셔티브가 먼저 행동
turnOrder = [combatants].sort((a, b) => b.initiative - a.initiative)
```

#### 기본 공격
```typescript
// 데미지 계산
baseDamage = attacker.attack - defender.defense
criticalHit = random() < attacker.criticalChance
finalDamage = criticalHit ? baseDamage * 2 : baseDamage
finalDamage = Math.max(1, finalDamage)  // 최소 1 데미지
```

#### 플레이어 행동
1. **공격** (Attack)
   - 타겟 적 선택
   - 데미지 계산 및 적용
   - 턴 종료

2. **스킬 사용** (Use Skill) - Phase 5+
   - 액티브 스킬 선택 (1-6)
   - 마나/쿨다운 확인
   - 스킬 효과 적용
   - 턴 종료

3. **아이템 사용** (Use Item) - Phase 3+
   - 포션/스크롤 선택
   - 효과 적용
   - 턴 종료

4. **도망** (Flee)
   - 50% 확률 성공
   - 실패 시 적이 무료 공격
   - 성공 시 전투 종료, EXPLORING으로

#### 적 AI

**기본 근접 AI** (Phase 2):
```typescript
if (canAttackPlayer) {
  attack(player)
} else {
  moveToward(player)
}
```

**고급 AI** (Phase 4+):
```typescript
if (health < maxHealth * 0.3 && hasHealingPotion) {
  useHealingPotion()
} else if (distanceToPlayer > 1 && hasRangedAttack) {
  rangedAttack(player)
} else if (distanceToPlayer === 1) {
  meleeAttack(player)
} else {
  moveToward(player)
}
```

#### 전투 종료
- **플레이어 승리**: 모든 적 처치 → XP 획득 → 아이템 드롭 → EXPLORING으로
- **플레이어 패배**: HP 0 → DEATH 페이즈 → 메타 화폐 획득 → 메인 메뉴

---

### 3. 아이템 시스템

#### 희귀도 티어

| 희귀도 | 확률 | 색상 | 접사 수 | 스탯 배율 |
|--------|------|------|---------|-----------|
| 커먼 (Common) | 60% | #aaa (회색) | 0 | 1.0x |
| 매직 (Magic) | 25% | #3b82f6 (파란색) | 1-2 | 1.2x |
| 레어 (Rare) | 12% | #eab308 (노란색) | 3-4 | 1.5x |
| 레전더리 (Legendary) | 3% | #f97316 (주황색) | 고정 유니크 | 2.0x |

#### 접사 시스템

**Prefix (접두사)** - 공격적 속성:
```typescript
{
  "Flaming": { fireDamage: 10-15 },
  "Heavy": { damagePercent: 5-10 },
  "Sharp": { criticalChance: 3-5 },
  "Quick": { attackSpeed: 10-15 },
  "Vampiric": { lifeSteal: 5-8 }
}
```

**Suffix (접미사)** - 방어적 속성:
```typescript
{
  "of the Bear": { health: 20-30 },
  "of Haste": { attackSpeed: 10-15 },
  "of Warding": { defense: 5-10 },
  "of Vitality": { healthRegen: 1-3 },
  "of Luck": { itemQuality: 5-10 }
}
```

#### 장비 슬롯

```
캐릭터
├── 무기 (Weapon) - 주 공격력
├── 방어구 (Armor) - 방어력
├── 투구 (Helmet) - 방어력 + 특수
├── 장갑 (Gloves) - 공격속도 + 크리티컬
├── 신발 (Boots) - 이동 + 회피
├── 목걸이 (Amulet) - 강력한 접사
├── 반지 1 (Ring) - 다양한 효과
└── 반지 2 (Ring) - 다양한 효과
```

#### 아이템 레벨 스케일링

```typescript
// 아이템 레벨 = 던전 깊이 + random(-2, 2)
itemLevel = dungeonDepth + random(-2, 2)

// 스탯 스케일링
baseStatValue = baseValue * (1 + itemLevel * 0.1)

// 예: 깊이 10에서 드롭된 무기
// itemLevel = 10 + random(-2, 2) = 8-12
// 공격력 = 10 * (1 + 10 * 0.1) = 10 * 2.0 = 20
```

#### 아이템 드롭

**드롭 확률** (적 처치 시):
- 커먼 아이템: 80%
- 매직 아이템: 15%
- 레어 아이템: 4%
- 레전더리 아이템: 1%

**보너스 드롭**:
- 보스 적: 2배 확률
- 엘리트 적: 1.5배 확률
- 첫 클리어 방: +10% 확률

---

### 4. 캐릭터 진행

#### 레벨링

**경험치 공식**:
```typescript
// 다음 레벨까지 필요한 XP
xpForLevel(level) = 100 * level^1.5

// 예시:
// Level 1 → 2: 100 XP
// Level 2 → 3: 282 XP
// Level 5 → 6: 1118 XP
// Level 10 → 11: 3162 XP
```

**레벨업 보상**:
```typescript
onLevelUp() {
  health = maxHealth  // 체력 완전 회복

  // 스탯 증가
  strength += 2
  dexterity += 2
  vitality += 2
  intelligence += 2

  // 스킬 포인트 획득
  skillPoints += 1

  // 파생 스탯 재계산
  recalculateDerivedStats()
}
```

#### 기본 스탯

| 스탯 | 효과 |
|------|------|
| **힘 (STR)** | 공격력 +2 per point |
| **민첩 (DEX)** | 공격력 +1, 방어력 +0.5, 크리티컬 +1%, 공격속도 +1% |
| **활력 (VIT)** | 최대 HP +5, 방어력 +1 |
| **지능 (INT)** | 마법 공격력 +2, 마나 +10 (Phase 5+) |

#### 파생 스탯

```typescript
// 공격력 = 힘 * 2 + 민첩 + 장비 보너스
attack = strength * 2 + dexterity + equipmentBonus

// 방어력 = 활력 + floor(민첩 / 2) + 장비 보너스
defense = vitality + floor(dexterity / 2) + equipmentBonus

// 크리티컬 확률 = 민첩 * 1% (최대 50%)
criticalChance = min(0.5, dexterity * 0.01)

// 공격 속도 = 1.0 + 민첩 * 1%
attackSpeed = 1.0 + dexterity * 0.01

// 최대 체력 = 100 + 활력 * 5 + 장비 보너스
maxHealth = 100 + vitality * 5 + equipmentBonus
```

---

### 5. 스킬 시스템 (Phase 5)

#### 스킬 트리 구조

```
        [시작]
        /  |  \
    전사  마법사  도적
    /      |      \
근접특화 원소마법 암살특화
생존력   광역딜  회피빌드
버프특화 디버프  빠른공격
```

#### 스킬 타입

**액티브 스킬** (Active Skills):
- 전투 중 사용 가능
- 쿨다운 또는 마나 비용
- 최대 6개 장착 가능 (1-6 키)

**패시브 스킬** (Passive Skills):
- 항상 활성화
- 스탯 보너스
- 무제한 획득 가능

#### 예시 스킬

**전사 - 액티브**:
```typescript
{
  name: "강타 (Power Strike)",
  type: "active",
  cooldown: 3,
  effect: "200% 데미지로 공격, 3턴 스턴",
  requirements: { level: 3 }
}

{
  name: "광폭화 (Berserk)",
  type: "active",
  cooldown: 5,
  effect: "5턴간 공격력 +50%, 받는 데미지 +25%",
  requirements: { level: 7, skills: ["Power Strike"] }
}
```

**전사 - 패시브**:
```typescript
{
  name: "갑옷 숙련 (Armor Mastery)",
  type: "passive",
  effect: { defensePercent: 15 },
  requirements: { level: 2 }
}

{
  name: "무기 숙련 (Weapon Mastery)",
  type: "passive",
  effect: { attackPercent: 10 },
  requirements: { level: 4 }
}
```

**마법사 - 액티브**:
```typescript
{
  name: "파이어볼 (Fireball)",
  type: "active",
  manaCost: 20,
  effect: "모든 적에게 30 화염 데미지",
  requirements: { level: 3 }
}

{
  name: "빙결 (Freeze)",
  type: "active",
  manaCost: 25,
  effect: "적 1명을 3턴 동결",
  requirements: { level: 5 }
}
```

**도적 - 액티브**:
```typescript
{
  name: "백스탭 (Backstab)",
  type: "active",
  cooldown: 2,
  effect: "300% 크리티컬 데미지로 공격",
  requirements: { level: 3 }
}

{
  name: "독 폭탄 (Poison Bomb)",
  type: "active",
  cooldown: 4,
  effect: "모든 적에게 5턴간 독 (턴당 5 데미지)",
  requirements: { level: 6 }
}
```

---

### 6. 던전 생성

#### BSP (Binary Space Partitioning) 알고리즘

```
1. 전체 공간으로 시작 (예: 50x50)
    ↓
2. 수평 또는 수직으로 분할
   (랜덤 선택, 최소 크기 보장)
    ↓
3. 각 하위 공간을 재귀적으로 분할
   (최소 크기에 도달할 때까지)
    ↓
4. 각 리프 공간에 방 생성
   (공간보다 약간 작게)
    ↓
5. 인접한 방들을 복도로 연결
   (L자형 복도)
    ↓
6. 적과 아이템 배치
```

#### 던전 파라미터

```typescript
interface DungeonParams {
  width: 80,          // 던전 너비
  height: 50,         // 던전 높이
  minRoomSize: 6,     // 최소 방 크기
  maxRoomSize: 12,    // 최대 방 크기
  roomCount: 8-12,    // 방 개수 (깊이에 따라)
  enemyDensity: 0.02  // 타일당 적 밀도 (깊이에 따라 증가)
}
```

#### 깊이별 스케일링

```typescript
// 적 스탯 스케일링
enemyHealth = baseHealth * (1 + depth * 0.15)
enemyAttack = baseAttack * (1 + depth * 0.1)
enemyDefense = baseDefense * (1 + depth * 0.08)

// 아이템 품질 스케일링
magicItemChance = 25% + depth * 1%
rareItemChance = 12% + depth * 0.5%
legendaryItemChance = 3% + depth * 0.2%

// 방 복잡도
roomCount = 8 + floor(depth / 3)
enemyDensity = 0.02 + depth * 0.001
```

#### 특수 방 타입 (Phase 4+)

```typescript
{
  "Treasure Room": {
    chance: 10%,
    enemies: 0,
    items: 3-5,
    itemQuality: +1 tier
  },

  "Boss Room": {
    chance: 100% (매 5층마다),
    enemies: 1 (보스),
    items: 1 (보장된 레어+),
    size: "large"
  },

  "Shrine Room": {
    chance: 15%,
    effect: "버프 또는 힐",
    enemies: 0
  },

  "Trap Room": {
    chance: 20%,
    enemies: 2x normal,
    traps: "스파이크, 독 가스 등"
  }
}
```

---

### 7. 메타 진행 (Phase 6)

#### 메타 화폐: 영혼 (Souls)

**획득 방법**:
```typescript
onEnemyKill(enemy) {
  souls = enemy.experienceValue * 0.5

  // 보너스
  if (enemy.isBoss) souls *= 2
  if (enemy.isElite) souls *= 1.5

  metaProgress.totalSouls += souls
}
```

**영혼 누적** (죽어도 유지):
```
런 1: 150 영혼 획득 → 총 150
런 2: 230 영혼 획득 → 총 380
런 3: 180 영혼 획득 → 총 560
...
```

#### 영구 업그레이드

```typescript
const permanentUpgrades = [
  {
    id: "xp_boost_1",
    name: "경험치 부스트 I",
    cost: 100,
    effect: { xpGain: 5 },  // +5%
    maxLevel: 5              // 최대 +25%
  },
  {
    id: "item_quality_1",
    name: "아이템 품질 I",
    cost: 150,
    effect: { itemQuality: 10 },  // +10%
    maxLevel: 3                    // 최대 +30%
  },
  {
    id: "starting_health",
    name: "시작 체력",
    cost: 80,
    effect: { startingHealth: 20 },
    maxLevel: 10                   // 최대 +200 HP
  },
  {
    id: "starting_level",
    name: "시작 레벨",
    cost: 500,
    effect: { startingLevel: 1 },
    maxLevel: 5                    // 최대 레벨 6 시작
  },
  {
    id: "soul_gain",
    name: "영혼 획득량",
    cost: 200,
    effect: { soulMultiplier: 10 },  // +10%
    maxLevel: 5                       // 최대 +50%
  }
]
```

#### 언락 가능 요소

```typescript
const unlockables = [
  {
    id: "class_warrior",
    name: "전사 클래스",
    cost: 300,
    effect: "높은 체력과 방어력으로 시작"
  },
  {
    id: "class_mage",
    name: "마법사 클래스",
    cost: 300,
    effect: "마나와 강력한 마법으로 시작"
  },
  {
    id: "class_rogue",
    name: "도적 클래스",
    cost: 300,
    effect: "높은 크리티컬과 회피로 시작"
  },
  {
    id: "starting_depth",
    name: "깊이 5 시작",
    cost: 1000,
    effect: "5층부터 시작 (더 나은 보상)"
  }
]
```

#### 업적 시스템

```typescript
const achievements = [
  {
    id: "first_death",
    name: "첫 죽음",
    description: "첫 번째 런 완료",
    reward: 50,  // 보너스 영혼
    condition: (stats) => stats.totalDeaths >= 1
  },
  {
    id: "depth_10",
    name: "심연 탐험가",
    description: "10층 도달",
    reward: 100,
    condition: (stats) => stats.maxDepth >= 10
  },
  {
    id: "kill_100",
    name: "학살자",
    description: "총 100마리 처치",
    reward: 150,
    condition: (stats) => stats.totalKills >= 100
  },
  {
    id: "legendary_item",
    name: "레전더리 획득",
    description: "첫 레전더리 아이템 획득",
    reward: 200,
    condition: (stats) => stats.legendariesFound >= 1
  },
  {
    id: "flawless_victory",
    name: "완벽한 승리",
    description: "데미지 받지 않고 전투 승리",
    reward: 100,
    condition: (stats) => stats.flawlessVictories >= 1
  }
]
```

---

## 밸런싱

### 난이도 곡선

```
깊이 1-5:   입문 (튜토리얼)
├── 약한 적
├── 관대한 드롭
└── 쉬운 전투

깊이 6-10:  초급
├── 보통 난이도 적
├── 빌드 중요해짐
└── 일부 엘리트 적

깊이 11-15: 중급
├── 강한 적
├── 좋은 장비 필요
└── 보스 등장

깊이 16-20: 고급
├── 매우 강한 적
├── 최적화된 빌드 필수
└── 레전더리 아이템 필요

깊이 21-25: 최종
├── 최고 난이도
├── 완벽한 빌드
└── 최종 보스
```

### 전투 밸런스

**플레이어 vs 일반 적** (같은 레벨):
- 플레이어: 3-4번 공격으로 처치
- 적: 5-7번 공격으로 플레이어 처치
- 결과: 플레이어 유리 (1:2 비율로 승리 가능)

**플레이어 vs 엘리트 적**:
- 플레이어: 6-8번 공격
- 엘리트: 3-5번 공격으로 플레이어 처치
- 결과: 도전적이지만 가능

**플레이어 vs 보스**:
- 플레이어: 15-20번 공격
- 보스: 4-6번 공격
- 결과: 포션/스킬 활용 필수

### 아이템 드롭 밸런스

**평균 던전 런** (15층 도달):
- 커먼 아이템: ~40개
- 매직 아이템: ~15개
- 레어 아이템: ~5개
- 레전더리 아이템: 0-2개

**플레이어 파워 증가**:
```
레벨 1 (시작): 공격 30, 방어 15, HP 150
레벨 5 (커먼 장비): 공격 55, 방어 35, HP 250
레벨 10 (매직 장비): 공격 95, 방어 60, HP 400
레벨 15 (레어 장비): 공격 150, 방어 95, HP 600
레벨 20 (레전더리): 공격 230, 방어 140, HP 850
```

### 경험치 밸런스

**레벨당 평균 전투 수**:
- Level 1→2: 4-5 전투
- Level 5→6: 8-10 전투
- Level 10→11: 15-20 전투
- Level 15→16: 25-30 전투

**던전 깊이별 예상 레벨**:
```
깊이 1-3:   레벨 1-3
깊이 4-7:   레벨 4-7
깊이 8-12:  레벨 8-12
깊이 13-18: 레벨 13-16
깊이 19-25: 레벨 17-20
```

---

## UI/UX 디자인

### 색상 팔레트

```css
/* 배경 */
--bg-dark: #0a0a0a       /* 메인 배경 */
--bg-medium: #1a1a1a     /* 패널 배경 */
--bg-light: #222         /* 호버 상태 */

/* 테두리 */
--border: #444           /* 기본 테두리 */
--border-light: #666     /* 강조 테두리 */

/* 텍스트 */
--text-primary: #fff     /* 주요 텍스트 */
--text-secondary: #ccc   /* 보조 텍스트 */
--text-muted: #999       /* 흐린 텍스트 */

/* 희귀도 */
--common: #aaa           /* 커먼 */
--magic: #3b82f6         /* 매직 */
--rare: #eab308          /* 레어 */
--legendary: #f97316     /* 레전더리 */

/* 상태 */
--health: #ef4444        /* 체력 */
--mana: #3b82f6          /* 마나 */
--xp: #2563eb            /* 경험치 */
--success: #4ade80       /* 성공 */
--warning: #fbbf24       /* 경고 */
--danger: #ef4444        /* 위험 */
```

### 레이아웃

```
┌─────────────────────────────────────────────────┐
│  ⚔️ ROGUELIKE DUNGEON ⚔️                         │ 헤더
├──────────────────────────┬──────────────────────┤
│                          │  [캐릭터 이름]        │
│                          │  Level: 5             │
│  던전 뷰 (ASCII)         │  Depth: 7             │
│  ##################      │  Turn: 123            │
│  #........#........#     │                       │
│  #...@....+........#     │  ■■■■■■■□□□ HP     │
│  #........#...G....#     │  ■■■■□□□□□□ XP     │
│  ##################      │                       │
│                          │  STR: 15  ATT: 45     │
│                          │  DEX: 12  DEF: 28     │
│                          │  VIT: 18  CRT: 12%    │
│                          │  INT: 10  SPD: 1.12x  │
├──────────────────────────┤                       │
│  [메시지 로그]            │  [컨트롤]             │
│  [123] 고블린 처치!       │  W - 북쪽             │
│  [122] 25 XP 획득         │  A - 서쪽             │
│  [121] 레어 아이템 획득!  │  S - 남쪽             │
│  [120] 공격 10 데미지     │  D - 동쪽             │
└──────────────────────────┴──────────────────────┘
```

### ASCII 타일셋

```
플레이어:  @  (노란색)
적:        G, R, D... (빨간색)
벽:        #  (회색)
바닥:      .  (연회색)
문:        +  (갈색)
계단(하):  >  (청록색)
계단(상):  <  (청록색)
아이템:    *  (희귀도 색상)
포션:      !  (초록색)
스크롤:    ?  (파란색)
금화:      $  (노란색)
```

### 인터랙션

**키보드 컨트롤**:
```
이동:        W, A, S, D
스킬:        1-6
인벤토리:    I
캐릭터:      C
스킬 트리:   K
메뉴:        ESC
확인:        Enter
취소:        ESC
```

**마우스 컨트롤** (선택사항):
- 클릭 이동 (던전)
- 아이템 드래그 앤 드롭 (인벤토리)
- 호버 툴팁 (아이템, 스킬)
- 버튼 클릭

### 피드백

**비주얼 피드백**:
- 데미지 숫자 (플로팅 텍스트)
- 크리티컬 히트 (빨간색, 큰 텍스트)
- 레벨업 (전체 화면 플래시)
- 아이템 획득 (반짝임 효과)

**사운드 피드백** (Phase 7, 선택사항):
- 공격 소리
- 크리티컬 히트 소리
- 레벨업 팡파레
- 죽음 효과음
- 배경 음악 (층별)

---

## 참고 자료

### 게임 디자인
- [Roguelike Design Patterns](http://www.roguebasin.com/)
- [Gamasutra: Designing Roguelikes](https://www.gamasutra.com/view/feature/131954/procedural_level_design.php)

### 밸런싱
- [Game Balance Concepts](https://gamebalanceconcepts.wordpress.com/)
- [Diablo II Item System Analysis](https://www.purediablo.com/diablo-2/)

---

**마지막 업데이트**: 2026-02-28
**버전**: 1.0.0
