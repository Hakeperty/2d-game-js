const KEY_BINDINGS = {
    left: ["ArrowLeft", "KeyA"],
    right: ["ArrowRight", "KeyD"],
    up: ["ArrowUp", "KeyW"],
    jump: ["Space", "KeyW", "ArrowUp"],
    attackLight: ["KeyJ"],
    attackHeavy: ["KeyL"],
    block: ["KeyK"],
    dash: ["ShiftLeft", "ShiftRight"]
};

function now() {
    return performance.now();
}

export class Input {
    constructor() {
        this.keysDown = new Set();
        this.buffered = new Map();
        this.listeners = {
            keydown: this.handleKeyDown.bind(this),
            keyup: this.handleKeyUp.bind(this)
        };
        window.addEventListener("keydown", this.listeners.keydown);
        window.addEventListener("keyup", this.listeners.keyup);
    }

    handleKeyDown(event) {
        const { code } = event;
        this.keysDown.add(code);
        this.recordBuffer(code);
    }

    handleKeyUp(event) {
        const { code } = event;
        this.keysDown.delete(code);
    }

    recordBuffer(code) {
        Object.entries(KEY_BINDINGS).forEach(([action, codes]) => {
            if (codes.includes(code)) {
                this.buffered.set(action, now());
            }
        });
    }

    isDown(action) {
        const codes = KEY_BINDINGS[action];
        if (!codes) return false;
        return codes.some(code => this.keysDown.has(code));
    }

    consumeBuffered(action, bufferWindow = 120) {
        const timestamp = this.buffered.get(action);
        if (timestamp === undefined) return false;
        if (now() - timestamp <= bufferWindow) {
            this.buffered.delete(action);
            return true;
        }
        this.buffered.delete(action);
        return false;
    }

    getHorizontalAxis() {
        const left = this.isDown("left");
        const right = this.isDown("right");
        if (left && right) return 0;
        if (left) return -1;
        if (right) return 1;
        return 0;
    }

    dispose() {
        window.removeEventListener("keydown", this.listeners.keydown);
        window.removeEventListener("keyup", this.listeners.keyup);
        this.keysDown.clear();
        this.buffered.clear();
    }
}
