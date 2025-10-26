import { Entity } from "./entity.js";
import { PHYSICS, TILE_SIZE } from "../constants/world.js";

export class Player extends Entity {
    constructor({ animations, position, input, world }) {
        super({
            animations,
            position,
            size: { width: 36, height: 58 },
            scale: animations.scale ?? 1.9
        });
        this.input = input;
        this.world = world;
        this.hitboxOffset = { x: -18, y: -6 };
        this.health = 100;
        this.energy = 0;
        this.onGround = false;
        this.coyoteTimer = 0;
        this.attackTimer = 0;
        this.attackName = null;
        this.attackHit = false;
        this.comboStep = 0;
        this.comboWindow = 0;
        this.blocking = false;
        this.jumpBuffer = 0;
    }

    isAttacking() {
        return this.attackTimer > 0;
    }

    startAttack(name, duration) {
        this.attackTimer = duration;
        this.attackName = name;
        this.attackHit = false;
        this.setAnimation(name, true);
    }

    applyHorizontalMovement(delta) {
        const axis = this.input.getHorizontalAxis();
        const acceleration = PHYSICS.moveAcceleration;

        if (axis !== 0) {
            this.velocity.x += axis * acceleration * delta;
            this.facing = axis < 0 ? -1 : 1;
        } else {
            const drag = this.onGround ? PHYSICS.groundDrag : PHYSICS.airDrag;
            const dragAmount = drag * delta;
            if (Math.abs(this.velocity.x) <= dragAmount) {
                this.velocity.x = 0;
            } else {
                this.velocity.x -= Math.sign(this.velocity.x) * dragAmount;
            }
        }

        const maxSpeed = PHYSICS.maxRunSpeed;
        this.velocity.x = Math.max(-maxSpeed, Math.min(maxSpeed, this.velocity.x));
    }

    applyGravity(delta) {
        this.velocity.y += PHYSICS.gravity * delta;
        if (this.velocity.y > PHYSICS.terminalVelocity) {
            this.velocity.y = PHYSICS.terminalVelocity;
        }
    }

    attemptJump(delta) {
        if (this.onGround) {
            this.coyoteTimer = PHYSICS.coyoteTime;
        } else if (this.coyoteTimer > 0) {
            this.coyoteTimer = Math.max(0, this.coyoteTimer - delta);
        }

        const wantsJump = this.input.consumeBuffered("jump", PHYSICS.jumpBuffer * 1000);
        if (wantsJump && (this.onGround || this.coyoteTimer > 0)) {
            this.velocity.y = -PHYSICS.jumpImpulse;
            this.onGround = false;
            this.coyoteTimer = 0;
        }
    }

    moveAndCollide(delta) {
        this.position.x += this.velocity.x * delta;
        this.resolveCollisions("x");

    this.position.y += this.velocity.y * delta;
        this.onGround = false;
    this.resolveCollisions("y");

        // Clamp within world bounds
        const minX = -this.size.width * 0.2;
        const maxX = this.world.width - this.size.width * 0.8;
        this.position.x = Math.min(Math.max(this.position.x, minX), maxX);
        const maxY = this.world.height - this.size.height;
        this.position.y = Math.min(Math.max(this.position.y, -TILE_SIZE), maxY);
    }

    resolveCollisions(axis) {
        const bounds = this.getBounds();
        const tiles = this.world.getTilesInRect(bounds);
        for (const tile of tiles) {
            if (axis === "x") {
                if (this.velocity.x > 0) {
                    this.position.x = tile.x - bounds.width - this.hitboxOffset.x - 0.01;
                } else if (this.velocity.x < 0) {
                    this.position.x = tile.x + tile.width - this.hitboxOffset.x + 0.01;
                }
                this.velocity.x = 0;
                Object.assign(bounds, this.getBounds());
            } else {
                if (this.velocity.y > 0) {
                    this.position.y = tile.y - bounds.height - this.hitboxOffset.y - 0.01;
                    this.velocity.y = 0;
                    this.onGround = true;
                } else if (this.velocity.y < 0) {
                    this.position.y = tile.y + tile.height - this.hitboxOffset.y + 0.01;
                    this.velocity.y = 0;
                }
                Object.assign(bounds, this.getBounds());
            }
        }
    }

    updateAttacks(delta, enemies, onHit) {
        if (this.attackTimer > 0) {
            this.attackTimer -= delta;
            if (!this.attackHit && enemies?.length) {
                const hitbox = this.getAttackHitbox();
                for (const enemy of enemies) {
                    if (enemy.health <= 0) continue;
                    if (rectIntersects(hitbox, enemy.getBounds())) {
                        const dealt = enemy.takeDamage(25);
                        if (dealt && onHit) {
                            onHit(enemy, hitbox);
                        }
                        this.attackHit = true;
                        break;
                    }
                }
            }
            if (this.attackTimer <= 0) {
                this.attackTimer = 0;
                this.attackName = null;
                this.attackHit = false;
            }
        } else {
            if (this.input.consumeBuffered("attackHeavy", 180)) {
                this.startAttack("attackHeavy", 0.55);
            } else if (this.input.consumeBuffered("attackLight", 180)) {
                const comboIndex = (this.comboStep % 2) === 1 ? "attackCombo" : "attackLight";
                this.startAttack(comboIndex, 0.4);
                this.comboStep = (this.comboStep + 1) % 3;
                this.comboWindow = 0.35;
            }
        }

        if (this.comboWindow > 0) {
            this.comboWindow = Math.max(0, this.comboWindow - delta);
            if (this.comboWindow === 0) {
                this.comboStep = 0;
            }
        }
    }

    getAttackHitbox() {
        const width = this.size.width * 1.6;
        const height = this.size.height * 0.6;
        const offsetX = this.facing === 1 ? this.size.width * 0.5 : -width - this.size.width * 0.1;
        return {
            x: this.position.x + this.hitboxOffset.x + offsetX,
            y: this.position.y + this.hitboxOffset.y + this.size.height * 0.35,
            width,
            height
        };
    }

    updateState() {
        if (this.health <= 0) {
            this.setAnimation("dead");
            return;
        }

        this.blocking = this.input.isDown("block") && !this.isAttacking();
        if (this.blocking) {
            this.setAnimation("block");
            return;
        }

        if (this.isAttacking() && this.attackName) {
            this.setAnimation(this.attackName);
            return;
        }

        if (!this.onGround) {
            this.setAnimation(this.velocity.y < 0 ? "jump" : "fall");
            return;
        }

        const speed = Math.abs(this.velocity.x);
        if (speed > 20) {
            this.setAnimation(speed > PHYSICS.maxRunSpeed * 0.7 ? "run" : "walk");
        } else {
            this.setAnimation("idle");
        }
    }

    takeDamage(amount) {
        if (this.blocking) {
            amount *= 0.35;
        }
        const took = super.takeDamage(amount);
        if (took) {
            this.velocity.x += -this.facing * 140;
            this.velocity.y = -220;
        }
        return took;
    }

    update(delta, context) {
        this.applyHorizontalMovement(delta);
        this.applyGravity(delta);
        this.attemptJump(delta);
        this.moveAndCollide(delta);
        this.updateAttacks(delta, context?.enemies, context?.onPlayerHit);
        this.updateState();
        super.update(delta);
    }
}

function rectIntersects(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}
