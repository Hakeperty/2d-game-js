import { Entity } from "./entity.js";
import { PHYSICS, TILE_SIZE } from "../constants/world.js";

export class Enemy extends Entity {
    constructor({ animations, position, world, patrol }) {
        super({
            animations,
            position,
            size: { width: 34, height: 56 },
            scale: animations.scale ?? 2
        });
        this.world = world;
        this.hitboxOffset = { x: -16, y: -8 };
        this.patrol = patrol ?? { minX: position.x - TILE_SIZE, maxX: position.x + TILE_SIZE };
        this.speed = 120;
        this.detectionRange = 340;
        this.attackRange = 68;
        this.attackTimer = 0;
        this.attackCooldown = 0;
        this.onGround = false;
    }

    isAttacking() {
        return this.attackTimer > 0;
    }

    think(delta, player) {
        if (!player || player.health <= 0) {
            return this.patrolBehavior(delta);
        }

        const dx = player.position.x - this.position.x;
        const dy = player.position.y - this.position.y;
        const distance = Math.hypot(dx, dy);
        this.facing = dx < 0 ? -1 : 1;

        if (distance <= this.attackRange && this.attackCooldown <= 0 && this.onGround) {
            this.startAttack();
            return;
        }

        if (distance <= this.detectionRange) {
            this.velocity.x = Math.sign(dx) * this.speed;
        } else {
            this.patrolBehavior(delta);
        }
    }

    patrolBehavior() {
        if (this.position.x <= this.patrol.minX) {
            this.velocity.x = this.speed;
            this.facing = 1;
        } else if (this.position.x >= this.patrol.maxX) {
            this.velocity.x = -this.speed;
            this.facing = -1;
        }
    }

    startAttack() {
        this.attackTimer = 0.48;
        this.attackCooldown = 1.2;
        this.velocity.x = 0;
        this.setAnimation("attack", true);
    }

    updateAttack(delta, player, onHit) {
        if (this.attackTimer > 0) {
            this.attackTimer -= delta;
            if (this.attackTimer <= 0) {
                this.attackTimer = 0;
                this.attackCooldown = 0.8;
            } else if (this.attackTimer < 0.32 && player && player.health > 0) {
                const hitbox = this.getAttackHitbox();
                if (rectIntersects(hitbox, player.getBounds())) {
                    const blocked = player.blocking;
                    if (player.takeDamage(blocked ? 12 : 18) && onHit) {
                        onHit(this, hitbox);
                    }
                }
            }
        }
        if (this.attackCooldown > 0) {
            this.attackCooldown = Math.max(0, this.attackCooldown - delta);
        }
    }

    getAttackHitbox() {
        const width = this.size.width * 1.3;
        const height = this.size.height * 0.5;
        const offsetX = this.facing === 1 ? this.size.width * 0.4 : -width - this.size.width * 0.2;
        return {
            x: this.position.x + this.hitboxOffset.x + offsetX,
            y: this.position.y + this.hitboxOffset.y + this.size.height * 0.4,
            width,
            height
        };
    }

    applyHorizontal(delta) {
        this.position.x += this.velocity.x * delta;
        const bounds = this.getBounds();
        const tiles = this.world.getTilesInRect(bounds);
        for (const tile of tiles) {
            if (this.velocity.x > 0) {
                this.position.x = tile.x - bounds.width - this.hitboxOffset.x - 0.01;
            } else if (this.velocity.x < 0) {
                this.position.x = tile.x + tile.width - this.hitboxOffset.x + 0.01;
            }
            this.velocity.x = 0;
            Object.assign(bounds, this.getBounds());
        }
    }

    applyVertical(delta) {
        this.position.y += this.velocity.y * delta;
        this.onGround = false;
        const bounds = this.getBounds();
        const tiles = this.world.getTilesInRect(bounds);
        for (const tile of tiles) {
            if (this.velocity.y > 0) {
                this.position.y = tile.y - bounds.height - this.hitboxOffset.y - 0.01;
                this.onGround = true;
            } else if (this.velocity.y < 0) {
                this.position.y = tile.y + tile.height - this.hitboxOffset.y + 0.01;
            }
            this.velocity.y = 0;
            Object.assign(bounds, this.getBounds());
        }
    }

    applyGravity(delta) {
        this.velocity.y += PHYSICS.gravity * delta;
        if (this.velocity.y > PHYSICS.terminalVelocity) {
            this.velocity.y = PHYSICS.terminalVelocity;
        }
    }

    updateState() {
        if (this.health <= 0) {
            this.setAnimation("dead");
            return;
        }
        if (this.isAttacking()) {
            this.setAnimation("attack");
            return;
        }
        if (!this.onGround) {
            this.setAnimation("jump");
            return;
        }
        if (Math.abs(this.velocity.x) > 10) {
            this.setAnimation("run");
        } else {
            this.setAnimation("idle");
        }
    }

    update(delta, context) {
        if (this.health <= 0) {
            super.update(delta);
            return;
        }
        const player = context?.player;
        this.think(delta, player);
        this.applyGravity(delta);
        this.applyHorizontal(delta);
        this.applyVertical(delta);
        this.updateAttack(delta, player, context?.onEnemyHit);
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
