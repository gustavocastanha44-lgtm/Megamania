export class InputHandler {
    constructor(canvas) {
        this.left = false;
        this.right = false;
        this.shoot = false;
        
        this.canvas = canvas;

        // Keyboard
        window.addEventListener('keydown', (e) => this.setKey(e, true));
        window.addEventListener('keyup', (e) => this.setKey(e, false));

        // Touch Controls
        canvas.addEventListener('touchstart', (e) => this.handleTouch(e, true), { passive: false });
        canvas.addEventListener('touchmove', (e) => this.handleTouch(e, true), { passive: false });
        canvas.addEventListener('touchend', (e) => this.handleTouch(e, false), { passive: false });
    }

    setKey(e, isPressed) {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.left = isPressed;
        if (e.code === 'ArrowRight' || e.code === 'KeyD') this.right = isPressed;
        if (e.code === 'Space') this.shoot = isPressed;
    }

    handleTouch(e, isTouching) {
        e.preventDefault(); // Prevent scrolling
        
        this.left = false;
        this.right = false;
        this.shoot = false;

        if (!isTouching) return;

        const rect = this.canvas.getBoundingClientRect();
        
        for (let i = 0; i < e.touches.length; i++) {
            const touch = e.touches[i];
            const x = touch.clientX - rect.left;
            const y = touch.clientY - rect.top;
            
            // Split screen into 3 zones
            // Left 33% = move left
            // Right 33% = move right
            // Middle 33% or upper half = shoot
            
            const w = rect.width;
            if (x < w * 0.33) {
                this.left = true;
            } else if (x > w * 0.66) {
                this.right = true;
            } else {
                this.shoot = true;
            }
            
            // Allow simultaneous shooting and moving if touching multiple areas
            if (e.touches.length > 1) {
                 this.shoot = true; // Auto shoot if multizone touch
            }
        }
    }
}
