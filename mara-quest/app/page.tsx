"use client";
import { useState, useEffect, useRef } from "react";
import Player from "../components/game/Player";
import Obstacle from "../components/game/Obstacle";
import Clister from "../components/game/Clister";
import { useGravity } from "@/hooks/useGravity";
import confetti from "canvas-confetti";

export default function Home() {
  // --- STATE-URI ---
  const [level, setLevel] = useState(1); 
  const [gameState, setGameState] = useState<'START' | 'PLAYING' | 'GAME_OVER' | 'VICTORY'>('START');
  
  // Nivel 1 & 2
  const [score, setScore] = useState(0);
  const [targetScore, setTargetScore] = useState(5);
  const [clisterAttempt, setClisterAttempt] = useState(0);
  
  // Nivel 3 (Penalty Avansat)
  const [cursorPos, setCursorPos] = useState(50); // Cursorul stanga-dreapta
  const [cursorSpeed, setCursorSpeed] = useState(2); 
  const [ballState, setBallState] = useState({ fired: false, left: 50, scale: 1, bottom: 10 }); // Pozitia mingii
  const [keeperPos, setKeeperPos] = useState(50); // Pozitia portarului
  const [penaltyMessage, setPenaltyMessage] = useState("");

  // Nivel 4 (Proposal)
  const [noBtnPos, setNoBtnPos] = useState({ top: "60%", left: "60%" });

  // Refs & Hooks
  const objectPos = useRef({ x: 800, w: 50, h: 60 });
  const penaltyDir = useRef(1); // Directia cursorului
  const penaltyRef = useRef<number | null>(null);
  const keeperDir = useRef(0.5); // Portarul se misca mai incet
  
  const { y: playerY, jump, isJumping } = useGravity(500);

  // Viteză Nivel 2
  const currentSpeed = level === 1 ? 8 : (10 + (score * 0.4));
  
  const getSkyColor = () => {
    if (level === 1) return "bg-sky-300";
    if (level === 2) return score > 10 ? "bg-indigo-900" : "bg-indigo-600";
    if (level === 3) return "bg-emerald-900"; // Stadion noaptea
    return "bg-pink-500";
  };

  // --- LOGICA COLIZIUNE (LVL 1 & 2) ---
  useEffect(() => {
    if (gameState !== 'PLAYING' || level >= 3) return;

    const collisionLoop = setInterval(() => {
      const pX = 40; const pW = 80; const pH = 90; const pY = playerY - 25; // Ajustat pentru noua marime Mara
      const oX = objectPos.current.x; const oW = objectPos.current.w;
      
      const isColliding = !(pX + pW < oX || pX > oX + oW || pY + pH < 390 || pY > 390 + 60);

      if (isColliding) {
        if (level === 1 && score >= targetScore) setGameState('VICTORY');
        else setGameState('GAME_OVER');
      }
    }, 50);
    return () => clearInterval(collisionLoop);
  }, [playerY, gameState, score, targetScore, level]);


  // --- LOGICA PENALTY (LVL 3) - ANIMATII ---
  useEffect(() => {
    if (level === 3 && gameState === 'PLAYING' && !ballState.fired) {
      const animatePenalty = () => {
        // 1. Cursorul se misca stanga-dreapta rapid
        setCursorPos((prev) => {
          const next = prev + (cursorSpeed * penaltyDir.current);
          if (next >= 95 || next <= 5) penaltyDir.current *= -1;
          return next;
        });

        // 2. Portarul se misca stanga-dreapta (simulare de agitatie)
        setKeeperPos((prev) => {
          const next = prev + keeperDir.current;
          if (next >= 70 || next <= 30) keeperDir.current *= -1; // Portarul sta in zona centrala
          return next;
        });

        penaltyRef.current = requestAnimationFrame(animatePenalty);
      };
      penaltyRef.current = requestAnimationFrame(animatePenalty);
    }
    return () => {
      if (penaltyRef.current) cancelAnimationFrame(penaltyRef.current);
    };
  }, [level, gameState, cursorSpeed, ballState.fired]);


  // --- ACTIUNI JOC ---
  const handlePass = () => {
    setScore((prev) => {
      const newS = prev + 1;
      if (level === 2 && newS >= 20) setGameState('VICTORY');
      return newS;
    });
  };

  const startGame = () => {
    if (level === 1) setTargetScore(Math.floor(Math.random() * (8 - 5 + 1)) + 5);
    setScore(0);
    setGameState('PLAYING');
    setClisterAttempt(0);
    objectPos.current = { x: 800, w: 50, h: 60 };
    
    // Reset Penalty
    if (level === 3) {
      setCursorSpeed(2); 
      setPenaltyMessage("");
      setBallState({ fired: false, left: 50, scale: 1, bottom: 10 });
    }
  };

  const nextLevel = () => {
    if (level === 1) setLevel(2);
    else if (level === 2) setLevel(3);
    else if (level === 3) { setLevel(4); fireConfetti(); }
    setGameState('START');
  };

  const fireConfetti = () => {
    const end = Date.now() + 3000;
    (function frame() {
      confetti({ particleCount: 5, angle: 60, spread: 55, origin: { x: 0 } });
      confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1 } });
      if (Date.now() < end) requestAnimationFrame(frame);
    }());
  };

  // --- SUTUL (Momentul Cheie) ---
  const shootPenalty = () => {
    if (level !== 3 || gameState !== 'PLAYING' || ballState.fired) return;

    // Calculăm rezultatul
    const isGoal = cursorPos >= 40 && cursorPos <= 60; // Zona verde
    
    // ANIMAM MINGEA
    setBallState({ 
        fired: true, 
        left: cursorPos, // Mingea se duce unde era cursorul
        scale: 0.4,      // Se micșorează (efect de distanță)
        bottom: 80       // Se duce sus în poartă
    });

    // După 500ms (cât durează zborul mingii), afișăm rezultatul
    setTimeout(() => {
        if (isGoal) {
            setPenaltyMessage("GOOOOOL !!!");
            setGameState('VICTORY');
            fireConfetti();
        } else {
            setPenaltyMessage("BARĂ! (Mai repede!)");
            setCursorSpeed(s => s + 1.5);
            // Resetam mingea dupa putin timp
            setTimeout(() => {
                 setBallState({ fired: false, left: 50, scale: 1, bottom: 10 });
                 setPenaltyMessage("");
            }, 1000);
        }
    }, 600);
  };

  const runAway = () => {
    setNoBtnPos({ 
        top: `${Math.random() * 80 + 10}%`, 
        left: `${Math.random() * 80 + 10}%` 
    });
  };

  const handleScreenClick = () => {
    if (gameState === 'PLAYING') {
      if (level === 1 || level === 2) jump();
      if (level === 3) shootPenalty();
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 select-none bg-stone-900 overflow-hidden">
      
      {/* HEADER */}
      <div className="flex flex-col items-center mb-4 gap-2 z-10">
        <h1 className="font-pixel text-yellow-400 text-xl md:text-2xl animate-pulse text-center">
           {level === 1 && "LEVEL 1: FIND THE GLUE"}
           {level === 2 && "LEVEL 2: THE SPRINT"}
           {level === 3 && "LEVEL 3: 7 METRI DECISIV"}
           {level === 4 && "CONGRATULATIONS!"}
        </h1>
      </div>

      <div 
        onClick={handleScreenClick}
        className={`w-full max-w-4xl h-[500px] ${getSkyColor()} border-4 border-white rounded-lg relative overflow-hidden shadow-2xl cursor-pointer transition-colors duration-1000`}
      >
        
        {/* === SCENA DE JOC (LVL 1 & 2) === */}
        {(level === 1 || level === 2) && (
          <>
            <div className="absolute left-10 w-[80px] h-[90px] transition-transform z-10" style={{ top: `${playerY - 25}px` }}>
                <Player isJumping={isJumping} /> 
            </div>
            {gameState === 'PLAYING' && (
              <>
                {level === 1 && score >= targetScore ? (
                    <Clister key={`clister-${clisterAttempt}`} speed={currentSpeed - 2} onPositionUpdate={(x, w, h) => { objectPos.current = { x, w, h }; }} onPass={() => { setClisterAttempt(p => p + 1); objectPos.current = { x: 800, w: 50, h: 60 }; }} />
                ) : (
                    <Obstacle key={`obs-${level}-${score}`} speed={currentSpeed} onPositionUpdate={(x, w, h) => { objectPos.current = { x, w, h }; }} onPass={handlePass} />
                )}
              </>
            )}
            <div className="absolute bottom-0 w-full h-[50px] bg-court-floor border-t-4 border-white flex items-center justify-center">
                <span className="text-white/30 font-pixel text-xs">LEVEL {level}</span>
            </div>
             {level === 1 && score >= targetScore && gameState === 'PLAYING' && (
                <div className="absolute top-20 w-full text-center animate-bounce text-yellow-300 font-pixel text-sm stroke-black z-20">GRAB IT!</div>
            )}
          </>
        )}


        {/* === SCENA PENALTY (LVL 3) === */}
        {level === 3 && (
           <div className="w-full h-full relative flex flex-col items-center justify-end pb-20 perspective-[500px]">
              
              {/* TRIBUNA / FUNDAL */}
              <div className="absolute top-0 w-full h-[200px] bg-black/40 flex items-center justify-center">
                  <div className="text-white/20 font-pixel text-4xl animate-pulse">SUPORTERI</div>
              </div>

              {/* POARTA (CSS Art) */}
              <div className="absolute top-[150px] left-1/2 transform -translate-x-1/2 w-[350px] h-[200px] border-t-[12px] border-x-[12px] border-white z-0 flex justify-center items-end">
                  {/* PLASA (Grid) */}
                  <div className="w-full h-full border border-white/20 grid grid-cols-6 grid-rows-4 bg-white/5"></div>
              </div>

              {/* PORTARUL (Se misca) */}
              <div 
                className="absolute top-[220px] w-[80px] h-[120px] transition-transform duration-100 z-10"
                style={{ left: `${keeperPos}%`, transform: 'translateX(-50%)' }}
              >
                  {/* AICI PUI POZA CU PORTARUL */}
                  <img src="/assets/portar.png" className="w-full h-full object-contain pixelated" alt="GK" 
                       onError={(e) => { e.currentTarget.style.display='none'; }} /> 
                  {/* Fallback daca nu ai poza inca: */}
                  <div className="w-full h-full bg-red-600 border-2 border-white animate-bounce flex items-center justify-center text-white font-pixel text-xs">GK</div>
              </div>

              {/* MINGEA (Se animeaza cand tragi) */}
              <div 
                className="absolute w-[40px] h-[40px] z-20 transition-all duration-500 ease-out"
                style={{ 
                    left: `${ballState.left}%`, 
                    bottom: `${ballState.bottom}%`,
                    transform: `translateX(-50%) scale(${ballState.scale}) rotate(${ballState.fired ? '720deg' : '0deg'})`
                }}
              >
                 <img src="/assets/minge.png" className="w-full h-full object-contain pixelated" alt="Ball"
                      onError={(e) => { e.currentTarget.style.display='none'; }} />
                 <div className="w-full h-full bg-white rounded-full border-4 border-black shadow-lg"></div>
              </div>


              {/* MESAJ REZULTAT */}
              {penaltyMessage && (
                <div className="absolute top-20 left-0 w-full text-center font-pixel text-yellow-300 text-4xl animate-bounce drop-shadow-[0_5px_5px_rgba(0,0,0,1)] z-50">
                   {penaltyMessage}
                </div>
              )}

              {/* BARA DE PRECIZIE */}
              {!ballState.fired && (
                  <div className="absolute bottom-5 w-[80%] h-12 bg-gray-900/90 border-4 border-white rounded-full overflow-hidden shadow-2xl z-30">
                     <div className="absolute left-[40%] w-[20%] h-full bg-green-500"></div> {/* Zona Verde */}
                     <div className="absolute top-0 w-4 h-full bg-yellow-400 shadow-[0_0_15px_yellow]" style={{ left: `${cursorPos}%` }}></div>
                     <div className="absolute inset-0 flex items-center justify-center text-white/50 font-pixel text-[10px] pointer-events-none">CLICK PE VERDE</div>
                  </div>
              )}
           </div>
        )}


        {/* === THE PROPOSAL (LVL 4) === */}
        {level === 4 && (
          <div className="w-full h-full flex flex-col items-center justify-center relative bg-pink-500 z-40">
              {/* Confetti Animation here via CSS/JS */}
              <h1 className="font-pixel text-3xl md:text-5xl text-white text-center mb-10 drop-shadow-md p-4 animate-float">
                  MVP-ul Inimii Mele! 🏆<br/>
                  <span className="text-yellow-300 text-2xl md:text-4xl mt-4 block">WILL YOU BE MY VALENTINE?</span>
              </h1>
              
              <div className="flex gap-10 mt-10 relative w-full justify-center h-[200px]">
                  <button 
                    onClick={() => alert("❤️ YAAAAY! Trimite-mi mesaj acum! ❤️")}
                    className="h-16 px-10 bg-green-500 text-white font-pixel text-xl border-b-8 border-green-700 hover:border-b-4 hover:mt-1 active:border-b-0 shadow-xl rounded-xl animate-pulse z-50"
                  >
                    DA, VREAU!
                  </button>

                  <button 
                    onMouseEnter={runAway}
                    onClick={runAway}
                    style={{ position: 'absolute', top: noBtnPos.top, left: noBtnPos.left, transition: 'all 0.3s ease' }}
                    className="h-12 px-6 bg-red-500 text-white font-pixel text-sm border-b-4 border-red-700 rounded-lg shadow-lg z-50"
                  >
                    NU
                  </button>
              </div>
          </div>
        )}

        {/* MENIURI INTERMEDIARE */}
        {gameState !== 'PLAYING' && level < 4 && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-50 p-6 text-center">
            <h2 className={`font-pixel text-2xl md:text-3xl mb-4 ${gameState === 'VICTORY' ? 'text-green-400' : 'text-red-500'}`}>
               {gameState === 'START' && `LEVEL ${level} START`}
               {gameState === 'GAME_OVER' && "FAULT!!"}
               {gameState === 'VICTORY' && "VICTORY!"}
            </h2>
            <p className="text-white font-pixel text-xs md:text-sm mb-8 max-w-md">
               {level === 1 && gameState === 'START' && "Găsește clisterul! Sari peste adversare."}
               {level === 2 && gameState === 'START' && "Fugi spre poartă! Viteza crește."}
               {level === 3 && gameState === 'START' && "Ultima secundă. 7 Metri. Trage pe centru (Zona Verde)!"}
               {gameState === 'VICTORY' && "Bravo! Urmează pasul următor."}
               {gameState === 'GAME_OVER' && "Nu te lăsa!"}
            </p>
            <button 
              onClick={(e) => { e.stopPropagation(); gameState === 'VICTORY' ? nextLevel() : startGame(); }}
              className="px-6 py-4 bg-white text-black font-pixel border-b-4 border-gray-400 hover:scale-105 active:border-b-0"
            >
              {gameState === 'VICTORY' ? "CONTINUĂ >>" : "JOACĂ"}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}