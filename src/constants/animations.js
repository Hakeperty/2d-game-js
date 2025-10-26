export const CHARACTER_CONFIG = {
    fighter: {
        displayName: "Ronin",
        scale: 2.2,
        basePath: "sprite/Fighter",
        defaultAnimation: "idle",
        animations: {
            idle: { sheet: "Idle.png", frames: 10, frameRate: 8, loop: true },
            run: { sheet: "Run.png", frames: 8, frameRate: 12, loop: true },
            walk: { sheet: "Walk.png", frames: 10, frameRate: 10, loop: true },
            jump: { sheet: "Jump.png", frames: 10, frameRate: 12, loop: false },
            fall: { sheet: "Jump.png", frames: 10, frameRate: 12, loop: false, startFrame: 6 },
            attackLight: { sheet: "Attack_1.png", frames: 6, frameRate: 16, loop: false },
            attackHeavy: { sheet: "Attack_2.png", frames: 6, frameRate: 18, loop: false },
            attackCombo: { sheet: "Attack_3.png", frames: 8, frameRate: 18, loop: false },
            block: { sheet: "Shield.png", frames: 10, frameRate: 12, loop: false },
            hurt: { sheet: "Hurt.png", frames: 3, frameRate: 10, loop: false },
            dead: { sheet: "Dead.png", frames: 10, frameRate: 10, loop: false }
        }
    },
    samurai: {
        displayName: "Samurai",
        scale: 2.1,
        basePath: "sprite/Samurai",
        defaultAnimation: "idle",
        animations: {
            idle: { sheet: "Idle.png", frames: 10, frameRate: 8, loop: true },
            run: { sheet: "Run.png", frames: 8, frameRate: 11, loop: true },
            jump: { sheet: "Jump.png", frames: 10, frameRate: 12, loop: false },
            attack: { sheet: "Attack_1.png", frames: 6, frameRate: 16, loop: false },
            block: { sheet: "Shield.png", frames: 10, frameRate: 10, loop: false },
            hurt: { sheet: "Hurt.png", frames: 3, frameRate: 10, loop: false },
            dead: { sheet: "Dead.png", frames: 10, frameRate: 10, loop: false }
        }
    },
    shinobi: {
        displayName: "Shinobi",
        scale: 2,
        basePath: "sprite/Shinobi",
        defaultAnimation: "idle",
        animations: {
            idle: { sheet: "Idle.png", frames: 10, frameRate: 8, loop: true },
            run: { sheet: "Run.png", frames: 8, frameRate: 14, loop: true },
            jump: { sheet: "Jump.png", frames: 10, frameRate: 12, loop: false },
            attack: { sheet: "Attack_2.png", frames: 6, frameRate: 18, loop: false },
            block: { sheet: "Shield.png", frames: 10, frameRate: 12, loop: false },
            hurt: { sheet: "Hurt.png", frames: 3, frameRate: 10, loop: false },
            dead: { sheet: "Dead.png", frames: 10, frameRate: 10, loop: false }
        }
    }
};

export const EFFECTS = {
    collectiblePulse: 4,
    collectibleGlow: "rgba(138, 180, 255, 0.45)",
    slashColor: "rgba(255, 216, 120, 0.8)"
};
