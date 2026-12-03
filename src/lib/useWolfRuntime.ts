import { useEffect, type MutableRefObject, type RefObject } from 'react';
import {
    applyAnchorHighlight,
    computeSafeBounds,
    resolveAnchorElement,
    selectBestAnchor,
    type ViewportMetrics,
} from './wolfAnchors';
import {
    buildJumpTrajectory,
    pickCardStrollRatio,
    stepJumpTrajectory,
} from './wolfPhysics';
import {
    getRigForPose,
    type WolfJumpPhase,
    type WolfJumpTrajectory,
    type WolfPose,
    type WolfResolvedAnchor,
} from './wolfTypes';

const POSE_CLASSES: WolfPose[] = ['idle', 'walk', 'run', 'sit-side', 'sit-front', 'jump-side', 'jump-front'];
const PHASE_CLASSES: WolfJumpPhase[] = ['none', 'crouch', 'air-up', 'air-down', 'land'];

interface UseWolfRuntimeParams {
    actorRef: RefObject<HTMLDivElement | null>;
    flipRef: RefObject<HTMLDivElement | null>;
    clickHopRef: MutableRefObject<(() => void) | null>;
    motionPaused: boolean;
    onRigPoseChange: (pose: WolfPose) => void;
}

export function useWolfRuntime({
    actorRef,
    flipRef,
    clickHopRef,
    motionPaused,
    onRigPoseChange,
}: UseWolfRuntimeParams): void {
    useEffect(() => {
        const actor = actorRef.current;
        const flip = flipRef.current;
        if (!actor || !flip) return;

        let anchorEls: HTMLElement[] = [];
        const refreshElements = () => {
            anchorEls = Array.from(document.querySelectorAll<HTMLElement>('[data-wolf-anchor]'));
        };
        refreshElements();

        const getMetrics = (): ViewportMetrics => {
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const scrollY = window.scrollY;
            const scrollable = Math.max(1, document.documentElement.scrollHeight - vh);
            const scrollRatio = Math.min(1, Math.max(0, scrollY / scrollable));
            return { vw, vh, scrollY, scrollRatio, wolfWidth: actor.offsetWidth || (vw < 640 ? 62 : 112) };
        };

        let pose: WolfPose = 'sit-front';
        let phase: WolfJumpPhase = 'none';
        let facingLeft = false;
        let activeAnchor: WolfResolvedAnchor | null = null;
        let currentRatioX = 0.75;
        let strollTargetRatioX: number | null = null;

        let viewX = -140;
        let viewY = 260;
        let entryRunActive = false;
        let entryLaunchX = 96;
        let exitingRight = false;
        let exitedOffscreen = false;
        let nextStrollAt = performance.now() + 3800;
        let raf = 0;
        let jump: WolfJumpTrajectory | null = null;

        const syncPoseClasses = (nextPose: WolfPose, nextPhase: WolfJumpPhase = 'none') => {
            if (nextPose !== pose) {
                const prevPose = pose;
                pose = nextPose;
                POSE_CLASSES.forEach((p) => actor.classList.toggle(`wr-${p}`, p === nextPose));
                if (
                    getRigForPose(prevPose) !== getRigForPose(nextPose) ||
                    prevPose === 'sit-side' ||
                    nextPose === 'sit-side' ||
                    prevPose === 'jump-front' ||
                    nextPose === 'jump-front'
                ) {
                    onRigPoseChange(nextPose);
                }
            }
            if (nextPhase !== phase) {
                phase = nextPhase;
                PHASE_CLASSES.forEach((ph) => actor.classList.toggle(`wr-phase-${ph}`, ph === nextPhase));
            }
        };

        const setFacing = (left: boolean) => {
            if (left === facingLeft) return;
            facingLeft = left;
            flip.classList.toggle('wr-left', left);
        };

        const renderActor = (scale = 1, pitchDeg = 0) => {
            const w = actor.offsetWidth || 112;
            const h = actor.offsetHeight || w * (160 / 220);
            const signedPitch = facingLeft ? -pitchDeg : pitchDeg;
            actor.style.transform = `translate3d(${(viewX - w * 0.5).toFixed(1)}px, ${(viewY - h * 0.875).toFixed(1)}px, 0) scale(${scale.toFixed(3)}) rotate(${signedPitch.toFixed(1)}deg)`;
        };

        const beginJumpTo = (target: WolfResolvedAnchor, now: number, customRatio?: number) => {
            const live = resolveAnchorElement(target.el, getMetrics(), customRatio ?? target.ratioX) ?? target;
            const dx = live.viewX - viewX;
            jump = buildJumpTrajectory(viewX, viewY, live, now, window.scrollX, window.scrollY);
            activeAnchor = live;
            currentRatioX = live.ratioX;
            strollTargetRatioX = null;
            setFacing(jump.kind === 'jump-side' && Math.abs(dx) > 6 ? dx < 0 : false);
            syncPoseClasses(jump.kind, 'crouch');
            applyAnchorHighlight(live, false);
        };

        const evaluateScrollTarget = (now: number) => {
            if (entryRunActive) return;
            const m = getMetrics();

            if (m.scrollRatio >= 0.98) {
                const footerEl = anchorEls.find((el) => el.dataset.wolfKind === 'footer');
                const footerAnchor = footerEl ? resolveAnchorElement(footerEl, m, 0.2) : null;
                if (!exitingRight && !exitedOffscreen) {
                    exitingRight = true;
                    if (footerAnchor && (!activeAnchor || activeAnchor.id !== footerAnchor.id)) {
                        beginJumpTo(footerAnchor, now, 0.2);
                    } else {
                        setFacing(false);
                        syncPoseClasses('run');
                    }
                }
                return;
            }

            if (exitingRight || exitedOffscreen) {
                exitingRight = false;
                exitedOffscreen = false;
                viewX = m.vw + 72;
            }

            const candidate = selectBestAnchor(anchorEls, m, activeAnchor?.id ?? null);
            if (!candidate) return;

            if (motionPaused) {
                activeAnchor = candidate;
                currentRatioX = candidate.ratioX;
                viewX = candidate.viewX;
                viewY = candidate.viewY;
                syncPoseClasses('sit-front', 'none');
                applyAnchorHighlight(candidate, false);
                renderActor();
                return;
            }

            if ((!activeAnchor || candidate.id !== activeAnchor.id) && (!jump || jump.toAnchorId !== candidate.id)) {
                beginJumpTo(candidate, now);
            }
        };

        const initTimer = window.setTimeout(() => {
            refreshElements();
            const m = getMetrics();
            const initial = selectBestAnchor(anchorEls, m, null);
            if (!initial) return;
            activeAnchor = initial;
            currentRatioX = initial.ratioX;

            if (motionPaused || m.scrollY >= 90) {
                viewX = initial.viewX;
                viewY = initial.viewY;
                setFacing(initial.restPose === 'sit-side' && viewX > m.vw * 0.48);
                syncPoseClasses(motionPaused ? 'sit-front' : initial.restPose, 'none');
                applyAnchorHighlight(initial, !motionPaused);
            } else {
                const bounds = computeSafeBounds(m.vw, m.vh, m.wolfWidth, initial.viewY + 24);
                entryLaunchX = Math.max(bounds.minX + 12, Math.min(initial.viewX - 88, m.vw * 0.28));
                viewX = -84;
                viewY = Math.min(bounds.maxSafeY, initial.viewY + 24);
                entryRunActive = true;
                setFacing(false);
                syncPoseClasses('run', 'none');
            }
            renderActor();
        }, 360);

        const tick = (now: number) => {
            const m = getMetrics();
            if (motionPaused) {
                const live = activeAnchor ? resolveAnchorElement(activeAnchor.el, m, currentRatioX) : null;
                if (live) {
                    viewX = live.viewX;
                    viewY = live.viewY;
                }
                renderActor();
                raf = window.requestAnimationFrame(tick);
                return;
            }

            if (entryRunActive && activeAnchor) {
                const live = resolveAnchorElement(activeAnchor.el, m, activeAnchor.ratioX) ?? activeAnchor;
                viewX += Math.max(3.4, (entryLaunchX - viewX) * 0.14);
                viewY = Math.min(m.vh - 36, live.viewY + 22);
                if (viewX >= entryLaunchX - 4) {
                    entryRunActive = false;
                    beginJumpTo(live, now);
                }
                renderActor();
            } else if (jump) {
                const live = activeAnchor ? resolveAnchorElement(activeAnchor.el, m, jump.toRatioX) : null;
                if (live) {
                    jump.fallbackDocX = live.viewX + window.scrollX;
                    jump.fallbackDocY = live.viewY + window.scrollY;
                }
                const step = stepJumpTrajectory(jump, now, jump.fallbackDocX, jump.fallbackDocY);
                viewX = step.docX - window.scrollX;
                viewY = step.docY - window.scrollY;
                syncPoseClasses(jump.kind, step.phase);
                renderActor(step.depthScale, step.pitchDeg);

                if (step.done) {
                    jump = null;
                    if (exitingRight) {
                        setFacing(false);
                        syncPoseClasses('run', 'none');
                    } else {
                        const settle = activeAnchor?.restPose ?? 'sit-front';
                        setFacing(settle === 'sit-side' && viewX > m.vw * 0.48);
                        syncPoseClasses(settle, 'none');
                        applyAnchorHighlight(activeAnchor, true);
                        nextStrollAt = now + 3800 + Math.random() * 1600;
                    }
                }
            } else if (exitingRight) {
                const rect = activeAnchor?.el.getBoundingClientRect();
                if (rect && rect.top <= m.vh + 40 && rect.top >= 80) viewY = Math.round(rect.top);
                if (!exitedOffscreen) {
                    setFacing(false);
                    syncPoseClasses('run', 'none');
                    viewX += m.vw < 640 ? 6.5 : 9.5;
                    if (viewX > m.vw + 130) {
                        exitedOffscreen = true;
                        syncPoseClasses('idle', 'none');
                        applyAnchorHighlight(null, false);
                    }
                }
                renderActor();
            } else if (activeAnchor) {
                const live = resolveAnchorElement(activeAnchor.el, m, currentRatioX);
                if (live) {
                    // Mesmo card, frase nova (ex.: etapa ativa em Sistemas): só troca o destaque, sem pular
                    if (live.phraseId !== activeAnchor.phraseId) applyAnchorHighlight(live, false);
                    activeAnchor = live;
                    viewY = live.viewY;
                    if (strollTargetRatioX !== null) {
                        const diff = strollTargetRatioX - currentRatioX;
                        if (Math.abs(diff) > 0.008) {
                            currentRatioX += Math.sign(diff) * Math.min(Math.abs(diff), 0.0045);
                            const moved = resolveAnchorElement(live.el, m, currentRatioX) ?? live;
                            viewX = moved.viewX;
                            setFacing(diff < 0);
                            syncPoseClasses('walk', 'none');
                            applyAnchorHighlight(moved, false);
                        } else {
                            currentRatioX = strollTargetRatioX;
                            strollTargetRatioX = null;
                            viewX = live.viewX;
                            setFacing(live.restPose === 'sit-side' && viewX > m.vw * 0.48);
                            syncPoseClasses(live.restPose, 'none');
                            nextStrollAt = now + 4400 + Math.random() * 2000;
                        }
                    } else {
                        viewX = live.viewX;
                        if (now >= nextStrollAt) {
                            strollTargetRatioX = pickCardStrollRatio(live, currentRatioX);
                            if (strollTargetRatioX === null) nextStrollAt = now + 4500;
                        }
                    }
                }
                renderActor();
            }
            raf = window.requestAnimationFrame(tick);
        };

        const onScrollOrResize = () => {
            strollTargetRatioX = null;
            nextStrollAt = performance.now() + 3200;
            evaluateScrollTarget(performance.now());
        };
        const onPointerMove = (e: PointerEvent) => {
            if (motionPaused) return;
            actor.style.setProperty('--eye-x', `${Math.max(-1.5, Math.min(1.5, (e.clientX - viewX) / 260)).toFixed(2)}px`);
            actor.style.setProperty('--eye-y', `${Math.max(-1.1, Math.min(1.1, (e.clientY - (viewY - 40)) / 260)).toFixed(2)}px`);
        };
        const onSectionNudge = () => {
            refreshElements();
            window.requestAnimationFrame(() => evaluateScrollTarget(performance.now()));
        };

        clickHopRef.current = () => {
            if (motionPaused || jump || entryRunActive || exitingRight || !activeAnchor) return;
            const nextRatio = pickCardStrollRatio(activeAnchor, currentRatioX) ?? currentRatioX;
            activeAnchor = { ...activeAnchor, restPose: activeAnchor.restPose === 'sit-front' ? 'sit-side' : 'sit-front' };
            beginJumpTo(activeAnchor, performance.now(), nextRatio);
        };

        const mo = new MutationObserver(refreshElements);
        mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'data-wolf-anchor'] });

        raf = window.requestAnimationFrame(tick);
        window.addEventListener('scroll', onScrollOrResize, { passive: true });
        window.addEventListener('resize', onScrollOrResize);
        window.addEventListener('pointermove', onPointerMove, { passive: true });
        window.addEventListener('concept:wolf-nudge', onSectionNudge);

        return () => {
            clickHopRef.current = null;
            window.clearTimeout(initTimer);
            mo.disconnect();
            window.removeEventListener('scroll', onScrollOrResize);
            window.removeEventListener('resize', onScrollOrResize);
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('concept:wolf-nudge', onSectionNudge);
            if (raf) window.cancelAnimationFrame(raf);
            applyAnchorHighlight(null, false);
        };
    }, [actorRef, flipRef, clickHopRef, motionPaused, onRigPoseChange]);
}
