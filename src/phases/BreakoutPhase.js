
import { Paddle } from '../entities/Paddle.js';
import { Ball } from '../entities/Ball.js';

export class BreakoutPhase {
    constructor(game) {
        this.game = game;
        this.paddle = new Paddle(game);
        this.balls = [];
    }

    start(ballCount) {
        this.balls = [];
        // Spawn balls at paddle
        for (let i = 0; i < ballCount; i++) {
            setTimeout(() => {
                const b = new Ball(
                    this.game,
                    this.paddle.x + this.paddle.width / 2,
                    this.paddle.y + this.paddle.height + 5
                );
                this.balls.push(b);
                this.updateAmmo();
            }, i * 200); // Stagger spawn
        }
    }

    update(deltaTime) {
        this.paddle.update();

        // Update all balls
        this.balls.forEach(b => b.update());

        // Remove dead balls
        this.balls = this.balls.filter(b => b.active);
        this.updateAmmo();

        // Check end condition
        if (this.balls.length === 0) {
            this.game.returnToTetris();
        }
    }

    updateAmmo() {
        const el = document.getElementById('ballsVal');
        if (el) el.innerText = this.balls.length;
    }

    draw(ctx) {
        this.paddle.draw(ctx);
        this.balls.forEach(b => b.draw(ctx));
    }
}
