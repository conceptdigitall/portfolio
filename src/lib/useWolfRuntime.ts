import { useCallback, useEffect, useRef, type RefObject } from 'react';
import { createWolfActorPresenter, followThrownTargetScroll } from './wolfActorDom';
import {
    applyAnchorHighlight,
    computeSafeBounds,
    resolveAnchorElement,
    selectBestAnchor,
} from './wolfAnchors';
import { collectUniversalDropSurfaces, findDropTargetAnchor } from './wolfDrop';
import {
    buildJumpTrajectory,
    CURVES,
    evalBezier,
    pickCardStrollRatio,
    smoothDamp,
    stepJumpTrajectory,
} from './wolfPhysics';
import { createInitialDragState, useWolfDrag, type WolfDragState } from './useWolfDrag';
import type { WolfJumpTrajectory, WolfPose, WolfResolvedAnchor } from './wolfTypes';

interface UseWolfRuntimeParams {
    actorRef: RefObject<HTMLDivElement | null>;
    flipRef: RefObject<HTMLDivElement | null>;
    motionPaused: boolean;
    onRigPoseChange: (pose: WolfPose) => void;
}

export function useWolfRuntime({
    actorRef,
    flipRef,
    motionPaused,
    onRigPoseChange,
}: UseWolfRuntimeParams): void {
    const dragRef = useRef<WolfDragState>(createInitialDragState());
    const grabCbRef = useRef<(() => void) | null>(null);
    const dropCbRef = useRef<((vx: number, vy: number) => void) | null>(null);
    const clickCbRef = useRef<(() => void) | null>(null);

    const handleGrabStart = useCallback(() => grabCbRef.current?.(), []);
    const handleDrop = useCallback((vx: number, vy: number) => dropCbRef.current?.(vx, vy), []);
    const handleClickTap = useCallback(() => clickCbRef.current?.(), []);

    useWolfDrag({
        actorRef,
        disabled: motionPaused,
        dragRef,
        onGrabStart: handleGrabStart,
        onDrop: handleDrop,
        onClickTap: handleClickTap,
    });

    useEffect(() => {
        const actor = actorRef.current;
        const flip = flipRef.current;
        if (!actor || !flip) return;

        const dom = createWolfActorPresenter(actor, flip, onRigPoseChange);
        let anchorEls: HTMLElement[] = [];
        let dropEls: HTMLElement[] = [];
        const refreshElements = () => {
            anchorEls = Array.from(document.querySelectorAll<HTMLElement>('[data-wolf-anchor]'));
            dropEls = collectUniversalDropSurfaces();
        };
        refreshElements();

        let activeAnchor: WolfResolvedAnchor | null = null;
        let currentRatioX = 0.75;
        let stroll: { from: number; to: number; start: number; dur: number } | null = null;
        let manualLockScrollY: number | null = null;

        let viewX = -140;
        let viewY = 260;
        let entryRunActive = false;
        let entryLaunchX = 96;
        let exitingRight = false;
        let exitedOffscreen = false;
        let nextStrollAt = performance.now() + 3800;
        let lastFrameAt = performance.now();
        let raf = 0;
        let jump: WolfJumpTrajectory | null = null;

        const beginJumpTo = (target: WolfResolvedAnchor, now: number, customRatio?: number, skipCrouch = false) => {
            const live = resolveAnchorElement(target.el, dom.getMetrics(), customRatio ?? target.ratioX) ?? target;
            const dx = live.viewX - viewX;
            jump = buildJumpTrajectory(viewX, viewY, live, now, window.scrollX, window.scrollY, skipCrouch);
            activeAnchor = live;
            currentRatioX = live.ratioX;
            stroll = null;
            dom.setFacing(jump.kind === 'jump-side' && Math.abs(dx) > 6 ? dx < 0 : false);
            dom.syncPose(jump.kind, skipCrouch ? 'air-up' : 'crouch');
            applyAnchorHighlight(live, false);
        };

        const evaluateScrollTarget = (now: number) => {
            if (entryRunActive || dragRef.current.active) return;
            const m = dom.getMetrics();

            if (manualLockScrollY !== null && Math.abs(m.scrollY - manualLockScrollY) < 280) return;
            manualLockScrollY = null;

            if (m.scrollRatio >= 0.98) {
                const footerEl = anchorEls.find((el) => el.dataset.wolfKind === 'footer');
                const footerAnchor = footerEl ? resolveAnchorElement(footerEl, m, 0.2) : null;
                if (!exitingRight && !exitedOffscreen) {
                    exitingRight = true;
                    if (footerAnchor && (!activeAnchor || activeAnchor.id !== footerAnchor.id)) {
                        beginJumpTo(footerAnchor, now, 0.2);
                    } else {
                        dom.setFacing(false);
                        dom.syncPose('run');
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
                dom.syncPose('sit-front', 'none');
                applyAnchorHighlight(candidate, false);
                dom.render(viewX, viewY);
                return;
            }

            if ((!activeAnchor || candidate.id !== activeAnchor.id) && (!jump || jump.toAnchorId !== candidate.id)) {
                beginJumpTo(candidate, now);
            }
        };

        grabCbRef.current = () => {
            refreshElements();
            jump = stroll = null;
            entryRunActive = exitingRight = exitedOffscreen = false;
            dom.setFacing(false);
            dom.syncPose('sit-front', 'none');
        };

        dropCbRef.current = (vx: number, vy: number) => {
            refreshElements();
            const m = dom.getMetrics();
            const target = findDropTargetAnchor(dropEls, m, {
                originX: viewX,
                originY: viewY,
                vx,
                vy,
                currentAnchorId: activeAnchor?.id ?? null,
            });
            if (!target) return;
            manualLockScrollY = followThrownTargetScroll(target.viewY, m.vh, m.scrollY);
            beginJumpTo(target, performance.now(), target.ratioX, true);
        };

        clickCbRef.current = () => {
            if (motionPaused || jump || entryRunActive || exitingRight || !activeAnchor) return;
            const nextRatio = pickCardStrollRatio(activeAnchor, currentRatioX) ?? currentRatioX;
            activeAnchor = { ...activeAnchor, restPose: activeAnchor.restPose === 'sit-front' ? 'sit-side' : 'sit-front' };
            beginJumpTo(activeAnchor, performance.now(), nextRatio);
        };

        const initTimer = window.setTimeout(() => {
            refreshElements();
            const m = dom.getMetrics();
            const initial = selectBestAnchor(anchorEls, m, null);
            if (!initial) return;
            activeAnchor = initial;
            currentRatioX = initial.ratioX;

            if (motionPaused || m.scrollY >= 90) {
                viewX = initial.viewX;
                viewY = initial.viewY;
                dom.setFacing(initial.restPose === 'sit-side' && viewX > m.vw * 0.48);
                dom.syncPose(motionPaused ? 'sit-front' : initial.restPose, 'none');
                applyAnchorHighlight(initial, !motionPaused);
            } else {
                const bounds = computeSafeBounds(m.vw, m.vh, m.wolfWidth, initial.viewY + 24);
                entryLaunchX = Math.max(bounds.minX + 12, Math.min(initial.viewX - 88, m.vw * 0.28));
                viewX = -84;
                viewY = Math.min(bounds.maxSafeY, initial.viewY + 24);
                entryRunActive = true;
                dom.setFacing(false);
                dom.syncPose('run', 'none');
            }
            dom.render(viewX, viewY);
        }, 360);

        const tick = (now: number) => {
            const dt = Math.min(0.05, Math.max(0.004, (now - lastFrameAt) / 1000));
            lastFrameAt = now;
            const m = dom.getMetrics();

            if (motionPaused) {
                const live = activeAnchor ? resolveAnchorElement(activeAnchor.el, m, currentRatioX) : null;
                if (live) {
                    viewX = live.viewX;
                    viewY = live.viewY;
                }
                dom.render(viewX, viewY);
                raf = window.requestAnimationFrame(tick);
                return;
            }

            if (dragRef.current.active) {
                const d = dragRef.current;
                viewX = smoothDamp(viewX, d.targetX, 22, dt);
                viewY = smoothDamp(viewY, d.targetY, 22, dt);
                if (d.pointerY < 68) window.scrollBy(0, -9);
                else if (d.pointerY > m.vh - 68) window.scrollBy(0, 9);

                const preview = findDropTargetAnchor(dropEls, m, {
                    originX: viewX,
                    originY: viewY,
                    vx: d.vx * 0.3,
                    vy: d.vy * 0.3,
                    currentAnchorId: activeAnchor?.id ?? null,
                });
                if (preview) applyAnchorHighlight(preview, false);
                dom.render(viewX, viewY, 1.04, 1.04, Math.max(-18, Math.min(18, d.vx * 0.016)));
            } else if (entryRunActive && activeAnchor) {
                const live = resolveAnchorElement(activeAnchor.el, m, activeAnchor.ratioX) ?? activeAnchor;
                viewX = smoothDamp(viewX, entryLaunchX + 18, 7.5, dt);
                viewY = Math.min(m.vh - 36, live.viewY + 22);
                if (viewX >= entryLaunchX - 2) {
                    entryRunActive = false;
                    beginJumpTo(live, now);
                }
                dom.render(viewX, viewY);
            } else if (jump) {
                const live = activeAnchor ? resolveAnchorElement(activeAnchor.el, m, jump.toRatioX) : null;
                if (live) {
                    jump.fallbackDocX = live.viewX + window.scrollX;
                    jump.fallbackDocY = live.viewY + window.scrollY;
                }
                const step = stepJumpTrajectory(jump, now, jump.fallbackDocX, jump.fallbackDocY);
                viewX = step.docX - window.scrollX;
                viewY = step.docY - window.scrollY;
                dom.syncPose(jump.kind, step.phase);
                dom.render(viewX, viewY, step.depthScale * step.scaleX, step.depthScale * step.scaleY, step.pitchDeg);

                if (step.done) {
                    jump = null;
                    if (exitingRight) {
                        dom.setFacing(false);
                        dom.syncPose('run', 'none');
                    } else {
                        const settle = activeAnchor?.restPose ?? 'sit-front';
                        dom.setFacing(settle === 'sit-side' && viewX > m.vw * 0.48);
                        dom.syncPose(settle, 'none');
                        applyAnchorHighlight(activeAnchor, true);
                        nextStrollAt = now + 4000 + Math.random() * 1800;
                    }
                }
            } else if (exitingRight) {
                const rect = activeAnchor?.el.getBoundingClientRect();
                if (rect && rect.top <= m.vh + 40 && rect.top >= 80) viewY = Math.round(rect.top);
                if (!exitedOffscreen) {
                    dom.setFacing(false);
                    dom.syncPose('run', 'none');
                    viewX += (m.vw < 640 ? 390 : 560) * dt;
                    if (viewX > m.vw + 130) {
                        exitedOffscreen = true;
                        dom.syncPose('idle', 'none');
                        applyAnchorHighlight(null, false);
                    }
                }
                dom.render(viewX, viewY);
            } else if (activeAnchor) {
                const live = resolveAnchorElement(activeAnchor.el, m, currentRatioX);
                if (live) {
                    if (live.phraseId !== activeAnchor.phraseId) applyAnchorHighlight(live, false);
                    activeAnchor = live;
                    viewY = live.viewY;
                    if (stroll) {
                        const p = Math.min(1, (now - stroll.start) / stroll.dur);
                        currentRatioX = stroll.from + (stroll.to - stroll.from) * evalBezier(CURVES.picoSuave, p);
                        const moved = resolveAnchorElement(live.el, m, currentRatioX) ?? live;
                        viewX = moved.viewX;
                        if (p < 1) {
                            dom.setFacing(stroll.to < stroll.from);
                            dom.syncPose('walk', 'none');
                            applyAnchorHighlight(moved, false);
                        } else {
                            stroll = null;
                            dom.setFacing(live.restPose === 'sit-side' && viewX > m.vw * 0.48);
                            dom.syncPose(live.restPose, 'none');
                            nextStrollAt = now + 4400 + Math.random() * 2000;
                        }
                    } else {
                        viewX = live.viewX;
                        if (now >= nextStrollAt) {
                            const nextRatio = pickCardStrollRatio(live, currentRatioX);
                            if (nextRatio !== null) {
                                const distPx = Math.abs(nextRatio - currentRatioX) * live.el.getBoundingClientRect().width;
                                stroll = { from: currentRatioX, to: nextRatio, start: now, dur: Math.max(950, distPx * 6.5) };
                            } else {
                                nextStrollAt = now + 4500;
                            }
                        }
                    }
                }
                dom.render(viewX, viewY);
            }
            raf = window.requestAnimationFrame(tick);
        };

        const onScrollOrResize = () => {
            stroll = null;
            nextStrollAt = performance.now() + 3400;
            evaluateScrollTarget(performance.now());
        };
        const onPointerMove = (e: PointerEvent) => {
            if (!motionPaused && !dragRef.current.active) dom.updateGaze(e.clientX, e.clientY, viewX, viewY);
        };
        const onSectionNudge = () => {
            refreshElements();
            window.requestAnimationFrame(() => evaluateScrollTarget(performance.now()));
        };

        const mo = new MutationObserver(refreshElements);
        mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'data-wolf-anchor', 'data-wolf-drop'] });

        raf = window.requestAnimationFrame(tick);
        window.addEventListener('scroll', onScrollOrResize, { passive: true });
        window.addEventListener('resize', onScrollOrResize);
        window.addEventListener('pointermove', onPointerMove, { passive: true });
        window.addEventListener('concept:wolf-nudge', onSectionNudge);

        return () => {
            grabCbRef.current = dropCbRef.current = clickCbRef.current = null;
            window.clearTimeout(initTimer);
            mo.disconnect();
            window.removeEventListener('scroll', onScrollOrResize);
            window.removeEventListener('resize', onScrollOrResize);
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('concept:wolf-nudge', onSectionNudge);
            if (raf) window.cancelAnimationFrame(raf);
            applyAnchorHighlight(null, false);
        };
    }, [actorRef, flipRef, motionPaused, onRigPoseChange]);
}
