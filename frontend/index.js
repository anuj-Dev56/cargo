import Snake from "./scripts/player.js";

const CANVAS = document.querySelector('canvas');
const CTX = CANVAS.getContext('2d');
const socket = io(); // Use the global `io` object provided by the Socket.IO client library.

CANVAS.width = window.innerWidth;
CANVAS.height = window.innerHeight;

window.addEventListener('resize', () => {
    CANVAS.width = window.innerWidth;
    CANVAS.height = window.innerHeight;
});

class Game {
    constructor(width, height) {
        this.canvas = CANVAS;
        this.width = width;
        this.height = height;
        this.snakes = []; // Initialize with an empty array for players
        this.gameover = false;
        this.playerId = null;

        this.initSocketEvents();
    }

    initSocketEvents() {
        socket.on("connect", () => {
            console.log("Connected to server with ID:", socket.id);
            this.playerId = socket.id;

            // Join a room
            socket.emit("joinRoom", { roomId: "room1", playerName: "Player" + socket.id });
        });

        socket.on("playerJoined", ({ playerId, playerName }) => {
            console.log(`${playerName} joined the game.`);

            // Add the new player to the snakes array
            this.snakes.push(new Snake(this, { x: 100, y: 100 }, 20, "green", 5, playerName));
        });

        socket.on("playerMoved", ({ playerId, position }) => {
            const snake = this.snakes.find((s) => s.id === playerId);
            if (snake) {
                snake.segments[0] = position; // Update the head position
            }
        });

        socket.on("playerDied", ({ playerId }) => {
            console.log(`Player ${playerId} died.`);
        });

        socket.on("trainIncreased", ({ playerId, train }) => {
            console.log(`Player ${playerId}'s train increased to ${train}.`);
        });
    }

    update() {
        if (this.gameover) return;

        // Emit player movement
        const playerSnake = this.snakes.find((s) => s.id === this.playerId);
        if (playerSnake) {
            socket.emit("playerMove", { roomId: "room1", position: playerSnake.position });
        }

        this.snakes.forEach((snake) => snake.update());

        // Check for collisions between snakes
        for (let i = 0; i < this.snakes.length; i++) {
            for (let j = i + 1; j < this.snakes.length; j++) {
                if (this.snakes[i].checkCollision(this.snakes[j])) {
                    console.log(`Collision detected between snake ${i} and snake ${j}`);
                }
            }
        }
    }

    render(ctx) {
        if (this.gameover) return;
        this.snakes.forEach((snake) => snake.draw(ctx));
    }
}

window.onload = () => {
    const game = new Game(CANVAS.width, CANVAS.height);

    function gameLoop() {
        CTX.clearRect(0, 0, CANVAS.width, CANVAS.height);
        game.update();
        game.render(CTX);
        requestAnimationFrame(gameLoop);
    }

    gameLoop();
};
