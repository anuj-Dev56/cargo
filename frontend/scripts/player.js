 export default class Snake {
    constructor(game, spawnpoint, size, color, segmentCount = 5, name = "Player") {
        this.name = name;
        this.game = game;
        this.size = size;
        this.color = color;
        this.segments = Array.from({ length: segmentCount }, (_, i) => ({
            x: spawnpoint.x - i * size,
            y: spawnpoint.y
        }));
        this.target = null;
        this.isMouseDown = false;
        this.gravity = 0.5;
        this.initMouseTracking();
    }

    initMouseTracking() {
        if (!this.game || !this.game.canvas) {
            console.error("Game canvas is not defined. Ensure the game object has a valid canvas property.");
            return;
        }

        this.game.canvas.addEventListener('mousedown', (event) => {
            this.isMouseDown = true;
            const rect = this.game.canvas.getBoundingClientRect();
            this.target = {
                x: event.clientX - rect.left,
                y: event.clientY - rect.top
            };
        });

        this.game.canvas.addEventListener('mouseup', () => {
            this.isMouseDown = false;
            this.target = null;
        });

        this.game.canvas.addEventListener('mousemove', (event) => {
            if (this.isMouseDown) {
                const rect = this.game.canvas.getBoundingClientRect();
                this.target = {
                    x: event.clientX - rect.left,
                    y: event.clientY - rect.top
                };
            }
        });
    }

    update() {
        if (this.target) {
            const head = this.segments[0];
            const dx = this.target.x - head.x;
            const dy = this.target.y - head.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance > 1) {
                head.x += dx * 0.1;
                head.y += dy * 0.1;
            }
        } else {
            // Apply gravity when no target
            this.segments.forEach((segment, index) => {
                if (index === 0) {
                    segment.y += this.gravity;
                } else {
                    const prev = this.segments[index - 1];
                    segment.x += (prev.x - segment.x) * 0.5;
                    segment.y += (prev.y - segment.y) * 0.5;
                }
            });
        }

        // Update segments to follow the head
        for (let i = this.segments.length - 1; i > 0; i--) {
            this.segments[i].x = this.segments[i - 1].x;
            this.segments[i].y = this.segments[i - 1].y;
        }
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        this.segments.forEach((segment) => {
            ctx.fillRect(segment.x, segment.y, this.size, this.size);
        });

        // Draw the name above the head of the snake
        const head = this.segments[0];
        ctx.fillStyle = "white";
        ctx.font = "16px Arial";
        ctx.textAlign = "center";
        ctx.fillText(this.name, head.x + this.size / 2, head.y - 10);
    }

    checkCollision(otherSnake) {
        const head = this.segments[0];
        return otherSnake.segments.some(segment => {
            return (
                head.x < segment.x + this.size &&
                head.x + this.size > segment.x &&
                head.y < segment.y + this.size &&
                head.y + this.size > segment.y
            );
        });
    }
}
