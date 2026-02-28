# 던전 파밍 게임 - Quick Start Guide

## 시작하기

### 1. 의존성 설치
```bash
pnpm install
```

### 2. 서버 + 클라이언트 동시 실행
```bash
pnpm dev
```

이 명령어는 다음을 동시에 실행합니다:
- 🔧 서버: http://localhost:3000
- 🎮 클라이언트: http://localhost:5173

### 3. 개별 실행 (선택사항)

```bash
# 서버만 실행
pnpm dev:server

# 클라이언트만 실행
pnpm dev:client
```

## 프로젝트 구조

```
dungeon-farming-game/
├── packages/
│   ├── shared/         # 공유 타입 & 유틸리티
│   ├── client/         # React 프론트엔드 (포트 5173)
│   └── server/         # Express 백엔드 (포트 3000)
```

## 주요 명령어

### 빌드
```bash
pnpm build              # 전체 빌드
pnpm build:client       # 클라이언트만
pnpm build:server       # 서버만
```

### 테스트
```bash
pnpm test               # 전체 테스트
```

### 타입 체크
```bash
pnpm typecheck          # 전체 타입 체크
```

## API 엔드포인트

### 현재 구현됨
- `GET /health` - 서버 상태 확인

### Phase 2에서 구현 예정
- `POST /api/character` - 캐릭터 생성
- `GET /api/character/:id` - 캐릭터 조회
- `POST /api/dungeon/enter` - 던전 진입
- `POST /api/dungeon/step` - 던전 진행

## 데이터베이스

### 위치
- 개발: `packages/server/data/game.db`
- SQLite (sql.js 사용)

### 데이터베이스 확인
```bash
sqlite3 packages/server/data/game.db

# 테이블 목록
.tables

# 세션 확인
SELECT * FROM sessions;
```

## 트러블슈팅

### 포트가 이미 사용 중
```bash
# 포트 3000 사용 프로세스 종료
lsof -ti:3000 | xargs kill

# 포트 5173 사용 프로세스 종료
lsof -ti:5173 | xargs kill
```

### 데이터베이스 초기화
```bash
rm packages/server/data/game.db
pnpm dev:server
```

### 의존성 재설치
```bash
pnpm clean
rm -rf node_modules
pnpm install
```

## 개발 워크플로우

### 1. 기능 개발
```bash
# 서버 코드 수정 → tsx watch가 자동 재시작
# 클라이언트 코드 수정 → Vite HMR 자동 적용
```

### 2. 타입 공유
```typescript
// shared 패키지에서 타입 정의
// packages/shared/src/types/character.ts

export interface Character {
  id: string;
  name: string;
  level: number;
}
```

```typescript
// client/server에서 사용
import { Character } from '@game/shared/types/character';
```

### 3. 빌드 & 배포
```bash
# 프로덕션 빌드
pnpm build

# 프로덕션 서버 실행
cd packages/server
pnpm start
```

## 다음 단계

Phase 1 완료! 다음 구현 단계:
1. **Phase 2**: 세션 & 캐릭터 API
2. **Phase 3**: 저장/로드 시스템
3. **Phase 4**: 던전 시스템 서버 이전

자세한 내용은 `PHASE1_COMPLETE.md` 참고
