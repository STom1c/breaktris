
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
    </div>
    <div class="overlay">
        <div>SCORE: <span id="scoreVal" class="score-board">0</span></div>
        <div>LINES: <span id="linesVal">0</span></div>
        <div id="ammoDisplay" style="display:none; color: #f0f;">BALLS: <span id="ballsVal">0</span></div>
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
