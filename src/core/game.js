import { AssetManager } from "./assetManager.js";
import { Input } from "./input.js";
import { World } from "./world.js";
import { CHARACTER_CONFIG } from "../constants/animations.js";
import { LEVELS } from "../constants/world.js";
import { TILE_ASSETS } from "../constants/tiles.js";
import { Player } from "../entities/player.js";
import { Enemy } from "../entities/enemy.js";
import { Collectible } from "../entities/collectible.js";

export class Game {
    constructor({ canvas, context, input }) {
        this.canvas = canvas;
        this.ctx = context;
        this.input = input ?? new Input();
        this.assetManager = new AssetManager();
        this.lastTime = 0;
        this.accumulator = 0;
        this.delta = 0;
        this.currentLevelIndex = 0;
        this.running = false;
        this.entities = [];
        this.enemies = [];
        this.collectibles = [];
        this.effects = [];
        this.parallax = {
            gradientAlpha: 0.35,
            flicker: 0
        };
    }

    async load() {
        const levelData = LEVELS[this.currentLevelIndex];
        await Promise.all(Array.from(TILE_ASSETS).map(path => this.assetManager.loadImage(path)));
        this.world = new World(levelData, this.assetManager);

        const fighter = await this.assetManager.loadCharacter("fighter", CHARACTER_CONFIG.fighter);
        const samurai = await this.assetManager.loadCharacter("samurai", CHARACTER_CONFIG.samurai);
        const shinobi = await this.assetManager.loadCharacter("shinobi", CHARACTER_CONFIG.shinobi);

        this.player = new Player({
            animations: fighter,
            position: { x: levelData.playerSpawn.x, y: levelData.playerSpawn.y },
            input: this.input,
            world: this.world
        });

        this.enemies = levelData.enemySpawns.map(spawn => {
            const bundle = spawn.type === "shinobi" ? shinobi : samurai;
            return new Enemy({
                animations: bundle,
                position: { x: spawn.x, y: spawn.y },
                patrol: spawn.patrol,
                world: this.world
            });
        });

        this.collectibles = levelData.collectibleSpawns.map(spawn => new Collectible(spawn));
    }

    start() {
        this.running = true;
        this.lastTime = performance.now();
        const loop = (timestamp) => {
            if (!this.running) return;
            const delta = (timestamp - this.lastTime) / 1000;
            this.lastTime = timestamp;
            this.update(Math.min(delta, 1 / 30));
            this.render();
            requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
    }

    stop() {
        this.running = false;
        this.input?.dispose?.();
    }

    update(delta) {
        this.parallax.flicker += delta * 0.5;
        this.player.update(delta, {
            enemies: this.enemies,
            onPlayerHit: (enemy, hitbox) => this.spawnSlashEffect(hitbox, { r: 255, g: 198, b: 120 }),
            collectibles: this.collectibles
        });

        for (const enemy of this.enemies) {
            enemy.update(delta, {
                player: this.player,
                onEnemyHit: (source, hitbox) => this.spawnSlashEffect(hitbox, { r: 180, g: 90, b: 255 })
            });
        }

        for (const collectible of this.collectibles) {
            collectible.update(delta);
            if (collectible.collected) continue;
            if (rectIntersects(collectible.getBounds(), this.player.getBounds())) {
                if (collectible.collect()) {
                    this.player.energy = Math.min(100, this.player.energy + 15);
                }
            }
        }

        this.effects = this.effects.filter(effect => {
            effect.life -= delta;
            return effect.life > 0;
        });
    }

    spawnSlashEffect(hitbox, color) {
        this.effects.push({
            x: hitbox.x,
            y: hitbox.y,
            width: hitbox.width,
            height: hitbox.height,
            color,
            life: 0.18
        });
    }

    render() {
        const ctx = this.ctx;
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.renderBackground(ctx);
        this.world.render(ctx);
        this.collectibles.forEach(collectible => collectible.draw(ctx));
        this.effects.forEach(effect => drawSlash(ctx, effect));
        this.enemies.forEach(enemy => enemy.draw(ctx));
        this.player.draw(ctx);
        this.drawHud(ctx);
    }

    renderBackground(ctx) {
        ctx.save();
        const gradient = ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, "#070c1e");
        gradient.addColorStop(1, "#131f44");
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        ctx.globalAlpha = 0.25 + Math.sin(this.parallax.flicker) * 0.05;
        ctx.fillStyle = "rgba(38, 68, 128, 0.35)";
        for (let i = 0; i < 6; i += 1) {
            const width = this.canvas.width;
            const height = this.canvas.height / 3;
            const offset = Math.sin(this.parallax.flicker * (0.6 + i * 0.17)) * 45;
            ctx.fillRect(-20 + offset, i * height * 0.5, width + 40, height * 0.3);
        }
        ctx.restore();
    }

    drawHud(ctx) {
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
        ctx.fillRect(20, 20, 240, 18);
        ctx.fillRect(20, 48, 160, 12);

        const hpRatio = Math.max(0, this.player.health) / 100;
        ctx.fillStyle = "rgba(255, 110, 110, 0.85)";
        ctx.fillRect(20, 20, 240 * hpRatio, 18);

        const energyRatio = Math.min(1, this.player.energy / 100);
        ctx.fillStyle = "rgba(110, 220, 255, 0.75)";
        ctx.fillRect(20, 48, 160 * energyRatio, 12);

        ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
        ctx.font = "14px 'Segoe UI', sans-serif";
        ctx.fillText("Health", 22, 17);
        ctx.fillText("Focus", 22, 45);
        ctx.restore();
    }
}

function drawSlash(ctx, effect) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, effect.life / 0.18);
    ctx.fillStyle = `rgba(${effect.color.r}, ${effect.color.g}, ${effect.color.b}, 0.45)`;
    const x = Math.round(effect.x);
    const y = Math.round(effect.y);
    const width = Math.round(effect.width);
    const height = Math.round(effect.height);
    ctx.fillRect(x, y, width, height);
    ctx.restore();
}

function rectIntersects(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}
