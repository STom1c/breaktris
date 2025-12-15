
import { PHASES, COLORS, COLS, ROWS, BLOCK_SIZE } from '../utils/Constants.js';
import { InputHandler } from './InputHandler.js';
import { Grid } from '../entities/Grid.js';
import { TetrisPhase } from '../phases/TetrisPhase.js';
import { BreakoutPhase } from '../phases/BreakoutPhase.js';
import { Particle } from '../entities/Particle.js';
import { submitScore, getLeaderboard } from '../utils/Firebase.js';
import { generateShareLink } from '../utils/Share.js';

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
        this.ammoDisplay = document.getElementById('ammoDisplay');
        this.ballsVal = document.getElementById('ballsVal');

        this.particles = [];
    }

    spawnParticles(x, y, color, count = 10) {
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(x, y, color));
        }
    }

    startBreakout(ballCount) {
        this.currentPhase = PHASES.BREAKOUT;
        this.breakoutPhase.start(ballCount);
        this.updateUIPhase('BREAKOUT');
    }

    returnToTetris() {
        this.currentPhase = PHASES.TETRIS;
        this.tetrisPhase.resume();
        this.updateUIPhase('TETRIS');
    }

    async gameOver() {
        this.currentPhase = PHASES.GAME_OVER;
        this.updateUIPhase('GAME OVER');

        // Simple UI for Leaderboard/Share
        const app = document.querySelector('#app');
        const scores = await getLeaderboard();

        const scoreList = scores.map(s => `<li>${s.name}: ${s.score}</li>`).join('');
        const shareLink = generateShareLink(this.score);

        const modal = document.createElement('div');
        modal.className = 'game-over-modal';
        modal.style = `
            position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
            background: rgba(0,0,0,0.9); padding: 20px; border: 2px solid #0f0;
            color: #fff; z-index: 100; text-align: center;
        `;
        modal.innerHTML = `
            <h2>GAME OVER</h2>
            <h3>Score: ${this.score}</h3>
            <button onclick="window.location.reload()" style="padding: 10px; cursor: pointer;">PLAY AGAIN</button>
            <button onclick="navigator.clipboard.writeText('${shareLink}').then(()=>alert('Link Copied!'))" style="padding: 10px; cursor: pointer;">SHARE</button>
            <div style="margin-top: 20px; text-align: left;">
                <h4>Leaderboard</h4>
                <ul>${scoreList || 'Loading...'}</ul>
            </div>
        `;
        app.appendChild(modal);
    }

    update(deltaTime) {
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
    }

    addScore(points) {
        this.score += points;
        this.scoreVal.innerText = this.score;
    }

    addLines(count) {
        this.lines += count;
        this.linesVal.innerText = this.lines;
    }

    updateUIPhase(text) {
        this.phaseIndicator.innerText = text;
        this.phaseIndicator.classList.add('active');

        setTimeout(() => {
            this.phaseIndicator.classList.remove('active');
        }, 1000);

        if (text === 'BREAKOUT') {
            this.ammoDisplay.style.display = 'block';
        } else {
            this.ammoDisplay.style.display = 'none';
        }
    }
}
