import { SPRITE_SCALE, sprites, drawSprite } from './sprites.js';
import { audio } from './audio.js';

export class Player {
    constructor(game) {
        this.game = game;
        this.spriteData = sprites.player;
        this.width = this.spriteData.width * SPRITE_SCALE;
        this.height = this.spriteData.height * SPRITE_SCALE;
        this.x = game.width / 2 - this.width / 2;
        this.y = game.height - this.height - 40; // a bit above bottom for energy bar
        this.speed = 300; // pixels per second
        this.cooldown = 0;
        this.cooldownMax = 0.25; // seconds between shots
    }

    update(dt) {
        // Movement
        if (this.game.input.left && this.x > 0) {
            this.x -= this.speed * dt;
        }
        if (this.game.input.right && this.x < this.game.width - this.width) {
            this.x += this.speed * dt;
        }

        // Shooting
        if (this.cooldown > 0) {
            this.cooldown -= dt;
        }

        if (this.game.input.shoot && this.cooldown <= 0) {
            this.shoot();
        }
    }

    shoot() {
        this.game.addProjectile(this.x + this.width / 2 - 2, this.y - 10);
        this.cooldown = this.cooldownMax;
        audio.playLaser();
    }

    draw(ctx) {
        drawSprite(ctx, 'player', this.x, this.y);
    }
}
