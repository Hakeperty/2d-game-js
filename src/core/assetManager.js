export class AssetManager {
    constructor() {
        this.images = new Map();
        this.characters = new Map();
    }

    loadImage(path) {
        if (this.images.has(path)) {
            const cached = this.images.get(path);
            if (cached instanceof Promise) {
                return cached;
            }
            return Promise.resolve(cached);
        }

        const promise = new Promise((resolve, reject) => {
            const image = new Image();
            image.onload = () => resolve(image);
            image.onerror = reject;
            image.src = path;
        }).then(image => {
            this.images.set(path, image);
            return image;
        });

        this.images.set(path, promise);
        return promise;
    }

    getImage(path) {
        const cached = this.images.get(path);
        if (!cached) return null;
        if (cached instanceof Promise) return null;
        return cached;
    }

    async loadCharacter(key, config) {
        if (this.characters.has(key)) {
            return this.characters.get(key);
        }

        const animations = {};
        const entries = Object.entries(config.animations);
        await Promise.all(entries.map(async ([name, data]) => {
            const imagePath = `${config.basePath}/${data.sheet}`;
            const image = await this.loadImage(imagePath);
            const frames = Math.max(1, data.frames ?? 1);

            animations[name] = {
                name,
                image,
                frames,
                frameRate: data.frameRate ?? 8,
                loop: data.loop ?? true,
                frameWidth: image.width / frames,
                frameHeight: image.height,
                startFrame: data.startFrame ?? 0,
                endFrame: data.endFrame ?? frames - 1,
                pivot: data.pivot ?? { x: 0.5, y: 0.85 }
            };
        }));

        const bundle = {
            key,
            displayName: config.displayName ?? key,
            scale: config.scale ?? 1,
            defaultAnimation: config.defaultAnimation ?? entries[0]?.[0] ?? "idle",
            animations
        };

        this.characters.set(key, bundle);
        return bundle;
    }
}
