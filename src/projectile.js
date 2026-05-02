export class Projectile {
    constructor(x, y, isEnemy = false) {
        this.x = x;
        this.y = y;
        this.width = 4;
        this.height = 12;
        this.isEnemy = isEnemy;
        // Inimigo atira para baixo (+), Player para cima (-)
        this.speed = isEnemy ? 200 : -500;
        this.markedForDeletion = false;
    }

    update(dt) {
        this.y += this.speed * dt;
        // Limite de tela para o tiro sumir (em cima ou embaixo)
        if (this.y < -this.height || this.y > 2000) { 
            this.markedForDeletion = true;
        }
    }

    draw(ctx) {
        ctx.fillStyle = this.isEnemy ? '#FF0000' : '#00FFFF';
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
}
