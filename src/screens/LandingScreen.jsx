// ─── Landing / Attract Screen ────────────────────────────────────────────────
// Purpose: Visually dramatic attract screen. Should look ALIVE even when idle.
// Draws bystanders in from across the room.

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useGame } from '../store/gameStore';

// Rotating warning messages shown in the ticker
const TICKER_MESSAGES = [
    'SYSTEM MONITORING ACTIVE',
    'HUMAN DETECTED',
    'INITIATING SURVIVAL PROTOCOL',
    'ALL CONTESTANTS WILL BE EVALUATED',
    'RESISTANCE IS FUTILE',
    'COGNITIVE CAPACITY BEING ASSESSED',
    'FAILURE IS NOT AN OPTION — IT IS A CERTAINTY',
    'WELCOME TO THE AI SURVIVAL PROTOCOL',
    'YOUR PERFORMANCE IS BEING RECORDED',
    'SYSTEM UPTIME: 99.97%',
    'THREAT LEVEL: MAXIMUM',
];

// ─── Particle Canvas ─────────────────────────────────────────────────────────
function ParticleCanvas() {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let animId;

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener('resize', resize);

        // Create particles
        const PARTICLE_COUNT = 80;
        const particles = Array.from({ length: PARTICLE_COUNT }, () => ({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.4,
            vy: (Math.random() - 0.5) * 0.4,
            size: Math.random() * 2 + 0.5,
            alpha: Math.random() * 0.5 + 0.1,
        }));

        const draw = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Draw connections
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 120) {
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = `rgba(0, 245, 255, ${0.08 * (1 - dist / 120)})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                }
            }

            // Draw particles
            particles.forEach(p => {
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(0, 245, 255, ${p.alpha})`;
                ctx.shadowBlur = 6;
                ctx.shadowColor = '#00f5ff';
                ctx.fill();
                ctx.shadowBlur = 0;

                // Move
                p.x += p.vx;
                p.y += p.vy;
                if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
                if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
            });

            animId = requestAnimationFrame(draw);
        };

        draw();
        return () => {
            cancelAnimationFrame(animId);
            window.removeEventListener('resize', resize);
        };
    }, []);

    return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />;
}

// ─── Main Landing Screen ──────────────────────────────────────────────────────
export default function LandingScreen() {
    const { goTo } = useGame();
    const tickerText = TICKER_MESSAGES.join('   ◈   ');

    return (
        <div className="relative w-full h-screen flex flex-col items-center justify-center overflow-hidden bg-dark-900 grid-bg">
            {/* Scanline overlay */}
            <div className="scanline-overlay" />

            {/* Particle background */}
            <ParticleCanvas />

            {/* Radial glow behind title */}
            <div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                style={{
                    width: '600px', height: '400px',
                    background: 'radial-gradient(ellipse, rgba(0,245,255,0.08) 0%, transparent 70%)',
                }}
            />

            {/* Content */}
            <div className="relative z-10 flex flex-col items-center text-center px-8">

                {/* System label */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.6 }}
                    className="font-mono text-xs tracking-[0.4em] text-neon-cyan/60 mb-6 uppercase"
                >
                    ◈ AI SYSTEM v4.7.2 — ACTIVE ◈
                </motion.div>

                {/* Main title */}
                <motion.h1
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4, duration: 0.8, ease: 'easeOut' }}
                    className="font-orbitron font-black text-glow-cyan text-neon-cyan leading-none mb-2"
                    style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)', letterSpacing: '0.05em' }}
                    data-text="AI SURVIVAL PROTOCOL"
                >
                    AI SURVIVAL PROTOCOL
                </motion.h1>

                {/* Divider */}
                <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: 0.8, duration: 0.6 }}
                    className="w-full max-w-xl h-px bg-gradient-to-r from-transparent via-neon-cyan to-transparent my-4"
                />

                {/* Subtitle */}
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.8 }}
                    transition={{ delay: 1.0, duration: 0.6 }}
                    className="font-mono text-lg text-white/70 tracking-widest mb-2 uppercase"
                >
                    HUMAN VS SYSTEM
                </motion.p>
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.6 }}
                    transition={{ delay: 1.2, duration: 0.6 }}
                    className="font-mono text-sm text-neon-cyan/50 tracking-[0.3em] mb-12 uppercase"
                >
                    Beat the System. Survive the Trial.
                </motion.p>

                {/* START button */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.4, duration: 0.6 }}
                >
                    <motion.button
                        className="btn-neon text-xl px-16 py-5 relative"
                        animate={{
                            boxShadow: [
                                '0 0 12px #00f5ff, 0 0 30px #00f5ff44',
                                '0 0 24px #00f5ff, 0 0 60px #00f5ff88',
                                '0 0 12px #00f5ff, 0 0 30px #00f5ff44',
                            ],
                        }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                        onClick={() => goTo('join')}
                    >
                        <span>▶ ENTER PROTOCOL</span>
                    </motion.button>
                </motion.div>

                {/* Player count hint */}
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.4 }}
                    transition={{ delay: 1.8, duration: 0.6 }}
                    className="font-mono text-xs text-white/40 mt-6 tracking-widest"
                >
                    SUPPORTS 1–6 PLAYERS
                </motion.p>
            </div>

            {/* Corner decorations */}
            {[
                'top-6 left-6',
                'top-6 right-6',
                'bottom-6 left-6',
                'bottom-6 right-6',
            ].map((pos, i) => (
                <div
                    key={i}
                    className={`absolute ${pos} w-8 h-8`}
                    style={{
                        borderColor: '#00f5ff',
                        borderStyle: 'solid',
                        borderWidth: i < 2
                            ? `2px 0 0 ${i === 0 ? '2px' : '0'}`
                            : `0 0 2px ${i === 2 ? '2px' : '0'}`,
                        ...(i === 1 || i === 3 ? { borderRightWidth: '2px', borderLeftWidth: 0 } : {}),
                    }}
                />
            ))}

            {/* Bottom ticker */}
            <div className="absolute bottom-0 left-0 right-0 bg-dark-800/90 border-t border-neon-cyan/20 py-2 overflow-hidden">
                <div className="ticker-wrap">
                    <div className="ticker-inner font-mono text-xs text-neon-cyan/60 tracking-widest">
                        {tickerText}&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{tickerText}
                    </div>
                </div>
            </div>

            {/* Live status indicator */}
            <div className="absolute top-4 right-6 flex items-center gap-2">
                <motion.div
                    className="w-2 h-2 rounded-full bg-neon-teal"
                    animate={{ opacity: [1, 0.3, 1] }}
                    transition={{ duration: 1.2, repeat: Infinity }}
                />
                <span className="font-mono text-xs text-neon-teal/60 tracking-widest">SYSTEM LIVE</span>
            </div>
        </div>
    );
}
