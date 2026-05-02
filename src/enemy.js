import { SPRITE_SCALE, sprites, drawSprite } from './sprites.js';

export class Enemy {
    constructor(game, type, x, y, speedMult, pattern) {
        this.game = game;
        this.type = type; // 'hamburger', 'cookie', etc.
        this.spriteData = sprites[type];
        this.width = this.spriteData.width * SPRITE_SCALE;
        this.height = this.spriteData.height * SPRITE_SCALE;
        
        this.x = x;
        this.y = y;
        this.initialX = x;
        
        this.speedX = 100 * speedMult;
        this.speedY = 20 * speedMult;
        
        this.pattern = pattern; // 'zigzag', 'row'
        this.markedForDeletion = false;
        
        // pattern specific
        this.direction = 1; // 1 right, -1 left
        this.time = 0;
        
        // Cooldown de tiro aleatório, diminui de acordo com o nível (max level 10)
        this.shootTimer = Math.random() * (10 / Math.min(game.level, 10));
    }

    update(dt) {
        this.time += dt;

        if (this.pattern === 'zigzag') {
            this.x += this.speedX * this.direction * dt * 1.5;
            this.y += this.speedY * dt;
            
            // Bounce on walls
            if (this.x <= 0) {
                this.x = 0;
                this.direction = 1;
                this.y += this.height; // drops down on bounce
            } else if (this.x >= this.game.width - this.width) {
                this.x = this.game.width - this.width;
                this.direction = -1;
                this.y += this.height;
            }
        } else if (this.pattern === 'row') {
            // Moves horizontally and slightly down like Space Invaders
            this.x += this.speedX * this.direction * dt;
            
            if (this.x <= 0 || this.x >= this.game.width - this.width) {
                this.direction *= -1;
                this.y += this.height;
            }
            // Add a slight sine wave to make it look floaty
            this.y += Math.sin(this.time * 2) * 0.5;
        }

        // Loop to top if goes off bottom
        if (this.y > this.game.height) {
            this.y = -this.height;
        }

        // Shooting logic
        this.shootTimer -= dt;
        if (this.shootTimer <= 0) {
            this.game.addEnemyProjectile(this.x + this.width / 2 - 2, this.y + this.height);
            // Reseta o timer, atira mais rápido em níveis mais altos (mas agora com intervalo maior)
            this.shootTimer = (Math.random() * 8 + 4) / Math.min(this.game.level, 10);
        }
    }

    draw(ctx) {
        drawSprite(ctx, this.type, this.x, this.y);
    }
}
