import { Player } from './player.js';
import { Projectile } from './projectile.js';
import { Enemy } from './enemy.js';
import { Boss } from './boss.js';
import { InputHandler } from './input.js';
import { audio } from './audio.js';

export class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;
        
        this.input = new InputHandler(canvas);
        
        this.state = 'START'; // START, PLAYING, GAMEOVER, WAVE_TRANSITION
        
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        
        this.energy = 100;
        this.energyDepletionRate = 2; // per second
        
        this.player = null;
        this.projectiles = [];
        this.enemyProjectiles = [];
        this.enemies = [];
        this.boss = null;
        
        this.lastTime = 0;
        
        this.waveData = [
            { type: 'hamburger', pattern: 'zigzag' },
            { type: 'cookie', pattern: 'row' },
            { type: 'iron', pattern: 'zigzag' },
            { type: 'bowtie', pattern: 'row' },
            { type: 'diamond', pattern: 'zigzag' }
        ];
    }

    initLoop() {
        requestAnimationFrame((time) => this.gameLoop(time));
    }

    startGame() {
        audio.init();
        this.resetGame();
    }

    resetGame() {
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.startWave();
        this.state = 'PLAYING';
    }

    startWave() {
        this.energy = 100;
        this.player = new Player(this);
        this.projectiles = [];
        this.enemyProjectiles = [];
        this.enemies = [];
        this.boss = null;
        
        if (this.level === 6) {
            this.boss = new Boss(this, 1 + (this.level * 0.05));
        } else {
            const waveIndex = (this.level - 1) % this.waveData.length;
            const waveInfo = this.waveData[waveIndex];
            const speedMult = 1 + (this.level * 0.1);
            
            // Spawn enemies
            const rows = 3;
            const cols = 6;
            const spacingX = 80;
            const spacingY = 50;
            
            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    const x = 100 + c * spacingX;
                    const y = 50 + r * spacingY;
                    this.enemies.push(new Enemy(this, waveInfo.type, x, y, speedMult, waveInfo.pattern));
                }
            }
        }
    }

    addProjectile(x, y) {
        this.projectiles.push(new Projectile(x, y));
    }

    addEnemyProjectile(x, y) {
        this.enemyProjectiles.push(new Projectile(x, y, true));
    }

    checkCollisions() {
        // Projectiles vs Enemies/Boss
        this.projectiles.forEach(p => {
            if (this.boss && !p.markedForDeletion) {
                if (p.x < this.boss.x + this.boss.width &&
                    p.x + p.width > this.boss.x &&
                    p.y < this.boss.y + this.boss.height &&
                    p.y + p.height > this.boss.y) {
                    
                    p.markedForDeletion = true;
                    if (this.boss.takeDamage(1)) {
                        this.score += 5000;
                        audio.playExplosion();
                    }
                }
            }

            this.enemies.forEach(e => {
                if (!p.markedForDeletion && !e.markedForDeletion &&
                    p.x < e.x + e.width &&
                    p.x + p.width > e.x &&
                    p.y < e.y + e.height &&
                    p.y + p.height > e.y) {
                        
                    p.markedForDeletion = true;
                    e.markedForDeletion = true;
                    this.score += 10 * this.level;
                    audio.playExplosion();
                }
            });
        });

        // Player vs Enemies/Boss
        this.enemies.forEach(e => {
            if (!e.markedForDeletion &&
                this.player.x < e.x + e.width &&
                this.player.x + this.player.width > e.x &&
                this.player.y < e.y + e.height &&
                this.player.y + this.player.height > e.y) {
                    
                this.handlePlayerDeath();
            }
        });

        if (this.boss && !this.boss.markedForDeletion) {
            if (this.player.x < this.boss.x + this.boss.width &&
                this.player.x + this.player.width > this.boss.x &&
                this.player.y < this.boss.y + this.boss.height &&
                this.player.y + this.player.height > this.boss.y) {
                
                this.handlePlayerDeath();
            }
        }

        // Player vs Enemy Projectiles
        this.enemyProjectiles.forEach(p => {
            if (!p.markedForDeletion &&
                this.player.x < p.x + p.width &&
                this.player.x + this.player.width > p.x &&
                this.player.y < p.y + p.height &&
                this.player.y + this.player.height > p.y) {
                    
                p.markedForDeletion = true;
                this.handlePlayerDeath();
            }
        });
    }

    handlePlayerDeath() {
        audio.playExplosion();
        this.lives--;
        if (this.lives <= 0) {
            this.state = 'GAMEOVER';
        } else {
            // Quick reset wave positions or just player
            this.startWave(); // Restart current wave
        }
    }

    update(dt) {
        if (this.state !== 'PLAYING') return;

        // Energy logic
        this.energy -= this.energyDepletionRate * dt;
        if (this.energy <= 0) {
            this.handlePlayerDeath();
            return;
        }

        this.player.update(dt);
        
        this.projectiles.forEach(p => p.update(dt));
        this.projectiles = this.projectiles.filter(p => !p.markedForDeletion);
        
        this.enemyProjectiles.forEach(p => p.update(dt));
        this.enemyProjectiles = this.enemyProjectiles.filter(p => !p.markedForDeletion);
        
        this.enemies.forEach(e => e.update(dt));
        this.enemies = this.enemies.filter(e => !e.markedForDeletion);

        if (this.boss) {
            this.boss.update(dt);
            if (this.boss.markedForDeletion) this.boss = null;
        }

        this.checkCollisions();

        // Wave clear
        if (this.enemies.length === 0 && !this.boss) {
            this.level++;
            this.score += Math.floor(this.energy) * 10; // Bonus score for remaining energy
            this.startWave();
        }
    }

    draw(ctx) {
        // Clear background
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, this.width, this.height);

        if (this.state === 'START') {
            ctx.fillStyle = '#ff00ff';
            ctx.font = '50px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.fillText('MEGAMANIA', this.width / 2, this.height / 2 - 40);
            
            // Efeito de piscar no texto
            if (Math.floor(Date.now() / 500) % 2 === 0) {
                ctx.fillStyle = '#0ff';
                ctx.font = '20px "Press Start 2P"';
                ctx.fillText('PRESS SPACE TO START', this.width / 2, this.height / 2 + 40);
            }
            
            ctx.fillStyle = '#fff';
            ctx.font = '12px "Press Start 2P"';
            ctx.fillText('A/D ou Setas para mover. ESPAÇO para atirar.', this.width / 2, this.height / 2 + 100);
        } else if (this.state === 'PLAYING') {
            this.player.draw(ctx);
            this.projectiles.forEach(p => p.draw(ctx));
            this.enemyProjectiles.forEach(p => p.draw(ctx));
            if (this.boss) this.boss.draw(ctx);
            this.enemies.forEach(e => e.draw(ctx));
            this.drawHUD(ctx);
        } else if (this.state === 'GAMEOVER') {
            ctx.fillStyle = '#f00';
            ctx.font = '50px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.fillText('SE FODEU', this.width / 2, this.height / 2 - 20);
            
            ctx.fillStyle = '#fff';
            ctx.font = '20px "Press Start 2P"';
            ctx.fillText(`SCORE: ${this.score}`, this.width / 2, this.height / 2 + 50);
            
            if (Math.floor(Date.now() / 500) % 2 === 0) {
                ctx.fillStyle = '#0ff';
                ctx.fillText('PRESS SPACE TO RESTART', this.width / 2, this.height / 2 + 100);
            }
        }
    }

    drawHUD(ctx) {
        // Top HUD (Score & Lives)
        ctx.fillStyle = '#fff';
        ctx.font = '16px "Press Start 2P"';
        ctx.textAlign = 'left';
        ctx.fillText(`SCORE:${this.score}`, 20, 30);
        
        ctx.textAlign = 'right';
        ctx.fillText(`LIVES:${this.lives}`, this.width - 20, 30);
        ctx.textAlign = 'center';
        ctx.fillText(`WAVE:${this.level}`, this.width / 2, 30);

        // Bottom HUD (Energy Bar)
        const barWidth = this.width - 40;
        const barHeight = 10;
        const barX = 20;
        const barY = this.height - 20;
        
        ctx.fillStyle = '#555';
        ctx.fillRect(barX, barY, barWidth, barHeight);
        
        // Color based on energy level
        if (this.energy > 50) ctx.fillStyle = '#0f0';
        else if (this.energy > 20) ctx.fillStyle = '#ff0';
        else ctx.fillStyle = '#f00';
        
        ctx.fillRect(barX, barY, barWidth * (Math.max(0, this.energy) / 100), barHeight);
    }

    gameLoop(time) {
        const dt = (time - this.lastTime) / 1000; // delta time in seconds
        this.lastTime = time;

        // Cap dt to prevent huge jumps if tab becomes inactive
        if (dt < 0.1) {
            this.update(dt);
            this.draw(this.ctx);
        }

        requestAnimationFrame((t) => this.gameLoop(t));
    }
}
