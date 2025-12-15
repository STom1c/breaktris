
import { Tetromino } from '../entities/Tetromino.js';
import { BLOCK_SIZE, KEY_CODES, PHASES } from '../utils/Constants.js';

export class TetrisPhase {
    constructor(game) {
        this.game = game;
        this.activePiece = null;
        this.dropCounter = 0;
        this.dropInterval = 1000; // 1 second

        // Input throttling
        this.lastMove = 0;
        this.moveRate = 100; // ms
    }

    spawnPiece() {
        if (!this.nextPiece) {
            this.nextPiece = new Tetromino(Math.floor(Math.random() * 7) + 1);
        }

        this.activePiece = this.nextPiece;
        this.activePiece.x = 3;
        this.activePiece.y = -2;

        // Generate new next piece
        this.nextPiece = new Tetromino(Math.floor(Math.random() * 7) + 1);

        // Check immediate collision (Game Over)
        if (!this.isValidMove(this.activePiece.x, this.activePiece.y, this.activePiece.shape)) {
            this.game.gameOver();
        }
    }

    resume() {
        // Just continue? Maybe spawn if null
        if (!this.activePiece) {
            this.spawnPiece();
        }
    }

    update(deltaTime) {
        if (!this.activePiece) {
            this.spawnPiece();
        }

        this.handleInput(deltaTime);

        // Gravity
        this.dropCounter += deltaTime;
        if (this.dropCounter > this.dropInterval) {
            this.drop();
            this.dropCounter = 0;
        }
    }

    handleInput(deltaTime) {
        const now = Date.now();
        if (now - this.lastMove < this.moveRate) return;

        if (this.game.input.isDown(KEY_CODES.LEFT)) {
            this.move(-1);
            this.lastMove = now;
        }
        if (this.game.input.isDown(KEY_CODES.RIGHT)) {
            this.move(1);
            this.lastMove = now;
        }
        if (this.game.input.isDown(KEY_CODES.DOWN)) {
            this.drop(); // Soft drop
            this.lastMove = now;
        }

        // Hard Drop (Space)
        if (this.game.input.isDown(KEY_CODES.SPACE)) {
            this.hardDrop();
            this.lastMove = now + 200; // Debounce to prevent accidental double drops
        }

        // Rotate (Need better debouncing or single-press logic)
        // For now, strict debounce might feel unresponsive. Ideally InputHandler emits events.
        // Let's hack: InputHandler check if key was *just* pressed? 
        // We'll stick to isDown+debounce for movement, but rotation needs "just pressed".
        // To be simple, we'll let it spin if held, but slow.
        if (this.game.input.isDown(KEY_CODES.UP)) {
            this.playerRotate();
            this.lastMove = now + 100; // Extra delay for rotate
        }
    }

    move(dir) {
        if (!this.activePiece) return;
        if (this.isValidMove(this.activePiece.x + dir, this.activePiece.y, this.activePiece.shape)) {
            this.activePiece.x += dir;
        }
    }

    drop() {
        if (!this.activePiece) return;

        if (this.isValidMove(this.activePiece.x, this.activePiece.y + 1, this.activePiece.shape)) {
            this.activePiece.y++;
        } else {
            this.lock();
        }
    }

    hardDrop() {
        if (!this.activePiece) return;

        while (this.activePiece && this.isValidMove(this.activePiece.x, this.activePiece.y + 1, this.activePiece.shape)) {
            this.activePiece.y++;
        }
        // Force lock even if it didn't move (e.g. at bottom)
        if (this.activePiece) {
            this.lock();
        }
    }

    playerRotate() {
        if (!this.activePiece) return;
        const oldShape = this.activePiece.rotate();
        // Wall kick (basic: try moving left/right if stuck)
        if (!this.isValidMove(this.activePiece.x, this.activePiece.y, this.activePiece.shape)) {
            // Try kick right
            if (this.isValidMove(this.activePiece.x + 1, this.activePiece.y, this.activePiece.shape)) {
                this.activePiece.x += 1;
            }
            // Try kick left
            else if (this.isValidMove(this.activePiece.x - 1, this.activePiece.y, this.activePiece.shape)) {
                this.activePiece.x -= 1;
            }
            // Revert
            else {
                this.activePiece.shape = oldShape;
            }
        }
    }

    isValidMove(pX, pY, shape) {
        return shape.every((row, dy) => {
            return row.every((value, dx) => {
                const x = pX + dx;
                const y = pY + dy;
                return (
                    value === 0 ||
                    (this.game.grid.isInside(x, y) && this.game.grid.isEmpty(x, y))
                );
            });
        });
    }

    lock() {
        this.game.grid.lockPiece(this.activePiece);
        const linesCleared = this.game.grid.clearLines();

        if (linesCleared > 0) {
            this.game.addLines(linesCleared);
            this.game.addScore(linesCleared * 100 * linesCleared); // Exponential scoring

            // CHECK TRIGGER: 3 or more lines
            if (linesCleared >= 3) {
                // Determine balls
                const balls = linesCleared; // 3 lines = 3 balls, 4 lines = 4 balls
                this.game.startBreakout(balls);
                this.activePiece = null;
                return; // Stop Tetris phase immediately
            }
        }

        // Check "Top Out" Condition (Block in Row 0)
        if (this.game.grid.hasBlocksInRow(0)) {
            this.game.gameOver();
            return;
        }

        this.activePiece = null; // Will spawn next frame
    }

    draw(ctx) {
        if (this.activePiece) {
            this.activePiece.shape.forEach((row, y) => {
                row.forEach((value, x) => {
                    if (value > 0) {
                        this.game.grid.drawBlock(
                            ctx,
                            this.activePiece.x + x,
                            this.activePiece.y + y,
                            this.activePiece.color
                        );
                    }
                });
            });
        }
    }
}
