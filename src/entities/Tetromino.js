
import { COLORS } from '../utils/Constants.js';

const SHAPES = [
    [],
    [[1, 1, 1], [0, 1, 0]], // T
    [[1, 1], [1, 1]],       // O
    [[0, 1, 1], [1, 1, 0]], // S
    [[1, 1, 0], [0, 1, 1]], // Z
    [[0, 0, 1], [1, 1, 1]], // L
    [[1, 0, 0], [1, 1, 1]], // J
    [[1, 1, 1, 1]],         // I
];

export class Tetromino {
    constructor(typeId) {
        this.typeId = typeId;
        this.color = COLORS[typeId];
        this.shape = SHAPES[typeId];

        // Spawn position
        this.x = 3;
        this.y = -2;
    }

    // Basic matrix rotation
    rotate() {
        const N = this.shape.length;
        const M = this.shape[0].length;

        // Transpose + Reverse rows = 90 deg rotation
        const newShape = Array.from({ length: M }, () => Array(N).fill(0));

        for (let y = 0; y < N; y++) {
            for (let x = 0; x < M; x++) {
                newShape[x][N - 1 - y] = this.shape[y][x];
            }
        }

        const oldShape = this.shape;
        this.shape = newShape;

        return oldShape; // Return old shape in case we need to revert
    }
}
