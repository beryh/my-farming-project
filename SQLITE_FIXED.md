# SQLite 문제 해결 완료 ✅

## 문제 원인

**better-sqlite3@9.6.0**의 네이티브 바인딩이 **Node.js v23.6.0**과 호환되지 않음
- 에러: `libtool: file is not an object file`
- node-gyp 빌드 실패

## 해결 방법

**better-sqlite3** → **sql.js** (WASM 기반) 전환

### sql.js 장점
- ✅ 네이티브 컴파일 불필요 (100% JavaScript/WASM)
- ✅ 모든 Node.js 버전 호환
- ✅ 크로스 플랫폼 (Windows, macOS, Linux)
- ✅ 브라우저에서도 실행 가능

### 단점
- 약간의 성능 저하 (네이티브 대비)
- 메모리 기반 + 수동 파일 저장 필요

## 변경 사항

### 1. 패키지 변경
```bash
# 제거
pnpm --filter @game/server remove better-sqlite3 @types/better-sqlite3

# 설치
pnpm --filter @game/server add sql.js
```

### 2. DB 클라이언트 수정 (`packages/server/src/db/client.ts`)

**주요 변경점:**
- `initDatabase()` → async 함수로 변경
- WASM 초기화: `initSqlJs()` 호출
- 파일 기반 영속성: `saveDatabase()` 함수 추가
- 자동 저장: 10초마다 디스크에 저장 (개발 환경)

**API 변경:**
```typescript
// Before (better-sqlite3)
db.prepare('SELECT * FROM users WHERE id = ?').get(id)
db.prepare('INSERT INTO users (id, name) VALUES (?, ?)').run(id, name)

// After (sql.js)
db.exec('SELECT * FROM users WHERE id = ?', [id])
db.run('INSERT INTO users (id, name) VALUES (?, ?)', [id, name])
```

### 3. 서버 엔트리 수정 (`packages/server/src/server.ts`)

```typescript
// async initDatabase 대응
await initDatabase();

// Graceful shutdown에 stopAutoSave() 추가
process.on('SIGINT', () => {
  stopAutoSave();
  closeDatabase();
});
```

### 4. 인증 미들웨어 수정 (`packages/server/src/middleware/auth.ts`)

```typescript
// Before
const session = db.prepare('SELECT * FROM sessions WHERE id = ?').get(sessionId);

// After
const result = db.exec('SELECT * FROM sessions WHERE id = ?', [sessionId]);
if (result.length > 0 && result[0].values.length > 0) {
  // 세션 존재
}
```

### 5. TypeScript 타입 정의 추가

`packages/server/src/types/sql.js.d.ts` 생성
- sql.js에 공식 타입 정의가 없어서 직접 작성

## 테스트 결과

### ✅ 서버 시작 성공
```bash
$ pnpm --filter @game/server dev

✓ Database initialized at: /Users/hochabya/projects/myprj/packages/server/data/game.db
✓ Server running on http://localhost:3000
✓ Environment: development
```

### ✅ Health Check 정상
```bash
$ curl http://localhost:3000/health
{
  "status": "ok",
  "timestamp": "2026-02-28T09:32:47.275Z"
}
```

### ✅ 세션 쿠키 생성
```
Set-Cookie: session_id=vOTaPWTFyywU8P0s3vepK; Max-Age=86400; Path=/; HttpOnly; SameSite=Lax
```

### ✅ 데이터베이스 파일 생성
```bash
$ ls -lh packages/server/data/
-rw-r--r--  1 user  staff  60K Feb 28 18:32 game.db
```

### ✅ 세션 데이터 저장 확인
```bash
$ sqlite3 packages/server/data/game.db "SELECT COUNT(*) FROM sessions;"
2
```

## 성능 고려사항

### sql.js 특징
- **메모리 기반**: 모든 데이터를 메모리에 로드
- **수동 저장**: `saveDatabase()` 호출 시 파일에 쓰기
- **자동 저장 주기**:
  - 개발: 10초마다
  - 프로덕션: 30초마다

### 최적화 방안 (추후)
1. 쓰기 작업 후 즉시 저장 (중요 데이터)
2. 읽기 전용 작업은 저장 불필요
3. Graceful shutdown 시 최종 저장

## 다음 단계

SQLite 문제가 해결되었으므로 **Phase 2: 세션 & 캐릭터 API** 구현을 시작할 수 있습니다.

### Phase 2 작업 내용
1. **POST /api/character** - 캐릭터 생성
2. **GET /api/character/:id** - 캐릭터 조회
3. 클라이언트 API 레이어 구현
4. Zustand → API 호출 전환

## 명령어 요약

```bash
# 서버 실행
pnpm dev:server

# 서버 + 클라이언트 동시 실행
pnpm dev

# 데이터베이스 확인
sqlite3 packages/server/data/game.db
> .tables
> SELECT * FROM sessions;
```

## 파일 구조

```
packages/server/
├── data/
│   └── game.db                    # SQLite 데이터베이스 (자동 생성)
├── src/
│   ├── db/
│   │   ├── client.ts              # ✅ sql.js 클라이언트
│   │   └── schema.ts              # 테이블 스키마
│   ├── middleware/
│   │   └── auth.ts                # ✅ sql.js API 사용
│   ├── types/
│   │   └── sql.js.d.ts            # ✅ 타입 정의
│   └── server.ts                  # ✅ async initDatabase
└── package.json                   # ✅ sql.js 의존성
```

---

**Status**: ✅ SQLite 완전히 작동, Phase 2 준비 완료
