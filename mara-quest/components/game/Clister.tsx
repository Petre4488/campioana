"use client";
import { useEffect, useRef } from "react";

interface ClisterProps {
  speed: number;
  onPositionUpdate: (x: number, width: number, height: number) => void;
  onPass: () => void;
}

export default function Clister({ speed, onPositionUpdate, onPass }: ClisterProps) {
  const xRef = useRef(800);
  const elementRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number | null>(null);

  useEffect(() => {
    const move = () => {
      xRef.current -= speed;
      
      if (elementRef.current) {
        elementRef.current.style.left = `${xRef.current}px`;
      }

      onPositionUpdate(xRef.current, 50, 60);

      if (xRef.current < -100) {
        onPass();
        return;
      }

      requestRef.current = requestAnimationFrame(move);
    };

    requestRef.current = requestAnimationFrame(move);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [speed, onPositionUpdate, onPass]);

  return (
    <div
      ref={elementRef}
      style={{ left: '800px' }}
      className="absolute bottom-[50px] w-[50px] h-[60px] bg-yellow-400 border-4 border-white flex flex-col items-center justify-center shadow-[0_0_15px_rgba(255,215,0,0.8)] z-10"
    >
      <div className="w-6 h-8 bg-white/80 border-2 border-gray-400 rounded-sm"></div>
      <div className="text-[8px] font-pixel text-black mt-1">GLUE</div>
    </div>
  );
}