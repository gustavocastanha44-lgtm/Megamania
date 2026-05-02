import { Game } from './src/game.js';

window.addEventListener('load', () => {
    const canvas = document.getElementById('gameCanvas');
    const game = new Game(canvas);
    
    // Inicia o loop de renderização para desenhar a tela inicial
    game.initLoop();
    
    // Iniciar jogo se houver interação do usuário
    function handleStart(e) {
        if (e.type === 'keydown') {
            if (e.repeat || e.code !== 'Space') return; // Apenas barra de espaço e sem repetir
        }
        
        if (game.state === 'START' || game.state === 'GAMEOVER') {
            game.startGame();
        }
    }
    
    window.addEventListener('keydown', handleStart);
    canvas.addEventListener('touchstart', handleStart, { passive: false });
});
