
import { KEY_CODES } from '../utils/Constants.js';

export class InputHandler {
    constructor() {
        this.keys = {};
        this.pressed = {}; // Keys pressed this frame (or since last clear)

        window.addEventListener('keydown', (e) => {
            if (!this.keys[e.code]) {
                this.pressed[e.code] = true;
            }
            this.keys[e.code] = true;
            // Prevent default scrolling for arrow keys
            if ([KEY_CODES.UP, KEY_CODES.DOWN, KEY_CODES.LEFT, KEY_CODES.RIGHT, KEY_CODES.SPACE].includes(e.code)) {
                e.preventDefault();
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
    }

    isDown(keyCode) {
        return this.keys[keyCode] === true;
    }

    isPressed(keyCode) {
        if (this.pressed[keyCode]) {
            this.pressed[keyCode] = false; // Consume event
            return true;
        }
        return false;
    }
}
