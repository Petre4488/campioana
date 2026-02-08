"use client";
import { useEffect, useRef } from "react";

interface ObstacleProps {
  speed: number;
  onPositionUpdate: (x: number, width: number, height: number) => void;
  onPass: () => void;
}

export default function Obstacle({ speed, onPositionUpdate, onPass }: ObstacleProps) {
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
      // AM SCOS "animate-pulse" DE AICI
      className="absolute bottom-[50px] w-[50px] h-[60px] bg-enemy-red border-2 border-white flex items-center justify-center shadow-md"
    >
      <div className="text-white font-pixel text-xs font-bold">
        {'>'}:|
      </div>
    </div>
  );
}