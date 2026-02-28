# Roguelike Dungeon Game - 프로젝트 전체 개요

## 📋 목차

1. [프로젝트 개요](#프로젝트-개요)
2. [게임 컨셉](#게임-컨셉)
3. [핵심 기능](#핵심-기능)
4. [기술 스택](#기술-스택)
5. [프로젝트 구조](#프로젝트-구조)
6. [개발 로드맵](#개발-로드맵)
7. [현재 진행 상황](#현재-진행-상황)

---

## 프로젝트 개요

### 비전
전통적인 로그라이크 게임과 디아블로의 장점을 결합한 웹 기반 텍스트 던전 크롤러

### 목표
- **플레이 타임**: 30분 단위의 완결된 게임 루프
- **재플레이성**: 무한한 절차적 생성과 다양한 빌드
- **몰입감**: 간단하지만 깊이 있는 전략적 전투
- **성취감**: 영구 죽음과 메타 진행을 통한 장기 목표

### 대상 플레이어
- 전통적인 로그라이크 팬
- ARPG(디아블로 류) 팬
- 짧은 시간에 깊이 있는 게임을 즐기는 플레이어
- 웹 기반 인디 게임 애호가

---

## 게임 컨셉

### 핵심 게임플레이 루프 (30분)

```
캐릭터 생성
    ↓
던전 탐험 (10-15분)
    ↓
전투 & 아이템 수집 (10-15분)
    ↓
레벨업 & 스킬 획득 (5분)
    ↓
더 깊은 층으로 하강
    ↓
죽음 (영구 죽음)
    ↓
메타 화폐 획득
    ↓
영구 업그레이드 구매
    ↓
새로운 런 시작 (더 강해진 상태)
```

### 게임의 핵심 기둥

#### 1. 절차적 던전 생성
- **무한한 재플레이성**: 매번 다른 던전
- **BSP 알고리즘**: 자연스러운 방과 복도
- **난이도 스케일링**: 깊이에 따라 증가하는 도전
- **탐험 보상**: 숨겨진 방, 특별한 아이템

#### 2. 깊이 있는 아이템 시스템
- **희귀도 티어**: 커먼(60%) → 매직(25%) → 레어(12%) → 레전더리(3%)
- **랜덤 접사**: 수백 가지 조합 가능
- **장비 슬롯**: 무기, 방어구, 투구, 장갑, 신발, 목걸이, 반지×2
- **빌드 영향**: 스탯과 스킬에 시너지

#### 3. 전략적 턴제 전투
- **턴 순서**: 민첩성 기반 이니셔티브
- **스킬 시스템**: 액티브 스킬(최대 6개) + 패시브 스킬
- **적 AI**: 거리, 체력, 플레이어 상태에 따른 전략
- **크리티컬 & 회피**: RNG 요소로 긴장감

#### 4. 캐릭터 빌드
- **스킬 트리**: 전사/마법사/도적 3가지 특화
- **스탯 분배**: 힘/민첩/활력/지능
- **시너지**: 스킬과 장비의 조합
- **리스펙**: 메타 화폐로 재분배 가능

#### 5. 영구 죽음 + 메타 진행
- **페르마데스**: 죽으면 캐릭터와 던전 초기화
- **메타 화폐**: 처치한 적에게서 "영혼/정수" 획득
- **영구 업그레이드**: +5% XP, +10% 아이템 품질, +20 시작 HP 등
- **언락 요소**: 새 클래스, 특별 아이템, 던전 시작 층수
- **업적**: 마일스톤 달성 시 보너스

---

## 핵심 기능

### Phase 1: 기반 구축 ✅ (완료)
- [x] 기본 던전 탐험
- [x] WASD 이동
- [x] 충돌 감지
- [x] 캐릭터 시트
- [x] 메시지 로그
- [x] ASCII 렌더링

### Phase 2: 전투 시스템 (예정)
- [ ] 턴제 전투 시작
- [ ] 데미지 계산
- [ ] 적 AI (기본 근접)
- [ ] 경험치 & 레벨업
- [ ] 죽음 화면

### Phase 3: 아이템 & 장비 (예정)
- [ ] 아이템 생성 (희귀도, 접사)
- [ ] 인벤토리 UI
- [ ] 장비 슬롯
- [ ] 스탯 재계산
- [ ] 아이템 드롭

### Phase 4: 절차적 생성 (예정)
- [ ] BSP 던전 생성
- [ ] 층별 난이도 스케일링
- [ ] FOV (시야) 시스템
- [ ] 계단 & 깊이 진행

### Phase 5: 스킬 시스템 (예정)
- [ ] 스킬 트리
- [ ] 액티브 스킬 사용
- [ ] 패시브 스킬 효과
- [ ] 스킬 포인트 할당

### Phase 6: 메타 진행 (예정)
- [ ] 영구 화폐 시스템
- [ ] 업그레이드 상점
- [ ] 업적 시스템
- [ ] 저장/로드 (LocalStorage)

### Phase 7: 완성도 (예정)
- [ ] 게임 밸런스 조정
- [ ] UI 폴리싱
- [ ] 튜토리얼
- [ ] 성능 최적화

---

## 기술 스택

### 프론트엔드 프레임워크
```
React 18.2.0
├── 컴포넌트 기반 아키텍처
├── React Hooks로 상태 관리
└── 빠른 리렌더링 최적화
```

### 언어
```
TypeScript 5.3.3
├── 완전한 타입 안정성
├── 인터페이스 기반 설계
└── 컴파일 타임 에러 검출
```

### 상태 관리
```
Zustand 4.5.0 + Immer 10.0.3
├── 경량 (100 bytes gzipped)
├── 불변성 자동 처리 (Immer)
├── DevTools 지원
└── Redux 대비 90% 적은 보일러플레이트
```

### 빌드 도구
```
Vite 5.0.11
├── HMR (10-100x faster than CRA)
├── 번들 크기 최적화
├── ESM 기반 빠른 개발
└── Rollup 기반 프로덕션 빌드
```

### 테스팅
```
Vitest 1.1.3 + Testing Library
├── Vite 네이티브 통합
├── Jest 호환 API
├── 빠른 실행 속도
└── 80%+ 코드 커버리지 목표
```

### 유틸리티 라이브러리
```
├── rot-js 2.2.0         # 로그라이크 알고리즘 (던전 생성, FOV, A*)
├── nanoid 5.0.4         # 유니크 ID 생성
└── zod 3.22.4           # 런타임 검증 (저장/로드)
```

### 스타일링
```
CSS Modules + CSS Variables
├── 컴포넌트 단위 스타일
├── 다크 테마 중심
└── 모노스페이스 폰트 (ASCII 렌더링)
```

---

## 프로젝트 구조

```
myprj/
├── docs/                           # 📚 문서
│   ├── PROJECT_OVERVIEW.md         # 전체 개요 (이 파일)
│   ├── GAME_DESIGN.md              # 상세 게임 디자인
│   └── TECHNICAL_SPEC.md           # 기술 명세
│
├── src/
│   ├── types/                      # 🎯 TypeScript 타입 정의
│   │   ├── game-state.ts           # GameState, GamePhase, GameMessage
│   │   ├── character.ts            # Character, Stats, Position
│   │   ├── dungeon.ts              # Dungeon, Tile, Enemy
│   │   ├── items.ts                # Item, Rarity, Affix (Phase 3)
│   │   ├── combat.ts               # CombatState, CombatAction (Phase 2)
│   │   ├── skills.ts               # Skill, SkillTree (Phase 5)
│   │   └── meta-progression.ts     # MetaState, Achievement (Phase 6)
│   │
│   ├── state/                      # 🗄️ Zustand 상태 저장소
│   │   ├── game-store.ts           # 메인 게임 상태 + 액션
│   │   ├── ui-store.ts             # UI 상태 (모달, 메뉴) (Phase 3+)
│   │   └── meta-store.ts           # 영구 메타 진행 (Phase 6)
│   │
│   ├── systems/                    # ⚙️ 순수 게임 로직 함수
│   │   ├── dungeon-generation/
│   │   │   ├── bsp-generator.ts    # BSP 알고리즘 (Phase 4)
│   │   │   ├── room-connector.ts   # 복도 생성 (Phase 4)
│   │   │   └── population.ts       # 적/아이템 배치 (Phase 4)
│   │   ├── item-generation/
│   │   │   ├── rarity-roller.ts    # 희귀도 결정 (Phase 3)
│   │   │   ├── affix-generator.ts  # 접사 생성 (Phase 3)
│   │   │   └── item-templates.ts   # 기본 아이템 (Phase 3)
│   │   ├── combat/
│   │   │   ├── damage-calculation.ts # 데미지 공식 (Phase 2)
│   │   │   ├── turn-order.ts       # 이니셔티브 시스템 (Phase 2)
│   │   │   ├── ai-behavior.ts      # 적 AI (Phase 2)
│   │   │   └── skill-effects.ts    # 스킬 효과 (Phase 5)
│   │   ├── character/
│   │   │   ├── character-factory.ts # 캐릭터 생성 ✅
│   │   │   ├── leveling.ts         # 레벨업 로직 (Phase 2)
│   │   │   ├── stats-calculation.ts # 스탯 집계 (Phase 3)
│   │   │   └── skill-tree.ts       # 스킬 진행 (Phase 5)
│   │   └── progression/
│   │       ├── meta-progression.ts # 메타 로직 (Phase 6)
│   │       ├── death-handler.ts    # 죽음 처리 (Phase 6)
│   │       └── achievements.ts     # 업적 추적 (Phase 6)
│   │
│   ├── components/                 # 🎨 React UI 컴포넌트
│   │   ├── dungeon/
│   │   │   ├── DungeonView.tsx     # ASCII 던전 렌더링 ✅
│   │   │   └── MessageLog.tsx      # 메시지 로그 ✅
│   │   ├── character/
│   │   │   ├── CharacterSheet.tsx  # 캐릭터 스탯 ✅
│   │   │   ├── InventoryPanel.tsx  # 인벤토리 (Phase 3)
│   │   │   └── SkillTree.tsx       # 스킬 트리 (Phase 5)
│   │   ├── combat/
│   │   │   └── CombatInterface.tsx # 전투 UI (Phase 2)
│   │   ├── menus/
│   │   │   ├── MainMenu.tsx        # 메인 메뉴 ✅
│   │   │   ├── DeathScreen.tsx     # 죽음 화면 (Phase 2)
│   │   │   └── UpgradeShop.tsx     # 업그레이드 상점 (Phase 6)
│   │   └── layout/
│   │       └── GameLayout.tsx      # 메인 레이아웃 ✅
│   │
│   ├── utils/                      # 🛠️ 공유 유틸리티
│   │   ├── random.ts               # Seeded RNG ✅
│   │   ├── pathfinding.ts          # A* 길찾기 (Phase 4)
│   │   └── fov.ts                  # 시야 계산 (Phase 4)
│   │
│   ├── data/                       # 📊 게임 데이터
│   │   ├── test-dungeon.ts         # 테스트 던전 ✅
│   │   ├── skills.ts               # 스킬 정의 (Phase 5)
│   │   ├── item-templates.ts       # 아이템 템플릿 (Phase 3)
│   │   └── enemy-templates.ts      # 적 템플릿 (Phase 2)
│   │
│   ├── hooks/                      # 🪝 커스텀 React Hooks
│   │   ├── useLocalStorage.ts      # 저장/로드 (Phase 6)
│   │   └── useKeyboard.ts          # 키보드 입력 (Phase 2+)
│   │
│   ├── App.tsx                     # 🏠 루트 컴포넌트 ✅
│   ├── main.tsx                    # 🚀 앱 엔트리 포인트 ✅
│   └── index.css                   # 🎨 글로벌 스타일 ✅
│
├── tests/                          # 🧪 테스트 (*.test.ts와 분리)
│   └── (통합 테스트 추가 예정)
│
├── public/                         # 📦 정적 자산
│   └── (이미지, 아이콘 등)
│
├── package.json                    # 📦 의존성 & 스크립트 ✅
├── tsconfig.json                   # ⚙️ TypeScript 설정 ✅
├── vite.config.ts                  # ⚙️ Vite 설정 ✅
└── README.md                       # 📖 프로젝트 README ✅

✅ = 구현 완료 (Phase 1)
```

### 설계 원칙

#### 1. 불변성 우선 (Immutability First)
```typescript
// ❌ 잘못된 방법: 직접 변경
state.character.health = newHealth

// ✅ 올바른 방법: 새 객체 생성 (Immer가 자동 처리)
set((state) => {
  state.character.health = newHealth  // Immer가 불변성 보장
})
```

#### 2. 도메인 주도 구조 (Domain-Driven Organization)
- 기술 계층(controllers, services)이 아닌 **기능/도메인**으로 그룹화
- 각 시스템은 독립적이고 테스트 가능

#### 3. 순수 시스템 함수 (Pure System Functions)
```typescript
// 상태를 받아서 새 상태를 반환 (부작용 없음)
function calculateDamage(
  attacker: Character,
  defender: Character
): DamageResult {
  // 순수 함수: 같은 입력 → 같은 출력
  return { damage, isCritical }
}
```

#### 4. 얇은 컴포넌트 (Thin Components)
```typescript
// 컴포넌트는 표현만, 로직은 시스템 함수에 위임
function DungeonView() {
  const dungeon = useGameStore(state => state.dungeon)
  return <div>{renderDungeon(dungeon)}</div>
}
```

#### 5. 작은 파일 (Small Files)
- 200-400줄 일반적, 800줄 최대
- 큰 파일은 여러 개로 분리

---

## 개발 로드맵

### 전체 타임라인: 7주 (76-105시간)

#### Week 1: Phase 1 - 기반 구축 ✅ **[완료]**
**목표**: 기본 던전 탐험

**완료된 작업**:
- ✅ Vite + React + TypeScript 프로젝트 설정
- ✅ 의존성 설치 (Zustand, Immer, nanoid, rot-js)
- ✅ 기본 타입 정의 (character, dungeon, game-state)
- ✅ 하드코딩된 테스트 던전
- ✅ DungeonView 컴포넌트 (ASCII 렌더링)
- ✅ WASD 키보드 이동
- ✅ 충돌 감지
- ✅ 51개 단위 테스트 (모두 통과)
- ✅ 빌드 성공

**결과물**: 플레이어가 간단한 던전을 이동할 수 있음

**소요 시간**: 8-12시간 (예상) → **실제: ~10시간**

---

#### Week 2: Phase 2 - 전투 시스템
**목표**: 턴제 전투 루프

**핵심 작업**:
1. Combat 타입 정의
   - `CombatState`, `CombatAction`, `DamageResult`
2. 전투 시작 트리거
   - 적과 충돌 시 GamePhase.COMBAT으로 전환
3. 턴 순서 시스템
   - 이니셔티브 계산 (민첩성 기반)
   - 턴 큐 관리
4. 기본 공격 데미지 계산
   - 공격력 - 방어력 공식
   - 크리티컬 히트 (확률 기반)
   - 최소 1 데미지 보장
5. 간단한 적 AI
   - 기본 근접 공격
   - 타겟 선택 (항상 플레이어)
6. CombatInterface 컴포넌트
   - 적 상태 표시
   - 행동 버튼 (공격, 도망)
   - 전투 로그
7. XP와 레벨업
   - 적 처치 시 경험치 획득
   - 레벨업 시 스탯 증가
   - 레벨업 알림
8. 죽음 화면
   - 런 통계 (턴 수, 처치 수, 도달 깊이)
   - 재시작 버튼

**결과물**: 기능적인 턴제 전투와 레벨링

**예상 시간**: 10-15시간

---

#### Week 3: Phase 3 - 아이템 & 장비
**목표**: 랜덤 아이템이 있는 전체 장비 시스템

**핵심 작업**:
1. Item 타입 정의
   - `Item`, `ItemRarity`, `Affix`, `Equipment`
2. 아이템 생성 시스템
   - 희귀도 롤 (가중치 기반)
   - 접사 생성 (prefix + suffix)
   - 레벨별 스탯 스케일링
3. InventoryPanel UI
   - 그리드 레이아웃
   - 아이템 슬롯
   - 드래그 앤 드롭 (선택사항)
4. 장비 슬롯 UI
   - 8개 슬롯 (무기, 방어구, 투구, 장갑, 신발, 목걸이, 반지×2)
   - 장착/해제 로직
5. 스탯 재계산
   - 장비에서 스탯 집계
   - 파생 스탯 계산 (공격력, 방어력 등)
6. 적의 아이템 드롭
   - 처치 시 확률적 드롭
   - 깊이 기반 품질 증가
7. 아이템 획득
   - 바닥에서 아이템 픽업
   - 인벤토리 추가
8. 툴팁 시스템
   - 호버 시 아이템 상세 정보
   - 스탯 비교

**결과물**: 랜덤 아이템이 있는 전체 장비 시스템

**예상 시간**: 12-16시간

---

#### Week 4: Phase 4 - 절차적 생성
**목표**: 깊이가 있는 랜덤 던전

**핵심 작업**:
1. BSP 던전 생성기
   - 공간을 재귀적으로 분할
   - 각 리프에 방 배치
2. 방 연결 알고리즘
   - L자형 복도
   - 모든 방 연결 보장
3. 적 배치
   - 깊이별 스케일링 (더 깊을수록 강함)
   - 방당 적 밀도
4. 아이템 배치
   - 깊이별 더 나은 아이템
   - 보물 방 (선택사항)
5. 아래층으로 내려가는 계단
   - 계단 타일
   - 상호작용으로 다음 층 생성
6. 깊이 카운터
   - UI에 현재 깊이 표시
7. 난이도 스케일링
   - 적 스탯 증가
   - 아이템 품질 증가
8. FOV 구현
   - rot-js FOV 알고리즘
   - 근처 타일만 보임
   - 탐험된 영역은 흐림

**결과물**: 런마다 유니크한 던전, 깊이 진행

**예상 시간**: 10-14시간

---

#### Week 5: Phase 5 - 스킬 시스템
**목표**: 스킬 트리를 통한 캐릭터 빌드

**핵심 작업**:
1. Skill 타입 정의
   - `Skill`, `SkillTree`, `SkillNode`
2. 스킬 트리 데이터 구조
   - 3가지 특화 경로 (전사, 마법사, 도적)
   - 노드 의존성
   - 레벨당 스킬 포인트
3. 전투에서 액티브 스킬 사용
   - 스킬 핫바 (1-6 키)
   - 쿨다운/비용 시스템
   - 스킬 효과 적용
4. 패시브 스킬 효과
   - 영구 스탯 보너스
   - 스탯 계산에 통합
5. SkillTree 컴포넌트
   - 시각적 트리 레이아웃
   - 언락/잠금 상태
   - 도구 설명
6. 스킬 포인트 할당
   - 레벨업 시 포인트 획득
   - 노드에 클릭하여 할당
7. 스킬 요구사항/의존성
   - 이전 노드 먼저 언락 필요
   - 최소 레벨 요구사항
8. 6-8개 스타터 스킬
   - 각 클래스별 2-3개
   - 밸런스된 능력

**결과물**: 스킬 트리 UI가 있는 기능적인 스킬 시스템

**예상 시간**: 14-18시간

---

#### Week 6: Phase 6 - 메타 진행
**목표**: 영구 업그레이드가 있는 영구 죽음

**핵심 작업**:
1. 메타 진행 타입
   - `MetaState`, `PermanentUpgrade`, `Achievement`
2. LocalStorage 저장/로드
   - 메타 상태 직렬화
   - Zod 스키마 검증
   - 버전 관리
3. 영구 언락
   - 새 시작 클래스
   - 던전 깊이 옵션
   - 특별 아이템 언락
4. 업적 시스템
   - 마일스톤 추적
   - 업적 완료 시 보너스
5. 메타 화폐 (영혼/정수)
   - 처치 시 획득
   - 죽음 시 유지
6. 영구 업그레이드 상점
   - 메타 화폐로 업그레이드 구매
   - +5% XP, +10% 아이템 품질 등
7. 통계 추적
   - 총 처치 수, 깊이, 플레이 타임
   - 통계 화면
8. 죽음 리캡 개선
   - 런 하이라이트
   - 획득한 메타 화폐
   - 사망 원인

**결과물**: 업그레이드를 위한 메타 화폐를 주는 죽음

**예상 시간**: 10-14시간

---

#### Week 7: Phase 7 - 완성도 & 밸런스
**목표**: 30분 루프가 있는 플레이 가능한 MVP

**핵심 작업**:
1. 게임 밸런스 조정
   - 적 스탯 튜닝
   - 아이템 드롭률
   - XP 커브
   - 스킬 밸런스
2. UI 완성도와 스타일
   - 애니메이션 (CSS 전환)
   - 색상 테마 개선
   - 레이아웃 반응형
3. 튜토리얼/도움말 화면
   - 첫 플레이 가이드
   - 컨트롤 참조
   - 게임 메커니즘 설명
4. 저장/로드 개선
   - 자동 저장
   - 다중 슬롯 (선택사항)
   - 세이브 무결성 검사
5. 버그 수정
   - 엣지 케이스 처리
   - 에러 경계
   - 크래시 복구
6. 성능 최적화
   - React.memo로 불필요한 리렌더링 방지
   - 큰 리스트 가상화
   - 번들 크기 최적화
7. 테스팅
   - 80%+ 커버리지 목표
   - E2E 테스트 (선택사항)
   - 플레이 테스트

**결과물**: 완성도 있는 게임 루프가 있는 완성된 플레이 가능한 게임

**예상 시간**: 12-16시간

---

### 총 예상 시간: 76-105시간 (7주)

---

## 현재 진행 상황

### ✅ Phase 1 완료 (Week 1)

**구현된 기능**:
- ✅ 프로젝트 설정 완료
- ✅ 타입 시스템 구축
- ✅ Zustand 게임 스토어
- ✅ ASCII 던전 렌더링
- ✅ WASD 이동
- ✅ 충돌 감지
- ✅ 캐릭터 시트 UI
- ✅ 메시지 로그
- ✅ 메인 메뉴
- ✅ 51개 단위 테스트 (통과)

**프로젝트 통계**:
- **생성된 파일**: 35+
- **코드 라인**: ~2,500
- **테스트 커버리지**: 핵심 시스템 80%+
- **빌드 시간**: <400ms
- **모든 테스트 통과**: ✅

**다음 단계**: Phase 2 - 전투 시스템 구현

---

## 참고 자료

### 영감을 받은 게임
- **NetHack** - 전통적인 로그라이크 메커니즘
- **Dungeon Crawl Stone Soup** - 현대적인 로그라이크 디자인
- **Diablo II** - 아이템 시스템과 빌드 다양성
- **Hades** - 메타 진행과 런 구조
- **Slay the Spire** - 로그라이트 진행

### 기술 참고
- [rot-js 문서](http://ondras.github.io/rot.js/hp/)
- [Zustand 가이드](https://docs.pmnd.rs/zustand)
- [Roguelike 개발 가이드](http://www.roguebasin.com/)

---

## 라이선스

MIT License

---

**마지막 업데이트**: 2026-02-28
**작성자**: Claude Code + User
**버전**: 1.0.0 (Phase 1 완료)
