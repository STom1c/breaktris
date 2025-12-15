
import { PHASES, COLORS, COLS, ROWS, BLOCK_SIZE } from '../utils/Constants.js';
import { InputHandler } from './InputHandler.js';
import { Grid } from '../entities/Grid.js';
import { TetrisPhase } from '../phases/TetrisPhase.js';
import { BreakoutPhase } from '../phases/BreakoutPhase.js';
import { Particle } from '../entities/Particle.js';
import { submitScore, getLeaderboard } from '../utils/Firebase.js';
import { generateShareLink } from '../utils/Share.js';
import { draw3DBlock } from '../utils/Draw.js';

export class Game {
    constructor(ctx) {
        this.ctx = ctx;
        this.input = new InputHandler();
        this.grid = new Grid(COLS, ROWS);

        this.score = 0;
        this.lines = 0;

        // Phases
        this.tetrisPhase = new TetrisPhase(this);
        this.breakoutPhase = new BreakoutPhase(this);

        this.currentPhase = PHASES.TETRIS;

        // Dom Elements
        this.phaseIndicator = document.getElementById('phaseIndicator');
        this.scoreVal = document.getElementById('scoreVal');
        this.linesVal = document.getElementById('linesVal');
        this.levelVal = document.getElementById('levelVal');
        this.ammoDisplay = document.getElementById('ammoDisplay');
        this.ballsVal = document.getElementById('ballsVal');

        this.level = 1;
        this.baseSpeed = 1000;

        this.particles = [];
        this.paused = false;

        // Next Piece Context
        const nextCanvas = document.getElementById('nextCanvas');
        if (nextCanvas) {
            this.nextCtx = nextCanvas.getContext('2d');
        }

        this.inTransition = false;
    }

    spawnParticles(x, y, color, count = 10) {
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(x, y, color));
        }
    }

    startBreakout(ballCount) {
        this.inTransition = true;
        this.updateUIPhase('READY...');

        setTimeout(() => {
            if (this.currentPhase === PHASES.GAME_OVER) return;
            this.inTransition = false;
            this.currentPhase = PHASES.BREAKOUT;
            this.breakoutPhase.start(ballCount);
            // this.updateUIPhase('BREAKOUT lvl' + this.level);
            this.updateUIPhase('BREAKOUT');
        }, 1000);
    }

    togglePause() {
        this.paused = !this.paused;
        if (this.paused) {
            this.updateUIPhase('PAUSED');
            // Hide everything on pause
            this.ctx.fillStyle = '#000';
            this.ctx.fillRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);
            this.ctx.fillStyle = '#fff';
            this.ctx.font = '30px Courier New';
            this.ctx.textAlign = 'center';
            this.ctx.fillText("PAUSED", this.ctx.canvas.width / 2, this.ctx.canvas.height / 2);
            this.ctx.font = '16px Courier New';
            this.ctx.fillText("Press P to Resume", this.ctx.canvas.width / 2, this.ctx.canvas.height / 2 + 30);

            // Hide Next Piece
            if (this.nextCtx) {
                this.nextCtx.fillStyle = '#000';
                this.nextCtx.fillRect(0, 0, 100, 100);
            }
        } else {
            this.updateUIPhase(this.currentPhase === PHASES.TETRIS ? 'TETRIS' : 'BREAKOUT');
        }
    }

    restart() {
        window.location.reload();
        // Proper reset is complex (clearing grid, entities, etc). Reload is safest for now.
    }

    returnToTetris() {
        this.inTransition = true;
        this.updateUIPhase('READY...');

        setTimeout(() => {
            if (this.currentPhase === PHASES.GAME_OVER) return;
            this.inTransition = false;
            this.currentPhase = PHASES.TETRIS;
            this.tetrisPhase.resume();
            this.updateUIPhase('TETRIS');
        }, 1000);
    }

    async toggleLeaderboard() {
        if (this.currentPhase === PHASES.GAME_OVER) return;

        // Toggle Pause state specifically for Leaderboard
        if (!this.showingLeaderboard) {
            this.showingLeaderboard = true;
            this.wasPaused = this.paused;
            if (!this.paused) this.togglePause(); // Auto-pause

            // Show Overlay IMMEDIATELY
            const app = document.querySelector('#app');

            const modal = document.createElement('div');
            modal.id = 'leaderboardModal';
            modal.style = `
                position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
                background: rgba(0,0,0,0.9); padding: 20px; border: 2px solid #ff0;
                color: #fff; z-index: 101; text-align: center; min-width: 300px;
            `;
            modal.innerHTML = `
                <h2 style="color: #ff0;">LEADERBOARD</h2>
                <ul id="leaderboardList" style="list-style: none; padding: 0; text-align: left; max-height: 300px; overflow-y: auto;">
                    <li style="text-align:center; color: #aaa;">Loading...</li>
                </ul>
                <p style="font-size: 0.8em; color: #aaa;">Press L to Close</p>
            `;
            app.appendChild(modal);

            // Fetch in background
            getLeaderboard().then(scores => {
                const list = document.getElementById('leaderboardList');
                if (list) {
                    if (scores.length === 0) {
                        list.innerHTML = '<li style="text-align:center;">No scores or Offline</li>';
                    } else {
                        list.innerHTML = scores.map(s => `<li>${s.name}: ${s.score}</li>`).join('');
                    }
                }
            });
        } else {
            this.showingLeaderboard = false;
            document.getElementById('leaderboardModal')?.remove();

            // Resume if it wasn't paused before
            if (!this.wasPaused && this.paused) {
                this.togglePause();
            }
        }
    }

    async gameOver() {
        this.currentPhase = PHASES.GAME_OVER;
        this.updateUIPhase('GAME OVER');

        // Simple UI for Leaderboard/Share
        const app = document.querySelector('#app');
        const scores = await getLeaderboard();

        const scoreList = scores.map(s => `<li>${s.name}: ${s.score}</li>`).join('');
        const shareLink = generateShareLink(this.score);

        // Remove existing modal if any
        const existing = document.querySelector('.game-over-modal');
        if (existing) existing.remove();

        const modal = document.createElement('div');
        modal.className = 'game-over-modal';
        modal.style = `
            position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
            background: rgba(0,0,0,0.95); padding: 30px; border: 4px solid #0f0;
            color: #fff; z-index: 100; text-align: center; font-family: 'Courier New', monospace;
            box-shadow: 0 0 20px #0f0; min-width: 400px;
        `;
        modal.innerHTML = `
            <h1 style="color: #f0f; text-shadow: 2px 2px #fff;">GAME OVER</h1>
            <h2 style="color: #0ff;">SCORE: ${this.score}</h2>
            
            <div style="margin: 20px 0;">
                <input type="text" id="playerName" placeholder="AAA" maxlength="3" 
                    style="background: #000; border: 2px solid #fff; color: #fff; font-size: 2em; width: 100px; text-align: center; text-transform: uppercase;">
                <br><br>
                <button id="submitScoreBtn" style="padding: 10px 20px; font-size: 1.2em; cursor: pointer; background: #0f0; border: none; font-weight: bold;">SUBMIT SCORE</button>
            </div>

            <div style="display: flex; gap: 10px; justify-content: center; margin-top: 20px;">
                <button onclick="window.location.reload()" style="padding: 10px; cursor: pointer;">RESTART (R)</button>
                <button onclick="navigator.clipboard.writeText('${shareLink}').then(()=>alert('Link Copied!'))" style="padding: 10px; cursor: pointer;">SHARE</button>
            </div>
            
            <div style="margin-top: 30px; text-align: left; border-top: 1px solid #333; padding-top: 10px;">
                <h4 style="color: #ff0;">TOP PLAYERS</h4>
                <ul style="list-style: none; padding: 0;">${scoreList || 'Loading...'}</ul>
            </div>
        `;
        app.appendChild(modal);

        // Handle Submit
        document.getElementById('submitScoreBtn').onclick = async () => {
            const name = document.getElementById('playerName').value.toUpperCase() || 'UNK';
            const success = await submitScore(name, this.score);

            if (success) {
                alert('Score Submitted!');
                window.location.reload();
            } else {
                alert('Score Submission Failed! (Check Console/Firebase Config)');
                // Do not reload so they can try again or check logs
            }
        };
    }

    update(deltaTime) {
        // Global Inputs
        if (this.input.isPressed('KeyP') || this.input.isPressed('Escape')) {
            this.togglePause();
        }
        if (this.input.isPressed('KeyR')) {
            this.restart();
        }
        if (this.input.isPressed('KeyL')) {
            this.toggleLeaderboard();
        }

        if (this.paused || this.currentPhase === PHASES.GAME_OVER || this.inTransition) return;

        if (this.currentPhase === PHASES.TETRIS) {
            this.tetrisPhase.update(deltaTime);
        } else if (this.currentPhase === PHASES.BREAKOUT) {
            this.breakoutPhase.update(deltaTime);
        }

        // Update Particles
        this.particles.forEach(p => p.update());
        this.particles = this.particles.filter(p => p.life > 0);
    }

    draw() {
        if (this.paused) return; // Don't draw if paused (handled in togglePause)

        // Clear Canvas
        this.ctx.fillStyle = '#1e1e1e';
        this.ctx.fillRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);

        // Draw Grid (always visible)
        this.grid.draw(this.ctx);

        // Draw Phase Specifics
        if (this.currentPhase === PHASES.TETRIS) {
            this.tetrisPhase.draw(this.ctx);
        } else if (this.currentPhase === PHASES.BREAKOUT) {
            this.breakoutPhase.draw(this.ctx);
        }

        // Draw Particles
        this.particles.forEach(p => p.draw(this.ctx));

        // Draw Next Piece
        this.drawNextPiece();
    }

    drawNextPiece() {
        if (!this.nextCtx || !this.tetrisPhase.nextPiece) return;

        // Clear next canvas
        this.nextCtx.fillStyle = '#111';
        this.nextCtx.fillRect(0, 0, 100, 100);

        // Center logic (approx)
        const piece = this.tetrisPhase.nextPiece;
        const offsetX = (100 - piece.shape[0].length * 20) / 2;
        const offsetY = (100 - piece.shape.length * 20) / 2;

        piece.shape.forEach((row, r) => {
            row.forEach((val, c) => {
                if (val > 0) {
                    draw3DBlock(this.nextCtx, offsetX + c * 20, offsetY + r * 20, 20, piece.color);
                }
            });
        });
    }

    addScore(points) {
        this.score += points;
        this.scoreVal.innerText = this.score;
    }

    addLines(count) {
        this.lines += count;
        this.linesVal.innerText = this.lines;

        // Level Up Logic (Every 5 lines)
        const newLevel = Math.floor(this.lines / 5) + 1;
        if (newLevel > this.level) {
            this.level = newLevel;
            this.levelVal.innerText = this.level;
            // Speed up Tetris (Reduce interval)
            // Lvl 1: 1000ms, Lvl 10: 100ms
            const newInterval = Math.max(100, 1000 - (this.level - 1) * 100);
            this.tetrisPhase.dropInterval = newInterval;

            // Speed up Breakout Balls? 
            // We can modify BreakoutPhase to check Game.level when launching balls

            this.updateUIPhase(`LEVEL UP! ${this.level}`);
        }
    }

    updateUIPhase(text) {
        this.phaseIndicator.innerText = text;
        this.phaseIndicator.classList.add('active');

        setTimeout(() => {
            if (this.phaseIndicator.innerText === text) {
                this.phaseIndicator.classList.remove('active');
            }
        }, 1000);

        if (text === 'BREAKOUT') {
            this.ammoDisplay.style.display = 'block';
        } else {
            this.ammoDisplay.style.display = 'none';
        }
    }
}
