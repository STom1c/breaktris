# Breaktris - Design Document

## 💡 Core Concept
The core idea was to invert the traditional relationship between Tetris (building) and Breakout (destroying). Instead of clearing lines by filling them, you clear them to earn "Ammo" (Balls) to destroy the rest of the stack.

## 🔄 Game Loop & Phases

### 1. Tetris Phase (The Build)
*   **Mechanic**: Standard Tetris gameplay.
*   **Goal**: survive and set up large clears.
*   **Twist**: Unlike normal Tetris, you *want* a high stack, because that gives you more blocks to destroy later for points.

### 2. The Trigger (The Mix)
*   **Condition**: Clearing **3 or more lines** at once (Triple or Tetris).
*   **Reward**:
    *   **3 Lines**: 3 Balls.
    *   **4 Lines**: 5 Balls (Bonus).
*   **Transition**: The game pauses, a "READY" countdown plays, and the paddle appears.

### 3. Breakout Phase (The Destruction)
*   **Perspective**: **Inverted**. The paddle is at the top (y=0). Balls fall due to gravity.
*   **Physics**: Balls bounce off walls and blocks. Each hit destroys a block.
*   **End Condition**: When all balls fall past the bottom of the screen, gameplay returns to Tetris with the remaining (now hole-filled) stack.

## 🏗 Technical Architecture

### Single Source of Truth: `Grid.js`
The game board is a 10x20 grid.
*   **Tetris Phase**: Writes to this grid (locks pieces).
*   **Breakout Phase**: Reads from this grid (collision) and modifies it (sets cells to 0 upon hit).
This shared state allows the "destruction" aspect to be persistent.

### State Management
A simple State Machine in `Game.js` manages the flow:
*   `PHASES.TETRIS`
*   `PHASES.BREAKOUT`
*   `PHASES.GAME_OVER`

## 🎨 Visual Style
*   **3D Effect**: Custom canvas drawing logic adds highlights and shadows to 2D blocks to give them depth.
*   **Neon Aesthetics**: Dark background with high-contrast, neon-colored blocks.
*   **Juice**: Particle systems explode whenever a block is destroyed.

## 🌐 Online Features
*   **Firebase**: Used for Firestore (Leaderboard) and Hosting.
*   **Fallback**: If Firebase receives no config (e.g., local dev), it gracefully falls back to `localStorage`, allowing the game to be fully playable offline.
