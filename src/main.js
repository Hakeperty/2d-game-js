import { Game } from "./core/game.js";
import { Input } from "./core/input.js";

async function bootstrap() {
    const canvas = document.getElementById("game");
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    const input = new Input();
    const game = new Game({ canvas, context: ctx, input });

    try {
        ctx.fillStyle = "#0c122c";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "rgba(255,255,255,0.75)";
        ctx.font = "18px 'Segoe UI', sans-serif";
        ctx.fillText("Forging blades and loading sprites...", 40, canvas.height / 2);

        await game.load();
        adjustCanvasToWorld(canvas, game.world);
        game.start();
    } catch (error) {
        console.error("Failed to start the game", error);
        ctx.fillStyle = "rgba(255, 120, 120, 0.9)";
        ctx.fillText("Failed to load assets. Check the console.", 40, canvas.height / 2 + 40);
    }

    window.addEventListener("blur", () => {
        input.keysDown?.clear?.();
        input.buffered?.clear?.();
    });
}

function adjustCanvasToWorld(canvas, world) {
    if (!world) return;
    canvas.width = world.width;
    canvas.height = world.height;
    canvas.style.maxWidth = `${world.width}px`;
}

bootstrap();
