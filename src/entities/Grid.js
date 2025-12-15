
import { BLOCK_SIZE, COLORS } from '../utils/Constants.js';
import { draw3DBlock } from '../utils/Draw.js';

export class Grid {
    constructor(cols, rows) {
        this.cols = cols;
        this.rows = rows;
        this.grid = Array.from({ length: rows }, () => Array(cols).fill(0));
    }

    reset() {
        this.grid = Array.from({ length: this.rows }, () => Array(this.cols).fill(0));
    }

    // Check if a position is empty (valid for movement)
    isEmpty(c, r) {
        return (
            c >= 0 &&
            c < this.cols &&
            r < this.rows &&
            (r < 0 || this.grid[r][c] === 0)
        );
    }

    // Check if a position is inside bounds (for wall kicks etc)
    isInside(c, r) {
        return c >= 0 && c < this.cols && r < this.rows;
    }

    // Lock a piece into the grid
    lockPiece(piece) {
        piece.shape.forEach((row, r) => {
            row.forEach((value, c) => {
                if (value > 0) {
                    const gx = piece.x + c;
                    const gy = piece.y + r;
                    // Ignore parts above the board (game over check elsewhere)
                    if (gy >= 0) {
                        this.grid[gy][gx] = value;
                    }
                }
            });
        });
    }

    // Clear full lines and return count
    clearLines() {
        let linesCleared = 0;

        for (let r = this.rows - 1; r >= 0; r--) {
            // If row is full (no zeros)
            if (this.grid[r].every(val => val !== 0)) {
                // Remove row
                this.grid.splice(r, 1);
                // Add new empty row at top
                this.grid.unshift(Array(this.cols).fill(0));

                linesCleared++;
                r++; // Check same row index again (since everything moved down)
            }
        }

        return linesCleared;
    }

    // Check if specific row index has any blocks
    hasBlocksInRow(rowIndex) {
        if (rowIndex < 0 || rowIndex >= this.rows) return false;
        return this.grid[rowIndex].some(val => val !== 0);
    }

    draw(ctx) {
        this.grid.forEach((row, r) => {
            row.forEach((value, c) => {
                if (value > 0) {
                    this.drawBlock(ctx, c, r, COLORS[value]);
                }
            });
        });
    }

    drawBlock(ctx, x, y, color) {
        draw3DBlock(ctx, x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, color);
    }
}
