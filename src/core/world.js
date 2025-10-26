import { SOLID_TILES, TILE_SIZE } from "../constants/world.js";
import { TILE_VARIANTS, TILE_IDS } from "../constants/tiles.js";

export class World {
    constructor(level, assetManager) {
        this.level = level;
        this.tileSize = TILE_SIZE;
        this.tiles = level.tiles;
        this.columns = this.tiles[0].length;
        this.rows = this.tiles.length;
        this.width = this.columns * this.tileSize;
        this.height = this.rows * this.tileSize;
        this.backgroundColor = level.backgroundColor ?? "#111";
        this.decorationColor = level.decorationColor ?? "#1d2750";
        this.assetManager = assetManager;
    }

    tileToWorld(tx, ty) {
        return {
            x: tx * this.tileSize,
            y: ty * this.tileSize
        };
    }

    worldToTile(x, y) {
        return {
            tx: Math.floor(x / this.tileSize),
            ty: Math.floor(y / this.tileSize)
        };
    }

    getTile(tx, ty) {
        if (tx < 0 || ty < 0 || tx >= this.columns || ty >= this.rows) {
            return 1; // treat out of bounds as solid
        }
        return this.tiles[ty][tx];
    }

    isSolidTile(tx, ty) {
        return SOLID_TILES.has(this.getTile(tx, ty));
    }

    getTilesInRect(rect) {
        const { x, y, width, height } = rect;
        const minTileX = Math.floor(x / this.tileSize);
        const maxTileX = Math.floor((x + width) / this.tileSize);
        const minTileY = Math.floor(y / this.tileSize);
        const maxTileY = Math.floor((y + height) / this.tileSize);

        const tiles = [];
        for (let ty = minTileY; ty <= maxTileY; ty += 1) {
            for (let tx = minTileX; tx <= maxTileX; tx += 1) {
                const tile = this.getTile(tx, ty);
                if (SOLID_TILES.has(tile)) {
                    tiles.push({
                        tx,
                        ty,
                        tile,
                        x: tx * this.tileSize,
                        y: ty * this.tileSize,
                        width: this.tileSize,
                        height: this.tileSize
                    });
                }
            }
        }
        return tiles;
    }

    render(ctx) {
    ctx.save();
        for (let ty = 0; ty < this.rows; ty += 1) {
            for (let tx = 0; tx < this.columns; tx += 1) {
                const tile = this.tiles[ty][tx];
                if (!SOLID_TILES.has(tile)) continue;
                const x = tx * this.tileSize;
                const y = ty * this.tileSize;
                const spritePath = this.getTileSprite(tile, tx, ty);
                if (spritePath) {
                    const image = this.assetManager?.getImage(spritePath);
                    if (image) {
                        ctx.drawImage(image, x, y, this.tileSize, this.tileSize);
                        continue;
                    }
                }

                ctx.fillStyle = tile === TILE_IDS.ground ? "#1f335f" : "#2b4485";
                ctx.fillRect(x, y, this.tileSize, this.tileSize);
            }
        }
        ctx.restore();
    }

    getTileSprite(tile, tx, ty) {
        if (tile === TILE_IDS.ground) {
            return this.getGroundSprite(tx, ty);
        }
        if (tile === TILE_IDS.platform) {
            return this.getPlatformSprite(tx, ty);
        }
        return null;
    }

    getGroundSprite(tx, ty) {
        const neighbors = this.neighborFlags(tx, ty, TILE_IDS.ground);

        const row = !neighbors.up ? "top" : (neighbors.down ? "mid" : "bottom");
        let column = "center";
        if (!neighbors.left && !neighbors.right) {
            column = "single";
        } else if (!neighbors.left) {
            column = "left";
        } else if (!neighbors.right) {
            column = "right";
        }

        const rows = TILE_VARIANTS[TILE_IDS.ground].rows;
        const sprite = rows[row]?.[column] ?? rows[row]?.center;
        return sprite ?? null;
    }

    getPlatformSprite(tx, ty) {
        const neighbors = this.neighborFlags(tx, ty, TILE_IDS.platform);
        let column = "center";
        if (!neighbors.left && !neighbors.right) {
            column = "single";
        } else if (!neighbors.left) {
            column = "left";
        } else if (!neighbors.right) {
            column = "right";
        }
        const main = TILE_VARIANTS[TILE_IDS.platform].main;
        return main[column] ?? main.center;
    }

    neighborFlags(tx, ty, tileType) {
        return {
            up: this.isTileType(tx, ty - 1, tileType),
            down: this.isTileType(tx, ty + 1, tileType),
            left: this.isTileType(tx - 1, ty, tileType),
            right: this.isTileType(tx + 1, ty, tileType)
        };
    }

    isTileType(tx, ty, tileType) {
        if (tx < 0 || ty < 0 || tx >= this.columns || ty >= this.rows) {
            return false;
        }
        return this.tiles[ty][tx] === tileType;
    }
}
