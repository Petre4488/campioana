/* eslint-disable @next/next/no-img-element */

interface PlayerProps {
  isJumping: boolean;
}

export default function Player({ isJumping }: PlayerProps) {
  // ✅ CORECT: Calea începe direct cu /assets/
  const imageSrc = isJumping ? "/assets/mara-jump.png" : "/assets/mara-run.png";

  return (
    // Am scos w-full/h-full și am pus dimensiuni fixe mari pe imagine ca să se vadă pixelii bine
    <div className="w-full h-full relative flex items-end justify-center">
      <img 
        src={imageSrc}
        alt="Mara"
        className="w-full h-full object-contain pixelated"
        style={{ imageRendering: 'pixelated' }} // Forțăm pixel art
      />
    </div>
  );
}