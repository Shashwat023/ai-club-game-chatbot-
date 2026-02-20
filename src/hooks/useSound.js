// ─── Sound Effect Hook ────────────────────────────────────────────────────────
// Placeholder: logs sounds to console. Ready for Howler.js or Web Audio hookup.
//
// To add real sounds:
//   1. npm install howler
//   2. Import { Howl } from 'howler'
//   3. Replace the SOUND_MAP entries with: new Howl({ src: ['/sounds/name.mp3'] })
//   4. Change play() to sound.play()

const SOUND_MAP = {
    click: '🔊 click',
    tick: '🔊 tick',
    warning: '🚨 warning',
    danger: '🚨 danger',
    elimination: '💀 elimination',
    levelUp: '⬆️  levelUp',
    bonus: '⭐ bonus',
    glitch: '⚡ glitch',
    win: '🏆 win',
    countdown: '⏱️  countdown',
    join: '👤 player-join',
    correct: '✅ correct',
    wrong: '❌ wrong',
};

export function useSound() {
    /**
     * Play a named sound effect.
     * @param {keyof typeof SOUND_MAP} name - Sound identifier
     */
    const playSound = (name) => {
        // SOUND HOOK: Replace console.log with actual audio playback
        if (import.meta.env.DEV) {
            console.log(`[SOUND] ${SOUND_MAP[name] ?? name}`);
        }
    };

    return { playSound };
}
