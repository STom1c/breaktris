
export const COLS = 10;
export const ROWS = 20;
export const BLOCK_SIZE = 30;
export const CANVAS_WIDTH = COLS * BLOCK_SIZE;
export const CANVAS_HEIGHT = ROWS * BLOCK_SIZE;

export const COLORS = [
    null,
    '#FF0D72', // T - Magenta
    '#0DC2FF', // O - Cyan
    '#0DFF72', // S - Green
    '#F538FF', // Z - Purple (Custom neon)
    '#FF8E0D', // L - Orange
    '#FFE138', // J - Yellow
    '#3877FF', // I - Blue
];

export const KEY_CODES = {
    LEFT: 'ArrowLeft',
    RIGHT: 'ArrowRight',
    UP: 'ArrowUp', // Rotate
    DOWN: 'ArrowDown', // Soft Drop
    SPACE: 'Space', // Hard Drop / Shoot
    ENTER: 'Enter', // Start
    P: 'KeyP',
    R: 'KeyR',
    L: 'KeyL',
    ESC: 'Escape',
};

export const PHASES = {
    TETRIS: 'TETRIS',
    BREAKOUT: 'BREAKOUT',
    GAME_OVER: 'GAME_OVER'
};
