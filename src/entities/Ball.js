
import { BLOCK_SIZE, CANVAS_WIDTH, CANVAS_HEIGHT } from '../utils/Constants.js';

export class Ball {
    constructor(game, x, y) {
        this.game = game;
        this.x = x;
        this.y = y;
        this.radius = 5;

        // Random velocity downwards
        // Base speed increases with level
        const baseSpeed = 4 + (game.level * 0.5);

        this.dx = (Math.random() - 0.5) * (baseSpeed * 2);
        this.dy = baseSpeed + Math.random() * 2; // Always down initially

        this.active = true;
    }

    update() {
        this.x += this.dx;
        this.y += this.dy;

        // Walls
        if (this.x < 0 || this.x > CANVAS_WIDTH) {
            this.dx = -this.dx;
            this.x += this.dx; // Unstick
        }

        // Ceiling (Bounce back down? Or loose if goes up past paddle?)
        // Design: Paddle is at top. If it goes past paddle (y < 0) it's lost? 
        // No, usually breakout you loose if it goes past paddle. 
        // Since paddle is at top, if y < 0, it's lost.
        // Wait, "Inverted Breakout": Paddle at top, balls shoot down. Gravity? 
        // Let's assume standard linear physics for now. 
        // Lose condition: Ball goes past TOP (y < 0) ? Or Bottom? 
        // Request: "return to tetris phase when all balls were gone".
        // If balls fall past bottom, they are gone.
        // If they bounce back up past paddle (top), they are gone.

        if (this.y > CANVAS_HEIGHT) {
            this.active = false;
        }
        if (this.y < 0) {
            this.active = false;
        }

        // Paddle Collision (at Top)
        if (this.dy < 0 &&
            this.y < this.game.breakoutPhase.paddle.y + this.game.breakoutPhase.paddle.height &&
            this.y > this.game.breakoutPhase.paddle.y &&
            this.x > this.game.breakoutPhase.paddle.x &&
            this.x < this.game.breakoutPhase.paddle.x + this.game.breakoutPhase.paddle.width) {

            this.dy = -this.dy;
            // Add some English logic based on where it hit
            const hitPoint = this.x - (this.game.breakoutPhase.paddle.x + this.game.breakoutPhase.paddle.width / 2);
            this.dx = hitPoint * 0.2;
        }

        // Grid Collision
        this.checkGridCollision();
    }

    checkGridCollision() {
        // Map center to grid
        const c = Math.floor(this.x / BLOCK_SIZE);
        const r = Math.floor(this.y / BLOCK_SIZE);

        if (this.game.grid.isInside(c, r)) {
            if (!this.game.grid.isEmpty(c, r)) {
                // Determine side of collision (simple AABB)
                // Since block is static, we can just flip based on previous position?
                // For simplicity, just flip Y if dy is big, X if dx is big?
                // Better: Check overlap

                // Destroy block
                const val = this.game.grid.grid[r][c];
                if (val > 0) {
                    this.game.grid.grid[r][c] = 0; // Destroy!
                    this.game.addScore(50);

                    // Particles
                    // Calculate pixel pos of block center
                    const blockX = c * BLOCK_SIZE + BLOCK_SIZE / 2;
                    const blockY = r * BLOCK_SIZE + BLOCK_SIZE / 2;
                    this.game.spawnParticles(blockX, blockY, '#fff');

                    // Bounce
                    // Simple logic: Flip both (corner hit) or one. 
                    // Let's flip Y for now as most hits are vertical
                    this.dy = -this.dy;

                    // Add simple particle effect (later)
                }
            }
        }
    }

    draw(ctx) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.closePath();
    }
}
