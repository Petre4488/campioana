import { useState, useEffect, useRef, useCallback } from 'react';

const GRAVITY = 0.6;
const JUMP_FORCE = -14;
const GROUND_HEIGHT = 50; 
const PLAYER_HEIGHT = 60;

export function useGravity(gameHeight: number = 500) {
  // 1. STATE: Folosit doar pentru randare (ce vede utilizatorul)
  const [y, setRenderY] = useState(0); 
  const [isJumping, setIsJumping] = useState(false); // Starea pentru UI (animații)

  // 2. REFS: Folosite pentru calcule matematice instantanee (fără re-render)
  const posRef = useRef(0);
  const velRef = useRef(0);
  const isJumpingRef = useRef(false); // Ținem minte intern dacă sare
  
  // Fix pentru eroarea TS: inițializăm cu null
  const requestRef = useRef<number | null>(null);

  const jump = useCallback(() => {
    // Putem sări doar dacă nu suntem deja în aer
    if (!isJumpingRef.current) {
      velRef.current = JUMP_FORCE;
      isJumpingRef.current = true;
      setIsJumping(true); // Actualizăm și UI-ul
    }
  }, []);

  useEffect(() => {
    const floorLimit = gameHeight - GROUND_HEIGHT - PLAYER_HEIGHT;

    const updatePhysics = () => {
      // Calculăm noua poziție
      velRef.current += GRAVITY;
      posRef.current += velRef.current;

      // Verificăm coliziunea cu podeaua
      if (posRef.current >= floorLimit) {
        posRef.current = floorLimit;
        velRef.current = 0;
        
        // Dacă tocmai a aterizat, actualizăm starea
        if (isJumpingRef.current) {
            isJumpingRef.current = false;
            setIsJumping(false); // Resetăm UI-ul doar când atinge pământul
        }
      }

      // Actualizăm poziția vizuală
      setRenderY(posRef.current);

      // Continuăm bucla
      requestRef.current = requestAnimationFrame(updatePhysics);
    };

    requestRef.current = requestAnimationFrame(updatePhysics);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameHeight]);

  return { 
    y, 
    jump, 
    isJumping // Acum returnăm variabila de State, nu Ref-ul
  };
}