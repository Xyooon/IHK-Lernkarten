import React from 'react';
import { Skull } from 'lucide-react';

const IceBearBoss = ({ hp, maxHp, isDamaged, isAttacking }) => {
    const hpPercent = (hp / maxHp) * 100;

    return (
        <div className={`relative w-64 h-64 mx-auto transition-transform duration-200 ${isDamaged ? 'animate-shake' : 'animate-float'} ${isAttacking ? 'animate-lunge' : ''}`}>
            {/* Aura/Glow Effect */}
            <div className="absolute inset-0 bg-blue-500 rounded-full blur-3xl opacity-20 animate-pulse"></div>

            {/* ICE BEAR SVG */}
            <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-2xl">
                <defs>
                    <linearGradient id="iceGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#E0F7FA" />
                        <stop offset="100%" stopColor="#81D4FA" />
                    </linearGradient>
                    <radialGradient id="eyeGlow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#FF0000" stopOpacity="1" />
                        <stop offset="100%" stopColor="#990000" stopOpacity="0" />
                    </radialGradient>
                </defs>

                {/* Body - Main Shape */}
                <path
                    d="M100 40 C60 40 30 70 30 110 C30 160 50 190 100 190 C150 190 170 160 170 110 C170 70 140 40 100 40 Z"
                    fill="url(#iceGradient)"
                    stroke="#0288D1"
                    strokeWidth="3"
                />

                {/* Ears */}
                <circle cx="50" cy="50" r="15" fill="url(#iceGradient)" stroke="#0288D1" strokeWidth="3" />
                <circle cx="150" cy="50" r="15" fill="url(#iceGradient)" stroke="#0288D1" strokeWidth="3" />
                <circle cx="50" cy="50" r="10" fill="#B3E5FC" />
                <circle cx="150" cy="50" r="10" fill="#B3E5FC" />

                {/* Angry Eyes */}
                <g className={isDamaged ? "animate-flash-red" : ""}>
                    {/* Left Eye */}
                    <path d="M70 90 L100 100 L70 105 Z" fill="#FF1744" transform="rotate(15 70 90)" />
                    <circle cx="75" cy="95" r="5" fill="white" />

                    {/* Right Eye */}
                    <path d="M130 90 L100 100 L130 105 Z" fill="#FF1744" transform="rotate(-15 130 90)" />
                    <circle cx="125" cy="95" r="5" fill="white" />
                </g>

                {/* Glowing Eyes Effect */}
                <circle cx="75" cy="95" r="8" fill="url(#eyeGlow)" className="animate-pulse" opacity="0.6" />
                <circle cx="125" cy="95" r="8" fill="url(#eyeGlow)" className="animate-pulse" opacity="0.6" />


                {/* Snout */}
                <ellipse cx="100" cy="125" rx="25" ry="18" fill="#B3E5FC" />
                <path d="M90 120 L110 120 L100 130 Z" fill="#01579B" /> {/* Nose */}

                {/* Mouth/Teeth - Angry */}
                <path d="M90 145 Q100 155 110 145" fill="none" stroke="#01579B" strokeWidth="3" />
                <path d="M85 145 L80 160 L90 145" fill="white" /> {/* Fang L */}
                <path d="M115 145 L120 160 L110 145" fill="white" /> {/* Fang R */}

                {/* Scar */}
                <path d="M140 60 L160 80" stroke="#FF5252" strokeWidth="2" opacity="0.7" />

                {/* Ice Shards / Spikes on Shoulders */}
                <path d="M20 100 L40 90 L35 110 Z" fill="#E1F5FE" stroke="#81D4FA" />
                <path d="M180 100 L160 90 L165 110 Z" fill="#E1F5FE" stroke="#81D4FA" />
            </svg>

            {/* HP Overlay if wanted directly on boss, but user has bar already. */}
            {isDamaged && (
                <div className="absolute top-0 right-0 text-red-500 font-bold text-2xl animate-bounce">
                    -DMG!
                </div>
            )}
        </div>
    );
};

export default IceBearBoss;
