import { SPRITE_SCALE, sprites, drawSprite } from './sprites.js';

export class Boss {
    constructor(game, speedMult) {
        this.game = game;
        this.type = 'boss';
        this.spriteData = sprites.boss;
        this.width = this.spriteData.width * SPRITE_SCALE;
        this.height = this.spriteData.height * SPRITE_SCALE;
        
        this.x = game.width / 2 - this.width / 2;
        this.y = -this.height; 
        this.targetY = 80; 
        
        this.speedY = 40;
        
        this.maxHp = 100 + (game.level - 6) * 50; 
        this.hp = this.maxHp;
        this.markedForDeletion = false;
        
        this.time = 0;
        this.shootTimer = 2;
        this.hitFlash = 0;
    }

    update(dt) {
        this.time += dt;

        if (this.hitFlash > 0) this.hitFlash -= dt;

        // Intro: descer suavemente
        if (this.y < this.targetY) {
            this.y += this.speedY * dt;
        } else {
            // Movimentação Fluida: Senoidal horizontal
            const range = this.game.width - this.width - 100;
            const centerX = (this.game.width - this.width) / 2;
            this.x = centerX + Math.sin(this.time * 0.8) * (range / 2);
            
            // Flutuação vertical suave
            this.y = this.targetY + Math.sin(this.time * 1.5) * 20;

            // Lógica de tiro aprimorada
            this.shootTimer -= dt;
            if (this.shootTimer <= 0) {
                // Tiro triplo com variação
                this.game.addEnemyProjectile(this.x + 40, this.y + this.height - 20);
                this.game.addEnemyProjectile(this.x + this.width / 2, this.y + this.height - 10);
                this.game.addEnemyProjectile(this.x + this.width - 40, this.y + this.height - 20);
                
                this.shootTimer = (Math.random() * 1.2 + 0.6);
            }
        }
    }

    takeDamage(amount) {
        this.hp -= amount;
        this.hitFlash = 0.1; // Pequeno flash ao levar dano
        if (this.hp <= 0) {
            this.markedForDeletion = true;
            return true;
        }
        return false;
    }

    draw(ctx) {
        // Efeito de flash (brilho) quando atingido
        if (this.hitFlash > 0) {
            ctx.save();
            ctx.globalAlpha = 0.7;
            drawSprite(ctx, 'boss', this.x, this.y);
            ctx.fillStyle = 'white';
            ctx.globalCompositeOperation = 'source-atop';
            ctx.fillRect(this.x, this.y, this.width, this.height);
            ctx.restore();
        } else {
            drawSprite(ctx, 'boss', this.x, this.y);
        }
        
        // Barra de vida mais "premium" centrada
        const barWidth = 300;
        const barX = (this.game.width - barWidth) / 2;
        const barY = 40; // No topo da tela para ficar visível
        
        // Fundo da barra
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(barX, barY, barWidth, 12);
        
        // Vida atual com gradiente simples (vermelho para amarelo)
        const currentLifeWidth = barWidth * (this.hp / this.maxHp);
        ctx.fillStyle = this.hp > this.maxHp * 0.3 ? '#ff0000' : '#ff4500';
        ctx.fillRect(barX, barY, currentLifeWidth, 12);
        
        // Borda branca
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.strokeRect(barX, barY, barWidth, 12);
        
        // Texto "BOSS"
        ctx.fillStyle = '#fff';
        ctx.font = '10px "Press Start 2P"';
        ctx.textAlign = 'center';
        ctx.fillText('COMMANDER SHIP', this.game.width / 2, barY - 10);
    }
}
