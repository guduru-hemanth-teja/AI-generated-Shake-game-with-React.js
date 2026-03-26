import React, { useState, useEffect, useRef, useCallback } from 'react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };

export default function SnakeGame() {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState({ x: 15, y: 5 });
  const [score, setScore] = useState(0);
  const [gameState, setGameState] = useState<'start' | 'playing' | 'gameover'>('start');
  const [isPaused, setIsPaused] = useState(false);
  const [time, setTime] = useState(0);

  const directionRef = useRef(direction);
  const foodRef = useRef(food);
  const snakeRef = useRef(snake);

  useEffect(() => { directionRef.current = direction; }, [direction]);
  useEffect(() => { foodRef.current = food; }, [food]);
  useEffect(() => { snakeRef.current = snake; }, [snake]);

  useEffect(() => {
    let timerId: NodeJS.Timeout;
    if (gameState === 'playing' && !isPaused) {
      timerId = setInterval(() => {
        setTime(t => t + 1);
      }, 1000);
    }
    return () => clearInterval(timerId);
  }, [gameState, isPaused]);

  const generateFood = (currentSnake: {x: number, y: number}[]) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      // eslint-disable-next-line no-loop-func
      if (!currentSnake.some(s => s.x === newFood.x && s.y === newFood.y)) {
        break;
      }
    }
    setFood(newFood);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys and space
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ') {
        if (gameState === 'playing') setIsPaused(p => !p);
        return;
      }

      const { x, y } = directionRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (x !== -1) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState]);

  useEffect(() => {
    if (gameState !== 'playing' || isPaused) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = { x: head.x + directionRef.current.x, y: head.y + directionRef.current.y };

        // Check wall collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE ||
          prevSnake.some(s => s.x === newHead.x && s.y === newHead.y)
        ) {
          setGameState('gameover');
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];
        
        // Check food collision
        if (newHead.x === foodRef.current.x && newHead.y === foodRef.current.y) {
          setScore(s => s + 10);
          generateFood(newSnake);
        } else {
          newSnake.pop(); // Remove tail if no food eaten
        }
        
        return newSnake;
      });
    };

    // Slower speed (200ms) for a more relaxing, child-friendly experience
    const intervalId = setInterval(moveSnake, 200);
    return () => clearInterval(intervalId);
  }, [gameState, isPaused]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setTime(0);
    setGameState('playing');
    setIsPaused(false);
    generateFood(INITIAL_SNAKE);
  };

  return (
    <div className="flex flex-col items-center bg-black p-6 border-4 border-[#00ffff] glitch-border shadow-[8px_8px_0px_#ff00ff,0_0_30px_rgba(0,255,255,0.2)] relative z-10 w-full max-w-[460px]">
      <div className="flex justify-between items-center w-full mb-6 px-4 py-2 bg-black border-2 border-[#ff00ff] shadow-[inset_0_0_10px_rgba(255,0,255,0.3)]">
        <div className="text-[#00ffff] text-xl tracking-widest drop-shadow-[0_0_5px_#00ffff]">
          PTS:{score}
        </div>
        <div className="text-[#ff00ff] text-xl tracking-widest drop-shadow-[0_0_5px_#ff00ff]">
          T:{time}s
        </div>
        <div className="text-white text-xl tracking-widest animate-pulse">
          {isPaused && gameState === 'playing' ? 'HALTED' : ''}
        </div>
      </div>

      <div
        className="relative bg-black border-4 border-[#00ffff] overflow-hidden shadow-[inset_0_0_20px_rgba(0,255,255,0.2)]"
        style={{
          width: GRID_SIZE * 20,
          height: GRID_SIZE * 20,
        }}
      >
        {/* Grid lines for 3D path aesthetic */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#00ffff33_1px,transparent_1px),linear-gradient(to_bottom,#00ffff33_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />

        {/* Food */}
        {gameState !== 'start' && (
          <div
            className="absolute bg-[#ff00ff] shadow-[0_0_15px_#ff00ff,inset_2px_2px_4px_rgba(255,255,255,0.6)] border border-white transition-all duration-200"
            style={{
              width: 20,
              height: 20,
              left: food.x * 20,
              top: food.y * 20,
            }}
          />
        )}

        {/* Snake */}
        {gameState !== 'start' && snake.map((segment, index) => (
          <div
            key={index}
            className={`absolute transition-all duration-200 linear ${
              index === 0 
                ? 'bg-white z-10 shadow-[0_0_15px_#ffffff]' 
                : 'bg-[#00ffff] shadow-[inset_2px_2px_4px_rgba(255,255,255,0.4)]'
            }`}
            style={{
              width: 20,
              height: 20,
              left: segment.x * 20,
              top: segment.y * 20,
              border: '1px solid #000'
            }}
          />
        ))}

        {/* Start Screen Overlay */}
        {gameState === 'start' && (
          <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-20 backdrop-blur-sm">
            <div className="text-[#00ffff] text-3xl mb-8 glitch-text text-center leading-tight" data-text="READY_PLAYER_ONE">READY_PLAYER_ONE</div>
            <button
              onClick={resetGame}
              className="px-8 py-3 bg-black border-2 border-[#00ffff] text-[#00ffff] hover:bg-[#00ffff] hover:text-black transition-none font-bold text-xl tracking-widest cursor-pointer uppercase shadow-[4px_4px_0px_#ff00ff] active:translate-x-1 active:translate-y-1 active:shadow-none"
            >
              START_GAME
            </button>
          </div>
        )}

        {/* Game Over Overlay */}
        {gameState === 'gameover' && (
          <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-20 backdrop-blur-sm">
            <div className="text-[#ff00ff] text-4xl mb-8 glitch-text text-center leading-tight" data-text="SYSTEM_HALT">SYSTEM_HALT</div>
            <button
              onClick={resetGame}
              className="px-8 py-3 bg-black border-2 border-[#ff00ff] text-[#ff00ff] hover:bg-[#ff00ff] hover:text-black transition-none font-bold text-xl tracking-widest cursor-pointer uppercase shadow-[4px_4px_0px_#00ffff] active:translate-x-1 active:translate-y-1 active:shadow-none"
            >
              PLAY_AGAIN
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 text-[#00ffff] text-sm flex gap-4 uppercase tracking-widest">
        <span>[WASD]:NAVIGATE</span>
        <span>[SPC]:HALT</span>
      </div>
    </div>
  );
}
