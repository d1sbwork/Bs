import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Award, Zap, Target, RotateCcw, AlertCircle, Headphones } from 'lucide-react';
import { playSound } from '../utils';
import { PlayerProfile } from '../types';

interface AimTrainerProps {
  currentPlayer: PlayerProfile;
  onUpdateHighScore: (score: number, reactionMs: number) => void;
}

interface TargetCircle {
  id: number;
  x: number; // percentage width
  y: number; // percentage height
  size: number; // size in px
  createdAt: number;
}

export default function AimTrainer({ currentPlayer, onUpdateHighScore }: AimTrainerProps) {
  const [activeMode, setActiveMode] = useState<'grid' | 'reflex' | null>(null);
  const [gameState, setGameState] = useState<'idle' | 'countdown' | 'playing' | 'result'>('idle');
  const [countdown, setCountdown] = useState<number>(3);
  
  // Grid stats
  const [targets, setTargets] = useState<TargetCircle[]>([]);
  const [score, setScore] = useState<number>(0);
  const [hits, setHits] = useState<number>(0);
  const [shots, setShots] = useState<number>(0);
  const [targetsRemaining, setTargetsRemaining] = useState<number>(25);
  const [startTime, setStartTime] = useState<number>(0);

  // Reflex stats
  const [reflexState, setReflexState] = useState<'wait' | 'ready' | 'clicked' | 'tooEarly'>('wait');
  const [reflexDelayTimer, setReflexDelayTimer] = useState<NodeJS.Timeout | null>(null);
  const [reflexStartTime, setReflexStartTime] = useState<number>(0);
  const [reflexResultMs, setReflexResultMs] = useState<number | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const nextTargetId = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (reflexDelayTimer) clearTimeout(reflexDelayTimer);
    };
  }, [reflexDelayTimer]);

  // Start countdown before game starts
  const startCountdown = (mode: 'grid' | 'reflex') => {
    playSound('click');
    setActiveMode(mode);
    setGameState('countdown');
    setCountdown(3);

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          startGame(mode);
          return 0;
        }
        playSound('countdown');
        return prev - 1;
      });
    }, 1000);
  };

  const startGame = (mode: 'grid' | 'reflex') => {
    setGameState('playing');
    playSound('levelUp');
    
    if (mode === 'grid') {
      setScore(0);
      setHits(0);
      setShots(0);
      setTargetsRemaining(25);
      setStartTime(Date.now());
      nextTargetId.current = 0;
      // Spawn initial 3 targets
      const initialTargets: TargetCircle[] = [];
      for (let i = 0; i < 3; i++) {
        initialTargets.push(generateRandomTarget());
      }
      setTargets(initialTargets);
    } else {
      runReflexCycle();
    }
  };

  const generateRandomTarget = (): TargetCircle => {
    const size = Math.floor(Math.random() * 20) + 25; // 25px to 45px
    const margin = 10; // keep away from edges
    const x = Math.floor(Math.random() * (100 - margin * 2)) + margin;
    const y = Math.floor(Math.random() * (100 - margin * 2)) + margin;
    const id = nextTargetId.current++;
    return { id, x, y, size, createdAt: Date.now() };
  };

  // Click on target container (miss if missed target)
  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (gameState !== 'playing' || activeMode !== 'grid') return;
    setShots((prev) => prev + 1);
    playSound('shoot');
    playSound('miss');
  };

  const handleTargetClick = (targetId: number, e: React.MouseEvent) => {
    e.stopPropagation(); // prevent registering as miss in container click
    if (gameState !== 'playing') return;
    
    setHits((prev) => prev + 1);
    setShots((prev) => prev + 1);
    setTargetsRemaining((prev) => prev - 1);
    playSound('shoot');
    playSound('hit');

    // Remove targeted circle and add a new one if targets are still remaining to spawn
    setTargets((prev) => {
      const filtered = prev.filter(t => t.id !== targetId);
      if (targetsRemaining > 3) {
        return [...filtered, generateRandomTarget()];
      }
      return filtered;
    });

    if (targetsRemaining <= 1) {
      endGame();
    }
  };

  const endGame = () => {
    setGameState('result');
    playSound('levelUp');
    const timeElapsed = (Date.now() - startTime) / 1000;
    
    // Grid Score Calculation: accuracy * hit-rate * multiplier
    const accuracy = shots > 0 ? (hits / shots) * 100 : 0;
    const targetsHit = 25 - targetsRemaining;
    const calculatedScore = Math.round((targetsHit * 40) * (accuracy / 100) + (100 / timeElapsed) * 10);
    
    setScore(calculatedScore);

    // Persist scores back
    onUpdateHighScore(calculatedScore, 0);
  };

  // --- REFLEX GAME MODE ---
  const runReflexCycle = () => {
    setReflexState('wait');
    setReflexResultMs(null);
    
    const randomDelay = Math.random() * 3000 + 1500; // 1.5s to 4.5s
    const timer = setTimeout(() => {
      setReflexState('ready');
      setReflexStartTime(Date.now());
    }, randomDelay);

    setReflexDelayTimer(timer);
  };

  const handleReflexScreenClick = () => {
    if (gameState !== 'playing' || activeMode !== 'reflex') return;

    if (reflexState === 'wait') {
      // Clicked too early!
      if (reflexDelayTimer) clearTimeout(reflexDelayTimer);
      setReflexState('tooEarly');
      playSound('miss');
    } else if (reflexState === 'ready') {
      // Hit!
      const reaction = Date.now() - reflexStartTime;
      setReflexResultMs(reaction);
      setReflexState('clicked');
      playSound('hit');
      onUpdateHighScore(0, reaction);
    }
  };

  const resetGame = () => {
    setGameState('idle');
    setTargets([]);
    setActiveMode(null);
    if (reflexDelayTimer) clearTimeout(reflexDelayTimer);
  };

  const accuracy = shots > 0 ? Math.round((hits / shots) * 100) : 0;
  const timeSec = ((Date.now() - startTime) / 1000).toFixed(1);

  return (
    <div id="aim-trainer-parent" className="bg-[#0b0c10] border border-[#1f2833]/40 rounded-xl p-6 text-gray-200 shadow-2xl relative overflow-hidden backdrop-blur-md">
      {/* Background glow effects */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-red-900/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#ffb300]/5 rounded-full blur-3xl pointer-events-none" />

      {/* Title & Top Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#1f2833] pb-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-[10px] font-mono font-semibold tracking-widest uppercase bg-[#ffb300]/10 text-[#ffb300] border border-[#ffb300]/30 rounded">
              CYBERSHOCK MODE
            </span>
            <span className="flex items-center gap-1 text-xs text-gray-400">
              <Headphones className="w-3.5 h-3.5 text-gray-400" />
              Включите звук
            </span>
          </div>
          <h2 className="text-2xl font-bold font-sans tracking-tight text-white mt-1">
            Арена Тренировки Аима <span className="text-[#ffb300]">Standoff 2</span>
          </h2>
          <p className="text-sm text-gray-400">
            Разогрейте реакцию и точность перед игрой в лобби. Накапливайте рейтинг (MMR).
          </p>
        </div>

        <div className="flex items-center gap-4 bg-[#1f2833]/30 border border-[#1f2833]/80 p-3 rounded-lg">
          <div className="text-right">
            <div className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Ваши рекорды</div>
            <div className="flex gap-4 mt-1">
              <div>
                <span className="text-xs text-gray-400 block">Аим:</span>
                <span className="text-sm font-semibold text-[#ffb300] font-mono">{currentPlayer.aimHighScore} очков</span>
              </div>
              <div className="border-l border-[#1f2833] pl-4">
                <span className="text-xs text-gray-400 block">Реакция:</span>
                <span className="text-sm font-semibold text-emerald-400 font-mono">
                  {currentPlayer.reactionBest === 9999 ? 'нет' : `${currentPlayer.reactionBest} мс`}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* GAME SCREEN CONTAINER */}
      <div className="relative w-full h-[380px] bg-[#0c0f13] border-2 border-dashed border-[#1f2833] rounded-xl overflow-hidden flex flex-col items-center justify-center">

        {gameState === 'idle' && (
          <div className="text-center max-w-md p-6 z-10">
            <Target className="w-16 h-16 text-[#ffb300] mx-auto mb-4 animate-pulse" />
            <h3 className="text-xl font-bold text-white mb-2">Выберите режим тренировки</h3>
            <p className="text-sm text-gray-400 mb-6">
              Соревнуйтесь с другими верифицированными игроками, повышайте точность стрельбы.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* MOD 1 */}
              <button
                id="btn-mode-grid"
                onClick={() => startCountdown('grid')}
                className="flex flex-col items-center p-5 bg-[#151a22]/85 hover:bg-[#1a222e] border border-[#ffb300]/20 hover:border-[#ffb300]/80 rounded-lg group transition-all duration-300 text-center cursor-pointer hover:shadow-[0_0_22px_rgba(255,179,0,0.22)]"
              >
                <div className="w-12 h-12 rounded-full bg-[#ffb300]/10 flex items-center justify-center text-[#ffb300] group-hover:scale-110 transition-transform mb-3 shadow-[0_0_12px_rgba(255,179,0,0.1)]">
                  <Target className="w-5.5 h-5.5" />
                </div>
                <div className="font-bold text-sm text-white group-hover:text-[#ffb300] transition-colors">Grid Shot (Точность)</div>
                <div className="text-[11px] text-gray-400 mt-1">25 мишеней разного размера. Стреляйте быстро и метко.</div>
              </button>

              {/* MOD 2 */}
              <button
                id="btn-mode-reflex"
                onClick={() => startCountdown('reflex')}
                className="flex flex-col items-center p-5 bg-[#151a22]/85 hover:bg-[#1a222e] border border-emerald-500/20 hover:border-emerald-500/80 rounded-lg group transition-all duration-300 text-center cursor-pointer hover:shadow-[0_0_22px_rgba(52,211,153,0.22)]"
              >
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform mb-3 shadow-[0_0_12px_rgba(52,211,153,0.1)]">
                  <Zap className="w-5.5 h-5.5" />
                </div>
                <div className="font-bold text-sm text-white group-hover:text-emerald-400 transition-colors">Reflex (Реакция)</div>
                <div className="text-[11px] text-gray-400 mt-1">Нажимайте моментально, когда экран загорится зеленым цветом.</div>
              </button>
            </div>
          </div>
        )}

        {/* countdown STATE */}
        {gameState === 'countdown' && (
          <div className="text-center z-10">
            <div className="text-xs font-mono uppercase tracking-widest text-[#ffb300] mb-2">Начало тренировки через</div>
            <motion.div
              key={countdown}
              initial={{ scale: 0.2, opacity: 0 }}
              animate={{ scale: 1.2, opacity: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="text-8xl font-black text-white font-mono drop-shadow-[0_0_20px_rgba(255,179,0,0.4)]"
            >
              {countdown}
            </motion.div>
          </div>
        )}

        {/* ACTIVE GRID SHOT MODE */}
        {gameState === 'playing' && activeMode === 'grid' && (
          <div
            ref={containerRef}
            onClick={handleContainerClick}
            className="absolute inset-0 cursor-crosshair overflow-hidden select-none"
          >
            {/* HUD / Stats overlay */}
            <div className="absolute top-3 left-4 right-4 flex items-center justify-between text-xs font-mono bg-[#0c0f13]/80 px-3 py-1.5 border border-[#1f2833] rounded-md pointer-events-none z-20">
              <div className="text-[#ffb300] font-bold">Осталось: <span className="text-white font-semibold text-sm">{targetsRemaining}</span></div>
              <div className="text-gray-400">Точность: <span className="text-emerald-400 font-semibold">{accuracy}%</span></div>
              <div className="text-gray-400">Выстрелы: <span className="text-blue-400 font-semibold">{hits}/{shots}</span></div>
            </div>

            {/* Render targets */}
            <AnimatePresence>
              {targets.map((target) => {
                const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
                const tapAreaSize = isMobile ? Math.max(target.size + 30, 68) : target.size + 14; 
                
                return (
                  <motion.button
                    key={target.id}
                    onClick={(e) => handleTargetClick(target.id, e)}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 350, damping: 18 }}
                    style={{
                      position: 'absolute',
                      left: `${target.x}%`,
                      top: `${target.y}%`,
                      width: `${tapAreaSize}px`,
                      height: `${tapAreaSize}px`,
                      marginLeft: `-${tapAreaSize / 2}px`,
                      marginTop: `-${tapAreaSize / 2}px`,
                      background: 'none',
                      border: 'none',
                      outline: 'none',
                    }}
                    className="cursor-crosshair flex items-center justify-center select-none active:scale-95 transition-transform z-10"
                  >
                    {/* Visual target ball with white border and neon core */}
                    <div 
                      style={{
                        width: `${target.size}px`,
                        height: `${target.size}px`,
                      }}
                      className="rounded-full bg-gradient-to-br from-red-500 to-red-800 border-[3.5px] border-white shadow-[0_0_18px_rgba(239,68,68,0.85)] flex items-center justify-center pointer-events-none"
                    >
                      <div className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
                    </div>
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {/* ACTIVE REFLEX SHOT MODE */}
        {gameState === 'playing' && activeMode === 'reflex' && (
          <div
            onClick={handleReflexScreenClick}
            className={`absolute inset-0 flex flex-col items-center justify-center cursor-pointer select-none transition-colors duration-100 ${
              reflexState === 'wait' ? 'bg-red-950/60 hover:bg-red-950/75' :
              reflexState === 'ready' ? 'bg-emerald-600 hover:bg-emerald-500' :
              reflexState === 'tooEarly' ? 'bg-[#ffb300]/10' : 'bg-[#151a22]'
            }`}
          >
            <div className="text-center p-6 pointer-events-none">
              {reflexState === 'wait' && (
                <>
                  <motion.div 
                    animate={{ scale: [1, 1.05, 1] }} 
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="text-2xl font-bold text-red-400 tracking-wide uppercase mb-2"
                  >
                    ЖДИ КРАСНЫЙ ЭКРАН...
                  </motion.div>
                  <p className="text-gray-400 text-sm">Не стреляй раньше времени! Экран должен вспыхнуть зеленым!</p>
                </>
              )}

              {reflexState === 'ready' && (
                <div className="animate-bounce">
                  <div className="text-5xl font-black text-white tracking-widest uppercase drop-shadow-md">
                    СТРЕЛЯЙ! (КЛИК)
                  </div>
                  <p className="text-white text-base font-semibold mt-2">КЛИКНИ В ЛЮБОУЮ ТОЧКУ!</p>
                </div>
              )}

              {reflexState === 'tooEarly' && (
                <div className="text-center">
                  <AlertCircle className="w-12 h-12 text-[#ffb300] mx-auto mb-2" />
                  <div className="text-xl font-bold text-white uppercase mb-1">Слишком рано!</div>
                  <p className="text-gray-400 text-xs mb-4">Вы сделали фальстарт. Сфокусируйтесь на цвете.</p>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      runReflexCycle();
                    }}
                    className="px-4 py-1.5 bg-[#ffb300] text-black font-semibold text-sm rounded hover:bg-amber-400 transition-colors pointer-events-auto cursor-pointer"
                  >
                    Попробовать заново
                  </button>
                </div>
              )}

              {reflexState === 'clicked' && reflexResultMs && (
                <div className="text-center">
                  <Zap className="w-14 h-14 text-emerald-400 mx-auto mb-2 animate-pulse" />
                  <div className="text-xs font-mono uppercase tracking-widest text-[#ffb300]">Время реакции</div>
                  <div className="text-6xl font-black text-white font-mono my-2">{reflexResultMs} <span className="text-lg">мс</span></div>
                  <p className="text-sm text-gray-400 mb-6">
                    {reflexResultMs < 185 ? "🔥 Элита киберспорта! Отдел реакций Standoff 2!" : 
                     reflexResultMs < 230 ? "⚡ Отличный результат" : "⚠️ Средняя реакция, тренируйтесь больше"}
                  </p>
                  <div className="flex gap-4 justify-center pointer-events-auto">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        runReflexCycle();
                      }}
                      className="px-4 py-1.5 bg-[#1f2833]/80 border border-[#1f2833] text-gray-200 font-semibold text-xs rounded hover:bg-gray-800 transition-all cursor-pointer"
                    >
                      Еще раз
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        resetGame();
                      }}
                      className="px-4 py-1.5 bg-red-600 text-white font-semibold text-xs rounded hover:bg-red-500 transition-all cursor-pointer"
                    >
                      Выйти
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* RESULTS SCREEN (GRID) */}
        {gameState === 'result' && activeMode === 'grid' && (
          <div className="text-center p-6 z-10 max-w-sm">
            <Award className="w-16 h-16 text-[#ffb300] mx-auto mb-3 animate-bounce" />
            <h3 className="text-2xl font-bold text-white mb-2">Тренировка завершена!</h3>
            
            <div className="bg-[#151a22]/80 border border-[#1f2833] rounded-lg p-4 mb-6 text-left space-y-3">
              <div className="flex justify-between border-b border-[#1f2833]/40 pb-1.5">
                <span className="text-gray-400 text-xs">Итоговый Счёт:</span>
                <span className="font-mono text-base font-bold text-[#ffb300]">{score}</span>
              </div>
              <div className="flex justify-between border-b border-[#1f2833]/40 pb-1.5">
                <span className="text-gray-400 text-xs">Точность:</span>
                <span className="font-mono text-xs font-semibold text-emerald-400">{accuracy}%</span>
              </div>
              <div className="flex justify-between border-b border-[#1f2833]/40 pb-1.5">
                <span className="text-gray-400 text-xs">Попаданий:</span>
                <span className="font-mono text-xs font-semibold text-white">{hits} из {shots}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 text-xs">Среднее время убийства:</span>
                <span className="font-mono text-xs font-semibold text-[#ffb300]">{(timeSec)} сек</span>
              </div>
            </div>

            <div className="flex justify-center gap-3">
              <button
                id="btn-retry-grid"
                onClick={() => startCountdown('grid')}
                className="flex items-center gap-2 px-5 py-2 bg-[#ffb300] text-black font-bold text-sm rounded-lg hover:bg-[#e6a100] transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Повторить
              </button>
              <button
                id="btn-close-trainer"
                onClick={resetGame}
                className="px-5 py-2 bg-[#1f2833] hover:bg-gray-800 text-gray-200 font-bold text-sm rounded-lg border border-[#1f2833] transition-all cursor-pointer"
              >
                В Меню
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-col justify-between items-start sm:items-center sm:flex-row gap-3 bg-[#151a22]/50 border border-[#1f2833]/30 p-3 rounded-lg text-xs text-gray-400">
        <span className="flex items-center gap-1.5 text-gray-400">
          <Zap className="w-3.5 h-3.5 text-[#ffb300]" />
          Рекорды заносятся в таблицу лидеров и учитываются админом при отборе в премиум лобби.
        </span>
        {gameState !== 'idle' && (
          <button
            onClick={resetGame}
            className="text-red-400 hover:text-red-300 font-semibold cursor-pointer"
          >
            Сбросить / Выход
          </button>
        )}
      </div>
    </div>
  );
}
