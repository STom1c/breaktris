
import './style.css';
import { Game } from './engine/Game.js';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from './utils/Constants.js';
import { checkChallenge } from './utils/Share.js';

document.querySelector('#app').innerHTML = `
  <div>
    <h1>BREAKTRIS</h1>
    <div style="position: relative;">
        <canvas id="gameCanvas"></canvas>
        <div class="phase-indicator" id="phaseIndicator">TETRIS</div>
        
        <div id="nextPieceContainer" style="position: absolute; top: 0; right: -120px; text-align: center;">
            <div style="color: #fff; margin-bottom: 5px; font-weight: bold;">NEXT</div>
            <canvas id="nextCanvas" width="100" height="100" style="background: #111; border: 1px solid #333; box-shadow: none;"></canvas>
        </div>

        <div class="overlay" style="position: absolute; top: 0; left: -150px; text-align: right; width: 140px;">
            <div>SCORE: <span id="scoreVal" class="score-board">0</span></div>
            <div>LINES: <span id="linesVal">0</span></div>
            <div style="color: #ff0;">LEVEL: <span id="levelVal">1</span></div>
            <div id="ammoDisplay" style="display:none; color: #f0f;">BALLS: <span id="ballsVal">0</span></div>
        </div>
        <div style="position: absolute; bottom: 0; right: -160px; color: #888; font-size: 0.8em; font-family: monospace; text-align: left; width: 150px;">
            <h4 style="color: #fff; border-bottom: 1px solid #444; padding-bottom: 5px;">CONTROLS</h4>
            [P] PAUSE<br>
            [R] RESTART<br>
            [L] LEADERBOARD<br>
            [ESC] STOP<br>
            <br>
            [ARROWS] MOVE<br>
            [SPACE] DROP
        </div>
    </div>
    <p>Arrows to Move/Rotate. Clear 3+ Lines to trigger PADDLE MODE.</p>
  </div>
`;

const canvas = document.getElementById('gameCanvas');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;
const ctx = canvas.getContext('2d');

const challengeScore = checkChallenge();
if (challengeScore) {
  alert(`CHALLENGE MODE: Can you beat a score of ${challengeScore}?`);
}

const game = new Game(ctx);

let lastTime = 0;
function gameLoop(timestamp) {
  const deltaTime = timestamp - lastTime;
  lastTime = timestamp;

  game.update(deltaTime);
  game.draw();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
