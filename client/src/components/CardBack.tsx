import React, { useId } from 'react';

interface CardBackProps {
  size?: 'mini' | 'sm' | 'md';
  className?: string;
}

/**
 * Vintage 1920s Wall Street Card Back:
 * Dark walnut wood base, geometric Art Deco gold frame, central clock dial
 * and curved metallic gold text "BUSINESS TIME".
 */
export const CardBack: React.FC<CardBackProps> = ({
  size = 'md',
  className = '',
}) => {
  const arcId = useId();

  if (size === 'mini') {
    return (
      <div
        className={[
          'w-[18px] h-[25px] rounded-[3px] bg-walnut-wood border border-[#D4AF37]/85 shadow-sm relative overflow-hidden flex items-center justify-center',
          className,
        ].join(' ')}
      >
        <div className="w-[12px] h-[19px] border border-[#D4AF37]/55 rounded-[1px] flex items-center justify-center">
          <div className="w-2 h-2 rounded-full border border-[#F5D76E]" />
        </div>
      </div>
    );
  }

  const sizeClass =
    size === 'sm'
      ? 'w-[96px] h-[138px] rounded-xl'
      : 'w-[126px] h-[182px] sm:w-[140px] sm:h-[200px] rounded-2xl';

  return (
    <div
      className={[
        'relative select-none bg-walnut-wood border-2 border-[#D4AF37] shadow-xl overflow-hidden',
        sizeClass,
        className,
      ].join(' ')}
    >
      <svg
        viewBox="0 0 140 200"
        className="w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient
            id={`gold_${arcId}`}
            x1="0"
            y1="0"
            x2="140"
            y2="200"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FFF0B3" />
            <stop offset="40%" stopColor="#D4AF37" />
            <stop offset="75%" stopColor="#F5D76E" />
            <stop offset="100%" stopColor="#9B7014" />
          </linearGradient>
          <path id={`textArcTop_${arcId}`} d="M 24 102 A 46 46 0 0 1 116 102" />
          <path id={`textArcBot_${arcId}`} d="M 112 108 A 42 42 0 0 1 28 108" />
        </defs>

        {/* Outer Art Deco Double Frame */}
        <rect
          x="7"
          y="7"
          width="126"
          height="186"
          rx="8"
          stroke={`url(#gold_${arcId})`}
          strokeWidth="1.6"
        />
        <rect
          x="12"
          y="12"
          width="116"
          height="176"
          rx="5"
          stroke="#D4AF37"
          strokeOpacity="0.65"
          strokeWidth="1"
        />

        {/* 4 Geometric Art Deco Corner Ornaments */}
        <path d="M12 30 H24 V12 M12 22 H20 V12" stroke="#D4AF37" strokeWidth="1.2" />
        <path d="M128 30 H116 V12 M128 22 H120 V12" stroke="#D4AF37" strokeWidth="1.2" />
        <path d="M12 170 H24 V188 M12 178 H20 V188" stroke="#D4AF37" strokeWidth="1.2" />
        <path d="M128 170 H116 V188 M128 178 H120 V188" stroke="#D4AF37" strokeWidth="1.2" />

        {/* Art Deco Vertical Diamonds */}
        <path d="M70 16 V42 M70 158 V184" stroke="#D4AF37" strokeOpacity="0.5" strokeWidth="1.2" />
        <polygon points="70,18 75,26 70,34 65,26" fill="#D4AF37" fillOpacity="0.75" />
        <polygon points="70,166 75,174 70,182 65,174" fill="#D4AF37" fillOpacity="0.75" />

        {/* Curved Gold Text "BUSINESS TIME" */}
        <text
          fill={`url(#gold_${arcId})`}
          fontSize="10.2"
          fontWeight="800"
          letterSpacing="2.3"
          fontFamily="Kanit, Prompt, serif"
        >
          <textPath href={`#textArcTop_${arcId}`} startOffset="50%" textAnchor="middle">
            BUSINESS TIME
          </textPath>
        </text>

        <text
          fill="#D4AF37"
          fillOpacity="0.8"
          fontSize="6.8"
          fontWeight="700"
          letterSpacing="1.8"
          fontFamily="Kanit, Prompt, serif"
        >
          <textPath href={`#textArcBot_${arcId}`} startOffset="50%" textAnchor="middle">
            WALL ST • 1929
          </textPath>
        </text>

        {/* Central Vintage Pocket-Watch Clock Dial */}
        <circle
          cx="70"
          cy="100"
          r="30"
          fill="#180B05"
          stroke={`url(#gold_${arcId})`}
          strokeWidth="2.2"
        />
        <circle
          cx="70"
          cy="100"
          r="25"
          stroke="#D4AF37"
          strokeOpacity="0.5"
          strokeWidth="1"
          strokeDasharray="2 3"
        />

        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i * 30 * Math.PI) / 180;
          const isQuarter = i % 3 === 0;
          const r1 = isQuarter ? 18.5 : 20.5;
          const r2 = 23.5;
          return (
            <line
              key={i}
              x1={70 + r1 * Math.sin(angle)}
              y1={100 - r1 * Math.cos(angle)}
              x2={70 + r2 * Math.sin(angle)}
              y2={100 - r2 * Math.cos(angle)}
              stroke="#F5D76E"
              strokeWidth={isQuarter ? '2' : '1.1'}
              strokeLinecap="round"
            />
          );
        })}

        {/* Ornate Clock Hands */}
        <line
          x1="70"
          y1="100"
          x2="58"
          y2="91"
          stroke="#FFF0B3"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <line
          x1="70"
          y1="100"
          x2="84"
          y2="87"
          stroke="#D4AF37"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="70" cy="100" r="3" fill="#F5D76E" stroke="#261209" strokeWidth="1" />
      </svg>
    </div>
  );
};
