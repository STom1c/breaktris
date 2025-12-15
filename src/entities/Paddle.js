
import { CANVAS_WIDTH, BLOCK_SIZE, KEY_CODES } from '../utils/Constants.js';

export class Paddle {
    constructor(game) {
        this.game = game;
        this.width = BLOCK_SIZE * 3;
        this.height = 10;
        this.x = CANVAS_WIDTH / 2 - this.width / 2;
        this.y = 50; // Top of screen offset
        this.speed = 8;
    }

    update() {
        if (this.game.input.isDown(KEY_CODES.LEFT)) {
            this.x -= this.speed;
        }
        if (this.game.input.isDown(KEY_CODES.RIGHT)) {
            this.x += this.speed;
        }

        // Clamp
        if (this.x < 0) this.x = 0;
        if (this.x + this.width > CANVAS_WIDTH) this.x = CANVAS_WIDTH - this.width;
    }

    draw(ctx) {
        ctx.fillStyle = '#0ff';
        ctx.fillRect(this.x, this.y, this.width, this.height);

        ctx.shadowBlur = 10;
        ctx.shadowColor = '#0ff';
        ctx.fillStyle = 'white';
        ctx.fillRect(this.x + 2, this.y + 2, this.width - 4, this.height - 4);
        ctx.shadowBlur = 0;
    }
}
