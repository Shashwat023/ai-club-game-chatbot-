// ─── Countdown Timer Component ────────────────────────────────────────────────
// Large SVG circular ring timer visible from distance.
// Color shifts: green → yellow → orange → red as time decreases.
// Pulses urgently when ≤5s remain.

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGame } from '../store/gameStore';

const RADIUS = 54;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const FULL_TIME = 30; // default seconds — GAME LOGIC HOOK: change per round

function getTimerColor(remaining, total) {
    const ratio = remaining / total;
    if (ratio > 0.6) return { stroke: '#00ffc8', text: '#00ffc8', glow: '#00ffc8' };
    if (ratio > 0.35) return { stroke: '#ffd700', text: '#ffd700', glow: '#ffd700' };
    if (ratio > 0.15) return { stroke: '#ff6a00', text: '#ff6a00', glow: '#ff6a00' };
    return { stroke: '#ff1a1a', text: '#ff1a1a', glow: '#ff1a1a' };
}

export default function CountdownTimer() {
    const { state, dispatch } = useGame();
    const { timer, timerRunning, round, totalRounds } = state;

    // GAME LOGIC HOOK: tick the timer
    useEffect(() => {
        if (!timerRunning) return;
        const interval = setInterval(() => dispatch({ type: 'TICK' }), 1000);
        return () => clearInterval(interval);
    }, [timerRunning, dispatch]);

    const color = getTimerColor(timer, FULL_TIME);
    const progress = Math.max(0, timer / FULL_TIME);
    const dashOffset = CIRCUMFERENCE * (1 - progress);
    const isDanger = timer <= 5 && timerRunning;
    const isCritical = timer <= 3 && timerRunning;

    return (
        <div className="panel flex items-center justify-between px-6 py-3 relative overflow-hidden">
            <div className="corner-tl" />
            <div className="corner-tr" />
            <div className="corner-bl" />
            <div className="corner-br" />

            {/* Round info */}
            <div className="flex flex-col items-start">
                <span className="font-mono text-xs text-white/40 tracking-widest uppercase">Round</span>
                <span
                    className="font-orbitron font-black text-3xl"
                    style={{ color: '#00f5ff', textShadow: '0 0 12px #00f5ff' }}
                >
                    {round}<span className="text-base text-white/30">/{totalRounds}</span>
                </span>
                <span className="font-mono text-xs text-white/50 tracking-widest">
                    {timerRunning ? '● RUNNING' : '⏸ PAUSED'}
                </span>
            </div>

            {/* Circular ring */}
            <div className="relative flex items-center justify-center">
                <motion.div
                    animate={isCritical ? { scale: [1, 1.06, 1] } : isDanger ? { scale: [1, 1.03, 1] } : {}}
                    transition={{ duration: isCritical ? 0.4 : 0.8, repeat: Infinity }}
                >
                    <svg width="130" height="130" viewBox="0 0 130 130">
                        {/* Background ring */}
                        <circle
                            cx="65" cy="65" r={RADIUS}
                            fill="none"
                            stroke="rgba(255,255,255,0.05)"
                            strokeWidth="6"
                        />
                        {/* Progress ring */}
                        <circle
                            cx="65" cy="65" r={RADIUS}
                            fill="none"
                            stroke={color.stroke}
                            strokeWidth="6"
                            strokeLinecap="round"
                            strokeDasharray={CIRCUMFERENCE}
                            strokeDashoffset={dashOffset}
                            transform="rotate(-90 65 65)"
                            style={{
                                transition: 'stroke-dashoffset 0.9s linear, stroke 0.5s ease',
                                filter: `drop-shadow(0 0 6px ${color.glow})`,
                            }}
                        />
                        {/* Tick marks */}
                        {Array.from({ length: 30 }, (_, i) => {
                            const angle = (i / 30) * 360 - 90;
                            const rad = (angle * Math.PI) / 180;
                            const inner = RADIUS - 5;
                            const outer = RADIUS - 1;
                            const x1 = 65 + inner * Math.cos(rad);
                            const y1 = 65 + inner * Math.sin(rad);
                            const x2 = 65 + outer * Math.cos(rad);
                            const y2 = 65 + outer * Math.sin(rad);
                            return (
                                <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
                                    stroke={i < timer ? color.stroke : 'rgba(255,255,255,0.05)'}
                                    strokeWidth="1"
                                />
                            );
                        })}
                    </svg>

                    {/* Center number */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <motion.span
                            key={timer}
                            initial={{ scale: 1.3, opacity: 0.7 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.2 }}
                            className="font-orbitron font-black leading-none"
                            style={{
                                fontSize: '2.4rem',
                                color: color.text,
                                textShadow: `0 0 16px ${color.glow}`,
                            }}
                        >
                            {timer < 10 ? `0${timer}` : timer}
                        </motion.span>
                        <span className="font-mono text-xs text-white/30 tracking-widest">SEC</span>
                    </div>
                </motion.div>
            </div>

            {/* Danger flash overlay */}
            {isDanger && (
                <motion.div
                    className="absolute inset-0 pointer-events-none rounded-lg"
                    animate={{ opacity: [0, 0.06, 0] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                    style={{ background: color.glow }}
                />
            )}

            {/* Status label */}
            <div className="flex flex-col items-end">
                <span className="font-mono text-xs text-white/40 tracking-widest uppercase">Status</span>
                <motion.span
                    className="font-orbitron font-bold text-sm"
                    style={{ color: color.text, textShadow: `0 0 8px ${color.glow}` }}
                    animate={{ opacity: isDanger ? [1, 0.5, 1] : 1 }}
                    transition={{ duration: 0.5, repeat: isDanger ? Infinity : 0 }}
                >
                    {timer === 0 ? 'TIME UP' : isDanger ? 'CRITICAL' : timerRunning ? 'ACTIVE' : 'STANDBY'}
                </motion.span>
                <span className="font-mono text-xs text-white/30 mt-1">
                    {/* GAME LOGIC HOOK: show challenge name here */}
                    PROTOCOL ACTIVE
                </span>
            </div>
        </div>
    );
}
