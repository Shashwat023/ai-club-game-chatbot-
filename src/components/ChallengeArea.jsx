// ─── Challenge Area — Full Implementation ─────────────────────────────────────
// Shows the current round question, answer tiles, and reveal state.
// Tiles are LOCKED after first answer or when timer hits 0.

import { motion, AnimatePresence } from 'framer-motion';
import { useGame, CHALLENGES } from '../store/gameStore';
import { useSound } from '../hooks/useSound';

// Color palette for option tiles
const TILE_COLORS = [
    { border: '#00f5ff', bg: 'rgba(0,245,255,0.06)', glow: '#00f5ff' },
    { border: '#9b00ff', bg: 'rgba(155,0,255,0.06)', glow: '#9b00ff' },
    { border: '#00ffc8', bg: 'rgba(0,255,200,0.06)', glow: '#00ffc8' },
    { border: '#ff6a00', bg: 'rgba(255,106,0,0.06)', glow: '#ff6a00' },
    { border: '#ffd700', bg: 'rgba(255,215,0,0.06)', glow: '#ffd700' },
    { border: '#ff1a1a', bg: 'rgba(255,26,26,0.06)', glow: '#ff1a1a' },
];

function AnswerTile({ option, index, onPress, locked, revealed, isCorrect, wasChosen }) {
    const { playSound } = useSound();

    // State-derived visual style
    const getStyle = () => {
        if (!revealed) {
            return {
                border: locked ? `1px solid ${TILE_COLORS[index].border}22` : `1px solid ${TILE_COLORS[index].border}55`,
                background: locked ? 'rgba(255,255,255,0.01)' : TILE_COLORS[index].bg,
                color: locked ? '#ffffff44' : TILE_COLORS[index].border,
                cursor: locked ? 'not-allowed' : 'pointer',
                textShadow: locked ? 'none' : `0 0 10px ${TILE_COLORS[index].glow}88`,
            };
        }
        // Reveal state
        if (isCorrect) {
            return {
                border: '1px solid #00ffc8',
                background: 'rgba(0,255,200,0.12)',
                color: '#00ffc8',
                textShadow: '0 0 16px #00ffc8',
                boxShadow: '0 0 20px #00ffc844',
            };
        }
        if (wasChosen && !isCorrect) {
            return {
                border: '1px solid #ff1a1a',
                background: 'rgba(255,26,26,0.1)',
                color: '#ff1a1a',
                textShadow: '0 0 12px #ff1a1a',
            };
        }
        return {
            border: '1px solid #ffffff11',
            background: 'transparent',
            color: '#ffffff22',
        };
    };

    const style = getStyle();

    const handleClick = () => {
        if (locked) return;
        playSound('click');
        onPress(index);
    };

    return (
        <motion.button
            className="relative flex flex-col items-center justify-center rounded-lg p-4 min-h-[80px] w-full overflow-hidden"
            style={style}
            whileHover={!locked && !revealed ? {
                scale: 1.04,
                boxShadow: `0 0 20px ${TILE_COLORS[index].glow}55`,
                border: `1px solid ${TILE_COLORS[index].border}`,
            } : {}}
            whileTap={!locked && !revealed ? { scale: 0.94 } : {}}
            animate={
                revealed && isCorrect
                    ? { scale: [1, 1.06, 1], transition: { duration: 0.4, repeat: 2 } }
                    : revealed && wasChosen && !isCorrect
                        ? { x: [-4, 4, -4, 4, 0], transition: { duration: 0.3 } }
                        : {}
            }
            onClick={handleClick}
        >
            {/* Option letter */}
            <span className="font-mono text-xs opacity-50 absolute top-2 left-3">
                {String.fromCharCode(65 + index)}
            </span>

            {/* Label */}
            <span className="font-orbitron font-black text-base tracking-widest z-10">
                {option}
            </span>

            {/* Reveal indicator */}
            {revealed && isCorrect && (
                <motion.span
                    className="absolute top-2 right-3 text-xs font-mono text-neon-teal"
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                >
                    ✓ CORRECT
                </motion.span>
            )}
            {revealed && wasChosen && !isCorrect && (
                <motion.span
                    className="absolute top-2 right-3 text-xs font-mono text-danger-red"
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                >
                    ✕ WRONG
                </motion.span>
            )}

            {/* Corner accents */}
            <div className="absolute top-1 left-1 w-2 h-2 border-t border-l" style={{ borderColor: style.color + '88' }} />
            <div className="absolute bottom-1 right-1 w-2 h-2 border-b border-r" style={{ borderColor: style.color + '88' }} />
        </motion.button>
    );
}

export default function ChallengeArea() {
    const { state, dispatch } = useGame();
    const { roundAnswered, roundPhase, lastAnswer, round, timer } = state;

    const challenge = CHALLENGES[round - 1];
    const isRevealed = roundPhase === 'reveal' || roundPhase === 'finished';

    // Locked = answered, timer out, or not in playing phase
    const tilesLocked = roundAnswered || timer === 0 || roundPhase !== 'playing';

    const handleAnswer = (index) => {
        if (tilesLocked) return; // BUG FIX: extra guard
        const activePlayers = state.players.filter(p => p.status === 'active');
        // Use first active player as the "presser" for life deduction
        const presserPlayerId = activePlayers[0]?.id ?? 1;
        dispatch({
            type: 'SUBMIT_ANSWER',
            payload: { answerIndex: index, playerId: presserPlayerId },
        });
    };

    if (roundPhase === 'finished') {
        const winner = state.winner;
        return (
            <div className="panel relative w-full h-full flex flex-col items-center justify-center gap-6 overflow-hidden">
                <div className="corner-tl" /><div className="corner-tr" />
                <div className="corner-bl" /><div className="corner-br" />
                <motion.div
                    initial={{ scale: 0.7, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 200 }}
                    className="flex flex-col items-center gap-4"
                >
                    <span className="text-5xl">{winner ? '🏆' : '💀'}</span>
                    <h2 className="font-orbitron font-black text-3xl text-center tracking-widest"
                        style={{ color: winner ? '#ffd700' : '#ff1a1a', textShadow: `0 0 20px ${winner ? '#ffd700' : '#ff1a1a'}` }}>
                        {winner ? `P${winner.id} SURVIVES` : 'ALL ELIMINATED'}
                    </h2>
                    {winner && (
                        <p className="font-mono text-sm text-white/50 tracking-widest">
                            FINAL SCORE: <span style={{ color: '#ffd700' }}>{winner.score} PTS</span>
                        </p>
                    )}
                    <motion.button
                        className="btn-neon btn-neon-red px-10 py-3 mt-4"
                        animate={{ boxShadow: ['0 0 12px #ff1a1a, 0 0 30px #ff1a1a44', '0 0 24px #ff1a1a, 0 0 60px #ff1a1a88', '0 0 12px #ff1a1a, 0 0 30px #ff1a1a44'] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        onClick={() => dispatch({ type: 'RESET_GAME' })}
                    >
                        <span>↺ RESTART PROTOCOL</span>
                    </motion.button>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="panel relative w-full h-full flex flex-col overflow-hidden">
            <div className="corner-tl" /><div className="corner-tr" />
            <div className="corner-bl" /><div className="corner-br" />

            {/* Subtle grid background */}
            <div className="absolute inset-0 pointer-events-none opacity-20"
                style={{
                    backgroundImage: 'linear-gradient(rgba(0,245,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,245,255,0.03) 1px, transparent 1px)',
                    backgroundSize: '30px 30px',
                }}
            />

            {/* Header: round title + locked indicator */}
            <div className="relative z-10 px-4 py-2 border-b border-neon-cyan/10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <span className="font-orbitron text-xs text-neon-cyan font-bold tracking-widest">
                        ROUND {round} — {challenge?.title}
                    </span>
                </div>
                <AnimatePresence>
                    {tilesLocked && roundPhase === 'playing' && (
                        <motion.span
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="font-mono text-xs text-danger-red/80 tracking-widest"
                        >
                            ⊘ LOCKED
                        </motion.span>
                    )}
                    {isRevealed && (
                        <motion.span
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="font-mono text-xs tracking-widest"
                            style={{ color: lastAnswer === challenge?.correct ? '#00ffc8' : '#ff1a1a' }}
                        >
                            {lastAnswer === null ? '⏱ TIMEOUT' : lastAnswer === challenge?.correct ? '✓ CORRECT' : '✕ WRONG'}
                        </motion.span>
                    )}
                </AnimatePresence>
            </div>

            {/* Question */}
            <div className="relative z-10 px-5 py-4">
                <AnimatePresence mode="wait">
                    <motion.p
                        key={`q-${round}`}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.4 }}
                        className="font-mono text-sm text-white/80 tracking-wide leading-relaxed text-center"
                    >
                        {challenge?.question}
                    </motion.p>
                </AnimatePresence>
            </div>

            {/* Answer tiles */}
            <div className="relative z-10 flex-1 grid grid-cols-2 gap-3 px-4 pb-4">
                <AnimatePresence mode="wait">
                    {challenge?.options.map((option, index) => (
                        <motion.div
                            key={`${round}-${index}`}
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.07 }}
                        >
                            <AnswerTile
                                option={option}
                                index={index}
                                onPress={handleAnswer}
                                locked={tilesLocked}
                                revealed={isRevealed}
                                isCorrect={index === challenge.correct}
                                wasChosen={index === lastAnswer}
                            />
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {/* Reveal message */}
            <AnimatePresence>
                {isRevealed && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="relative z-10 mx-4 mb-3 text-center"
                    >
                        <p className="font-mono text-xs tracking-widest"
                            style={{ color: lastAnswer === challenge?.correct ? '#00ffc8' : '#ff1a1a' }}>
                            CORRECT ANSWER: <strong>{challenge?.options[challenge.correct]}</strong>
                        </p>
                        {roundPhase === 'reveal' && (
                            <motion.p
                                className="font-mono text-xs text-white/30 mt-1"
                                animate={{ opacity: [0.3, 0.8, 0.3] }}
                                transition={{ duration: 1.2, repeat: Infinity }}
                            >
                                NEXT ROUND LOADING...
                            </motion.p>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
