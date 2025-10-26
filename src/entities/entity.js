export class Entity {
    constructor({ animations, position, size, scale }) {
        this.animations = animations.animations ?? animations;
        this.scale = scale ?? animations.scale ?? 1;
        this.defaultAnimation = animations.defaultAnimation ?? "idle";
        this.position = { x: position.x, y: position.y };
        this.velocity = { x: 0, y: 0 };
        this.size = { width: size?.width ?? 38, height: size?.height ?? 64 };
        this.facing = 1;
        this.state = "idle";
        this.frame = 0;
        this.frameTimer = 0;
        this.currentAnimation = null;
        this.looping = true;
        this.finished = false;
        this.hitboxOffset = { x: 0, y: 0 };
        this.health = 100;
        this.invulnerableTimer = 0;
        this.setAnimation(this.defaultAnimation, true);
    }

    setAnimation(name, force = false) {
        if (!force && this.currentAnimation?.name === name) {
            return;
        }
        const anim = this.animations[name];
        if (!anim) return;
        this.currentAnimation = anim;
        this.frame = anim.startFrame ?? 0;
        this.frameTimer = 0;
        this.looping = anim.loop ?? true;
        this.finished = false;
    }

    updateAnimation(delta) {
        if (!this.currentAnimation) return;
        const anim = this.currentAnimation;
        const frameDuration = 1 / (anim.frameRate ?? 8);
        this.frameTimer += delta;
        while (this.frameTimer >= frameDuration) {
            this.frameTimer -= frameDuration;
            this.frame += 1;
            if (this.frame > (anim.endFrame ?? anim.frames - 1)) {
                if (this.looping) {
                    this.frame = anim.startFrame ?? 0;
                } else {
                    this.frame = anim.endFrame ?? anim.frames - 1;
                    this.finished = true;
                    break;
                }
            }
        }
    }

    getBounds() {
        return {
            x: this.position.x + this.hitboxOffset.x,
            y: this.position.y + this.hitboxOffset.y,
            width: this.size.width,
            height: this.size.height
        };
    }

    intersects(other) {
        const a = this.getBounds();
        const b = other.getBounds();
        return (
            a.x < b.x + b.width &&
            a.x + a.width > b.x &&
            a.y < b.y + b.height &&
            a.y + a.height > b.y
        );
    }

    takeDamage(amount) {
        if (this.invulnerableTimer > 0) return false;
        this.health = Math.max(0, this.health - amount);
        this.invulnerableTimer = 0.5;
        if (this.health <= 0) {
            this.setAnimation("dead", true);
            this.finished = true;
        } else {
            this.setAnimation("hurt", true);
        }
        return true;
    }

    update(delta) {
        if (this.invulnerableTimer > 0) {
            this.invulnerableTimer = Math.max(0, this.invulnerableTimer - delta);
        }
        this.updateAnimation(delta);
    }

    draw(ctx) {
        if (!this.currentAnimation) return;
        const anim = this.currentAnimation;
        const frameWidth = anim.frameWidth;
        const frameHeight = anim.frameHeight;
        const sx = Math.floor(this.frame) * frameWidth;
        const sy = 0;
        const dw = frameWidth * this.scale;
        const dh = frameHeight * this.scale;
        const pivotX = anim.pivot?.x ?? 0.5;
        const pivotY = anim.pivot?.y ?? 1;
        const dx = this.position.x + this.size.width / 2;
        const dy = this.position.y + this.size.height;
        const drawX = Math.round(dx);
        const drawY = Math.round(dy);

        ctx.save();
        ctx.translate(drawX, drawY);
        ctx.scale(this.facing, 1);
        ctx.drawImage(
            anim.image,
            sx,
            sy,
            frameWidth,
            frameHeight,
            Math.round(-dw * pivotX),
            Math.round(-dh * pivotY),
            dw,
            dh
        );
        ctx.restore();
    }
}
