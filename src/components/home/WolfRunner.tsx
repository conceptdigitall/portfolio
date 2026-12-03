"use client";

import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { useWolfRuntime } from '@/lib/useWolfRuntime';
import { getRigForPose, WOLF_MOTION_PAUSE_EVENT, type WolfPose } from '@/lib/wolfTypes';
import ManedWolfFrontSvg from './ManedWolfFrontSvg';
import ManedWolfProfileSvg from './ManedWolfProfileSvg';
import './wolf-runner.css';

/**
 * Lobo-Guará protagonista vivo da Concept Digital:
 * - Entra pelo Hero, salta e senta sobre palavras, frases, cards e palcos reais
 * - Alterna entre rig lateral (correndo, andando, sentado de perfil, salto em arco)
 *   e rig frontal (sentado olhando pro usuário, salto frontal 2.5D)
 * - Destaca frases e bordas dos elementos por onde passa até sair pela direita no rodapé
 */
export default function WolfRunner() {
    const reducedMotion = useReducedMotion();
    const [rigPose, setRigPose] = useState<WolfPose>('sit-front');
    const [userPaused, setUserPaused] = useState(false);

    const actorRef = useRef<HTMLDivElement>(null);
    const flipRef = useRef<HTMLDivElement>(null);
    const clickHopRef = useRef<(() => void) | null>(null);

    const motionPaused = reducedMotion || userPaused;

    const handleRigPoseChange = useCallback((nextPose: WolfPose) => {
        setRigPose(nextPose);
    }, []);

    useEffect(() => {
        const onPauseToggle = (e: Event) => {
            const custom = e as CustomEvent<boolean>;
            setUserPaused(Boolean(custom.detail));
        };
        window.addEventListener(WOLF_MOTION_PAUSE_EVENT, onPauseToggle);
        return () => window.removeEventListener(WOLF_MOTION_PAUSE_EVENT, onPauseToggle);
    }, []);

    useWolfRuntime({
        actorRef,
        flipRef,
        clickHopRef,
        motionPaused,
        onRigPoseChange: handleRigPoseChange,
    });

    const currentRig = getRigForPose(rigPose);

    return (
        <div
            aria-hidden="true"
            className={`pointer-events-none fixed inset-0 z-30 overflow-hidden ${motionPaused ? 'wr-paused' : ''}`}
        >
            <div
                ref={actorRef}
                onClick={() => clickHopRef.current?.()}
                style={{ transform: 'translate3d(-220px, 220px, 0)', transformOrigin: '50% 87.5%' }}
                className="wr-sit-front wr-phase-none pointer-events-auto cursor-pointer absolute left-0 top-0 w-[62px] sm:w-[112px] will-change-transform select-none"
            >
                <div ref={flipRef} className="wr-flip">
                    {currentRig === 'front' ? (
                        <ManedWolfFrontSvg pose={rigPose} />
                    ) : (
                        <ManedWolfProfileSvg pose={rigPose} />
                    )}
                </div>
            </div>
        </div>
    );
}
