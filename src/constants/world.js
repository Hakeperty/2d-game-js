export const TILE_SIZE = 48;
export const LEVEL_COLUMNS = 20;
export const LEVEL_ROWS = 12;

const LEVEL_LAYOUT = [
    "00000000000000000000",
    "00000000000000000000",
    "00000000000002200000",
    "00000022200000000000",
    "00000000000000002200",
    "00002220000000000220",
    "00000000002220000000",
    "00000000000000022200",
    "00011100000000011100",
    "11111110000111111111",
    "11111111111111111111",
    "11111111111111111111"
];

export const LEVELS = [
    {
        name: "Valley of Echoing Steel",
        tiles: LEVEL_LAYOUT.map(row => row.split("").map(Number)),
        backgroundColor: "#0e132b",
        decorationColor: "#1a2b52",
        playerSpawn: { x: 2 * TILE_SIZE, y: 5 * TILE_SIZE },
        enemySpawns: [
            { type: "samurai", x: 11 * TILE_SIZE, y: 5 * TILE_SIZE, patrol: { minX: 9 * TILE_SIZE, maxX: 14 * TILE_SIZE } },
            { type: "shinobi", x: 14 * TILE_SIZE, y: 2.5 * TILE_SIZE, patrol: { minX: 12 * TILE_SIZE, maxX: 17 * TILE_SIZE } }
        ],
        collectibleSpawns: [
            { x: 5 * TILE_SIZE + TILE_SIZE / 2, y: 3 * TILE_SIZE + TILE_SIZE / 2 },
            { x: 16 * TILE_SIZE + TILE_SIZE / 2, y: 1 * TILE_SIZE + TILE_SIZE / 2 }
        ]
    }
];

export const SOLID_TILES = new Set([1, 2]);

export const PHYSICS = {
    gravity: 2200,
    terminalVelocity: 1600,
    groundDrag: 2200,
    airDrag: 800,
    moveAcceleration: 2200,
    maxRunSpeed: 320,
    jumpImpulse: 860,
    coyoteTime: 0.12,
    jumpBuffer: 0.12
};

export const WORLD = {
    width: LEVEL_COLUMNS * TILE_SIZE,
    height: LEVEL_ROWS * TILE_SIZE
};
