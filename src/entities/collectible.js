export class Collectible {
    constructor({ x, y, radius = 12 }) {
        this.position = { x, y };
        this.radius = radius;
        this.collected = false;
        this.pulse = Math.random() * Math.PI * 2;
    }

    update(delta) {
        this.pulse += delta * 3;
    }

    collect() {
        if (this.collected) return false;
        this.collected = true;
        return true;
    }

    draw(ctx) {
        if (this.collected) return;
    const x = Math.round(this.position.x);
    const y = Math.round(this.position.y);
        const glow = 0.5 + Math.sin(this.pulse) * 0.15;
        ctx.save();
        ctx.translate(x, y);
        ctx.beginPath();
        ctx.fillStyle = `rgba(120, 200, 255, ${0.45 + glow * 0.2})`;
        ctx.shadowColor = "rgba(120, 200, 255, 0.75)";
        ctx.shadowBlur = 18 * glow;
        ctx.arc(0, 0, this.radius + 6 * glow, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    getBounds() {
        return {
            x: this.position.x - this.radius,
            y: this.position.y - this.radius,
            width: this.radius * 2,
            height: this.radius * 2
        };
    }
}
