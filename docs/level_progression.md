# AR Color Sort - Level Progression System

Comprehensive level design philosophy, progression mechanics, and sample level configurations.

---

## Level Progression Philosophy

### Core Principles

1. **Gradual Learning Curve**: Each level introduces one new mechanic or complexity increment
2. **Mastery Through Repetition**: Similar difficulty levels grouped in sets of 5
3. **Achievement Satisfaction**: Clear milestones every 5-10 levels
4. **Adaptive Difficulty**: Optional dynamic adjustment based on player performance
5. **Replayability**: Multiple strategies to solve each level

---

## Difficulty Tiers

### Tier 1: Tutorial (Levels 1-5)
**Goal**: Teach basic mechanics and gestures

| Metric | Range |
|--------|-------|
| Colors | 2-3 |
| Containers | 3-5 |
| Empty Containers | 2 |
| Capacity | 3-4 |
| Avg Optimal Moves | 3-8 |

**Focus**: Understanding pinch, drag, drop, and basic color matching

---

### Tier 2: Beginner (Levels 6-10)
**Goal**: Build confidence with consistent patterns

| Metric | Range |
|--------|-------|
| Colors | 3-4 |
| Containers | 4-6 |
| Empty Containers | 1-2 |
| Capacity | 4 |
| Avg Optimal Moves | 8-15 |

**Focus**: Planning 2-3 moves ahead, understanding stack mechanics

---

### Tier 3: Intermediate (Levels 11-20)
**Goal**: Challenge strategic thinking

| Metric | Range |
|--------|-------|
| Colors | 4-5 |
| Containers | 5-7 |
| Empty Containers | 1 |
| Capacity | 4-5 |
| Avg Optimal Moves | 15-25 |

**Focus**: Multi-step sequences, efficiency awareness

---

### Tier 4: Advanced (Levels 21-30)
**Goal**: Test mastery of game mechanics

| Metric | Range |
|--------|-------|
| Colors | 5-6 |
| Containers | 6-8 |
| Empty Containers | 0-1 |
| Capacity | 5 |
| Avg Optimal Moves | 25-40 |

**Focus**: Complex patterns, minimal empty space, optimal solutions

---

### Tier 5: Expert (Levels 31-50)
**Goal**: Ultimate puzzle-solving challenge

| Metric | Range |
|--------|-------|
| Colors | 6-7 |
| Containers | 7-9 |
| Empty Containers | 0-1 |
| Capacity | 5-6 |
| Avg Optimal Moves | 40-60 |

**Focus**: Dense puzzles, advanced pattern recognition

---

### Tier 6: Master (Levels 51+)
**Goal**: Procedurally generated endless challenge

| Metric | Range |
|--------|-------|
| Colors | 6-8 |
| Containers | 8-10 |
| Empty Containers | 0-1 |
| Capacity | 5-7 |
| Avg Optimal Moves | 50+ |

**Focus**: Infinite replayability, high scores, leaderboards

---

## Sample Level Configurations

### Level 1: "First Steps" (Tutorial)
```json
{
  "levelNumber": 1,
  "name": "First Steps",
  "tier": "Tutorial",
  "colors": 2,
  "containers": 3,
  "emptyContainers": 2,
  "capacity": 3,
  "configuration": [
    {"id": 0, "balls": ["RED", "BLUE", "RED"]},
    {"id": 1, "balls": ["BLUE", "RED", "BLUE"]},
    {"id": 2, "balls": []}
  ],
  "optimalMoves": 5,
  "tutorialSteps": [
    "Pinch the top BLUE ball from Container 1",
    "Drag it to the empty Container 2",
    "Release to drop the ball",
    "Continue sorting until all colors match"
  ],
  "hints": ["Start by moving all BLUE balls to the empty container"]
}
```

### Level 5: "Color Trio"
```json
{
  "levelNumber": 5,
  "name": "Color Trio",
  "tier": "Tutorial",
  "colors": 3,
  "containers": 5,
  "emptyContainers": 2,
  "capacity": 4,
  "configuration": [
    {"id": 0, "balls": ["RED", "GREEN", "BLUE", "RED"]},
    {"id": 1, "balls": ["BLUE", "RED", "GREEN", "BLUE"]},
    {"id": 2, "balls": ["GREEN", "BLUE", "RED", "GREEN"]},
    {"id": 3, "balls": []},
    {"id": 4, "balls": []}
  ],
  "optimalMoves": 12,
  "difficulty": "Easy"
}
```

### Level 10: "Strategic Stacks"
```json
{
  "levelNumber": 10,
  "name": "Strategic Stacks",
  "tier": "Beginner",
  "colors": 4,
  "containers": 6,
  "emptyContainers": 2,
  "capacity": 4,
  "configuration": [
    {"id": 0, "balls": ["YELLOW", "RED", "BLUE", "GREEN"]},
    {"id": 1, "balls": ["GREEN", "YELLOW", "RED", "BLUE"]},
    {"id": 2, "balls": ["BLUE", "GREEN", "YELLOW", "RED"]},
    {"id": 3, "balls": ["RED", "BLUE", "GREEN", "YELLOW"]},
    {"id": 4, "balls": []},
    {"id": 5, "balls": []}
  ],
  "optimalMoves": 16,
  "difficulty": "Medium",
  "achievements": ["First Boss Level"]
}
```

### Level 20: "Color Maze" (Boss Level)
```json
{
  "levelNumber": 20,
  "name": "Color Maze",
  "tier": "Intermediate",
  "colors": 5,
  "containers": 7,
  "emptyContainers": 1,
  "capacity": 5,
  "configuration": [
    {"id": 0, "balls": ["PURPLE", "ORANGE", "BLUE", "RED", "GREEN"]},
    {"id": 1, "balls": ["GREEN", "PURPLE", "ORANGE", "BLUE", "RED"]},
    {"id": 2, "balls": ["RED", "GREEN", "PURPLE", "ORANGE", "BLUE"]},
    {"id": 3, "balls": ["BLUE", "RED", "GREEN", "PURPLE", "ORANGE"]},
    {"id": 4, "balls": ["ORANGE", "BLUE", "RED", "GREEN", "PURPLE"]},
    {"id": 5, "balls": ["PURPLE", "ORANGE", "BLUE", "RED", "GREEN"]},
    {"id": 6, "balls": []}
  ],
  "optimalMoves": 30,
  "difficulty": "Hard",
  "achievements": ["Intermediate Master"],
  "rewards": ["Unlock Timed Mode"]
}
```

### Level 30: "Chromatic Challenge"
```json
{
  "levelNumber": 30,
  "name": "Chromatic Challenge",
  "tier": "Advanced",
  "colors": 6,
  "containers": 8,
  "emptyContainers": 1,
  "capacity": 5,
  "optimalMoves": 45,
  "difficulty": "Expert",
  "specialRules": ["Time Limit: 5 minutes"],
  "achievements": ["Speed Demon", "Advanced Master"],
  "rewards": ["Unlock Limited Move Mode"]
}
```

### Level 50: "Master's Gauntlet" (Boss Level)
```json
{
  "levelNumber": 50,
  "name": "Master's Gauntlet",
  "tier": "Expert",
  "colors": 7,
  "containers": 9,
  "emptyContainers": 0,
  "capacity": 6,
  "optimalMoves": 65,
  "difficulty": "Master",
  "specialRules": [
    "No empty containers",
    "Time Limit: 10 minutes",
    "3 Hints maximum"
  ],
  "achievements": ["Expert Master", "Completionist"],
  "rewards": ["Unlock Endless Mode", "Golden Ball Skin"]
}
```

---

## Progression Unlocks

### Level-Based Unlocks

| Level | Unlock |
|-------|--------|
| 5 | **Tutorial Complete Badge** + Tips & Tricks section |
| 10 | **Timed Challenge Mode** + Custom color themes |
| 15 | **Daily Challenge** access |
| 20 | **Limited Move Mode** + Undo upgrade (10→15 moves) |
| 25 | **Zen Mode** + Background music options |
| 30 | **Custom Level Editor** |
| 40 | **Leaderboard** access |
| 50 | **Endless Mode** + Cosmetic ball skins |

### Star-Based Unlocks

| Total Stars | Unlock |
|-------------|--------|
| 30 | Color Trail customization |
| 60 | Container skin options (Glass, Crystal, Metal) |
| 90 | Particle effect variations |
| 120 | Advanced statistics dashboard |
| 150 | All cosmetics unlocked |

---

## Achievement System

### Core Achievements

| Achievement | Description | Reward |
|-------------|-------------|--------|
| **First Sort** | Complete Level 1 | 10 XP |
| **Efficient** | Complete any level in optimal moves | 50 XP |
| **Speedster** | Complete any level in under 1 minute | 50 XP |
| **No Hints** | Complete 10 levels without using hints | 100 XP |
| **Flawless** | Complete level without undo | 25 XP |
| **Tier Master** | Earn 3 stars on all levels in a tier | 200 XP + Badge |
| **Streak** | Complete 5 levels in a row with 3 stars | 150 XP |
| **Daily Dedication** | Complete 7 daily challenges | 100 XP + Exclusive skin |

### Challenge Achievements

| Achievement | Description | Reward |
|-------------|-------------|--------|
| **Time Trial** | Complete 10 timed levels | 100 XP |
| **Minimalist** | Complete 10 limited-move levels | 100 XP |
| **Zen Master** | Play Zen Mode for 30 minutes | 75 XP |
| **Boss Slayer** | Complete all boss levels (10, 20, 30, 40, 50) | 300 XP + Title |

---

## Daily Challenge System

### Daily Challenge Generator

Each day, generate a unique level with:
- **Seed**: Date-based for consistency across all players
- **Difficulty**: Scales with player's highest completed level
- **Special Modifiers** (random):
  - Double points
  - Limited hints (1 only)
  - Time pressure (2x speed)
  - Bonus empty container
  - Locked container (can't be used as source)

### Daily Leaderboard
- Top 100 players by score
- XP bonus for top 10 (250/200/150/100/75/50/40/30/20/10)
- Reset at midnight UTC

---

## Adaptive Difficulty System

### Performance Tracking

Track per player:
- Average moves vs optimal
- Average completion time
- Hint usage rate
- Undo usage rate
- Success rate on first attempt

### Dynamic Adjustment

```
Player Skill Score = (
  (Optimal Moves / Actual Moves) * 40 +
  (Success Rate) * 30 +
  (1 - Hint Usage Rate) * 20 +
  (1 - Undo Usage Rate) * 10
) / 100

Adjustment:
- Score > 0.8: Increase difficulty (skip easier variations)
- Score < 0.4: Decrease difficulty (offer easier variations)
- Score 0.4-0.8: Maintain current trajectory
```

### Adaptive Features
- **Struggling Player**: Offer extra hints, suggest tutorials, reduce empty container scarcity
- **Advanced Player**: Recommend timed/limited move modes, harder variations, daily challenges

---

## Boss Levels

Every 10th level is a "Boss Level":

### Characteristics
- 20% more complex than surrounding levels
- Unique visual theme
- Achievement upon completion
- Unlock rewards
- Cannot skip (blocks progression)

### Boss Level Features
1. **Increased Complexity**: More colors, fewer empty containers
2. **Visual Spectacle**: Enhanced particle effects, dramatic music
3. **Narrative Flavor**: Each boss has a theme (e.g., "Rainbow Chaos", "Monochrome Madness")
4. **Reward Ceremony**: Animated victory screen with confetti

---

## Game Modes

### 1. Classic Mode (Default)
- No time limit
- No move limit
- Full hint access
- Progression through levels 1-50+

### 2. Timed Challenge Mode
**Unlocks**: Level 10

- 3-minute timer per level
- Bonus points for remaining time
- Reduced hints (3 max)
- Separate star rating system

### 3. Limited Move Mode
**Unlocks**: Level 20

- Move budget = Optimal Moves × 1.5
- Each hint/undo costs an extra move
- High score based on moves saved
- Separate star rating

### 4. Zen Mode (Endless)
**Unlocks**: Level 25

- Procedurally generated levels
- Gradually increasing difficulty
- No failure state
- Relaxing background music
- Focus on flow and meditation
- Global high score tracking

### 5. Daily Challenge
**Unlocks**: Level 15

- One unique puzzle per day
- Same for all players (seeded)
- Global leaderboard
- Special rewards for top performers

### 6. Custom Levels
**Unlocks**: Level 30

- Level editor with constraints
- Share levels with friends (QR code)
- Community voting system
- Featured community levels weekly

---

## Star Rating System

### Star Criteria

Each level awards 0-3 stars based on performance:

```
3 Stars: 
  - Moves ≤ Optimal × 1.2 AND
  - Time ≤ Par Time (if applicable) AND
  - No assists used

2 Stars:
  - Moves ≤ Optimal × 1.5 OR
  - Time ≤ Par Time × 1.5

1 Star:
  - Moves ≤ Optimal × 2.0 OR
  - Completed (any)

0 Stars:
  - Did not complete
```

### Visual Representation
- Empty star outline: Not earned
- Bronze star: 1 star
- Silver star: 2 stars
- Gold star: 3 stars

---

## Progression Rewards

### XP and Leveling

Players earn XP from:
- Level completion: 50 XP
- Stars earned: +25 XP per star
- Achievements: Variable (10-300 XP)
- Daily challenges: 100 XP

### Player Levels
- Level up every 500 XP
- Each level unlocks cosmetic reward
- Display level on profile

### Cosmetic Unlocks

**Ball Skins**:
- Glossy (default)
- Matte
- Metallic
- Glass
- Neon Glow
- Galaxy (animated)
- Rainbow Shimmer

**Container Skins**:
- Clear Glass (default)
- Frosted Glass
- Crystal
- Holographic
- Wooden Barrel
- Metal Can
- Ancient Vase

**Particle Effects**:
- Sparkles (default)
- Hearts
- Stars
- Lightning
- Flames
- Bubbles
- Cherry Blossoms

**Trail Effects**:
- Ribbon (default)
- Smoke
- Electricity
- Rainbow
- Stardust
- Fire Trail

---

## Tutorial System

### Interactive Tutorial (Level 1)

```
Step 1: "Welcome to AR Color Sort!"
  - Show hand tracking calibration
  - Test pinch gesture
  
Step 2: "Let's pick up a ball"
  - Highlight top ball
  - Guide: "Pinch with thumb and index finger"
  - Wait for successful pickup
  
Step 3: "Now drag it"
  - Guide: "Move your hand to the empty container"
  - Show arrow indicator
  
Step 4: "Release to drop"
  - Guide: "Open your pinch to drop the ball"
  - Wait for successful drop
  
Step 5: "Great! Complete the puzzle"
  - Remove guidance
  - Let player finish level
  
Step 6: "Level Complete!"
  - Show stats
  - Explain star system
  - Preview next level
```

### Tips & Tricks (Unlocks after Level 5)

- "Work backwards: Identify which containers should be monochromatic first"
- "Empty containers are your best friend—use them as temporary storage"
- "If you're stuck, check if you can create an empty container"
- "The optimal solution often requires moving balls multiple times"
- "Use hints strategically on boss levels"
- "Watch for patterns: sometimes the same move sequence works in different areas"

---

## Level Selection UI

### Layout

```
┌─────────────────────────────────────┐
│  🏠 Main Menu    👤 Profile    ⚙️ Settings │
├─────────────────────────────────────┤
│   TUTORIAL TIER                     │
│   ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐  │
│   │⭐⭐⭐│ │⭐⭐⭐│ │⭐⭐│ │⭐│ │ 🔒│  │
│   │ 1 │ │ 2 │ │ 3 │ │ 4 │ │ 5 │  │
│   └───┘ └───┘ └───┘ └───┘ └───┘  │
│                                     │
│   BEGINNER TIER                     │
│   ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐  │
│   │⭐⭐⭐│ │⭐⭐│ │⭐│ │ 🔒│ │ 🔒│  │
│   │ 6 │ │ 7 │ │ 8 │ │ 9 │ │10 │  │
│   └───┘ └───┘ └───┘ └───┘ └───┘  │
│                                     │
│   [Scroll for more...]             │
└─────────────────────────────────────┘
```

### Level Tile States
- **Locked** (🔒): Previous level not completed
- **Available**: Playable
- **Completed**: Shows star rating (⭐/⭐⭐/⭐⭐⭐)
- **Boss Level**: Special border/animation

---

## Replayability Features

1. **Improved Star Ratings**: Replay to get 3 stars on all levels
2. **Alternative Solutions**: Find different solving strategies
3. **Speedrunning**: Beat personal best times
4. **Efficiency Challenge**: Match or beat optimal move count
5. **New Game Modes**: Same levels with different constraints
6. **Community Competitions**: Weekly challenges on specific levels

---

## Progression Summary

```mermaid
graph LR
    A[Start Game] --> B[Tutorial Levels 1-5]
    B --> C[Beginner Levels 6-10]
    C --> D{Unlock Timed Mode}
    D --> E[Intermediate Levels 11-20]
    E --> F{Unlock Move Limit + Daily Challenges}
    F --> G[Advanced Levels 21-30]
    G --> H{Unlock Custom Levels + Zen Mode}
    H --> I[Expert Levels 31-50]
    I --> J{Unlock Endless Mode + All Cosmetics}
    J --> K[Master Levels 51+: Procedural]
    K --> L[Leaderboards & Community Content]
```

---

This level progression system ensures:
- ✅ Smooth difficulty curve
- ✅ Regular rewards and unlocks
- ✅ Multiple play styles accommodated
- ✅ Long-term engagement through endless content
- ✅ Competitive and cooperative elements
- ✅ Accessibility for casual and hardcore players
