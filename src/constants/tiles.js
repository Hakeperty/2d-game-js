export const TILE_IDS = {
    air: 0,
    ground: 1,
    platform: 2
};

const toPath = (index) => `tile_map/1 Tiles/Tile_${index.toString().padStart(2, "0")}.png`;

export const TILE_VARIANTS = {
    [TILE_IDS.ground]: {
        rows: {
            top: {
                left: toPath(1),
                center: toPath(2),
                right: toPath(3),
                single: toPath(2)
            },
            mid: {
                left: toPath(13),
                center: toPath(14),
                right: toPath(15),
                single: toPath(14)
            },
            bottom: {
                left: toPath(25),
                center: toPath(26),
                right: toPath(27),
                single: toPath(26)
            }
        },
        innerCorners: {
            topLeft: toPath(31),
            topRight: toPath(32)
        }
    },
    [TILE_IDS.platform]: {
        main: {
            left: toPath(5),
            center: toPath(6),
            right: toPath(7),
            single: toPath(6)
        },
        underside: toPath(18)
    }
};

export const TILE_ASSETS = new Set([
    ...Object.values(TILE_VARIANTS[TILE_IDS.ground].rows).flatMap(variant => Object.values(variant)),
    TILE_VARIANTS[TILE_IDS.ground].innerCorners.topLeft,
    TILE_VARIANTS[TILE_IDS.ground].innerCorners.topRight,
    ...Object.values(TILE_VARIANTS[TILE_IDS.platform].main),
    TILE_VARIANTS[TILE_IDS.platform].underside
]);
