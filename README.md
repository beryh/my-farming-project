# Roguelike Dungeon Game

A text-based roguelike web game inspired by classic dungeon crawlers and Diablo. Built with React, TypeScript, and Zustand.

## Features (MVP Roadmap)

### ✅ Phase 1: Foundation (COMPLETED)
- Basic dungeon navigation with WASD controls
- ASCII-based dungeon rendering
- Character stats and UI
- Message log system
- Collision detection

### 🚧 Phase 2: Combat System (PLANNED)
- Turn-based combat
- Enemy AI
- Damage calculation
- XP and leveling
- Death screen

### 🚧 Phase 3: Items & Equipment (PLANNED)
- Loot drops
- Equipment system
- Rarity tiers (Common, Magic, Rare, Legendary)
- Random affixes
- Stat calculation from equipment

### 🚧 Phase 4: Procedural Generation (PLANNED)
- BSP dungeon generation
- Multiple dungeon depths
- Difficulty scaling
- Field of view (FOV)

### 🚧 Phase 5: Skills System (PLANNED)
- Skill trees
- Active and passive skills
- Build diversity

### 🚧 Phase 6: Meta-Progression (PLANNED)
- Permadeath
- Meta-currency system
- Permanent upgrades
- Achievements

### 🚧 Phase 7: Polish & Balance (PLANNED)
- Game balance
- UI polish
- Tutorial
- Performance optimization

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Zustand + Immer** - State management with immutability
- **Vitest** - Unit testing
- **rot-js** - Roguelike algorithms (planned for Phase 4)
- **Zod** - Runtime validation (planned for Phase 6)

## Getting Started

### Prerequisites

- Node.js 18+ or Bun

### Installation

```bash
# Install dependencies
npm install
# or
bun install
```

### Development

```bash
# Start dev server
npm run dev
# or
bun run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Testing

```bash
# Run unit tests
npm run test

# Run tests with UI
npm run test:ui

# Generate coverage report
npm run test:coverage
```

### Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── types/              # TypeScript interfaces
│   ├── game-state.ts   # Root game state
│   ├── character.ts    # Character & stats
│   └── dungeon.ts      # Dungeon & tiles
│
├── state/              # Zustand stores
│   └── game-store.ts   # Main game state
│
├── systems/            # Game logic
│   └── character/
│       └── character-factory.ts
│
├── components/         # React UI
│   ├── dungeon/
│   ├── character/
│   ├── menus/
│   └── layout/
│
├── data/               # Game data
│   └── test-dungeon.ts # Hardcoded test dungeon
│
└── utils/              # Utilities
    └── random.ts       # Seeded RNG
```

## Controls

- **W** - Move North
- **A** - Move West
- **S** - Move South
- **D** - Move East
- **ESC** - Return to Menu

## Game Design

### Core Loop (30-minute gameplay)

1. Create character
2. Explore procedurally generated dungeon
3. Fight enemies in turn-based combat
4. Collect and equip randomized loot
5. Level up and unlock skills
6. Progress deeper into the dungeon
7. Die and gain meta-progression currency
8. Unlock permanent upgrades
9. Start new run with advantages

### Progression Systems

- **Character Level** - Gain XP from kills, unlock skill points
- **Equipment** - Find better gear with random affixes
- **Skills** - Build specialization through skill tree
- **Meta-Progression** - Permanent upgrades between runs

## Development Guidelines

- **Immutability** - All state updates use Immer for immutable patterns
- **Test Coverage** - Target 80%+ coverage for core systems
- **File Size** - Keep files under 800 lines (200-400 typical)
- **Type Safety** - Strict TypeScript, no `any` types

## License

MIT

## Acknowledgments

- Inspired by classic roguelikes (NetHack, Angband, DCSS)
- Diablo series for loot and ARPG mechanics
- rot-js library for roguelike algorithms
