import test from 'node:test';
import assert from 'node:assert/strict';
import { getRigForPose } from '../src/lib/wolfTypes.ts';
import { computeSafeBounds } from '../src/lib/wolfAnchors.ts';
import {
    chooseJumpKind,
    computeArcHeight,
    computeJumpDurationMs,
    stepJumpTrajectory,
} from '../src/lib/wolfPhysics.ts';

test('getRigForPose maps frontal vs profile poses accurately', () => {
    assert.equal(getRigForPose('sit-front'), 'front');
    assert.equal(getRigForPose('jump-front'), 'front');
    assert.equal(getRigForPose('sit-side'), 'profile');
    assert.equal(getRigForPose('jump-side'), 'profile');
    assert.equal(getRigForPose('run'), 'profile');
    assert.equal(getRigForPose('walk'), 'profile');
    assert.equal(getRigForPose('idle'), 'profile');
});

test('chooseJumpKind selects jump-front when dropping vertically to a card below', () => {
    assert.equal(chooseJumpKind(600, 220, 645, 420), 'jump-front');
    assert.equal(chooseJumpKind(200, 220, 780, 420), 'jump-side');
    assert.equal(chooseJumpKind(600, 450, 610, 240), 'jump-side');
});

test('stepJumpTrajectory progresses cleanly through crouch -> air-up -> air-down -> land', () => {
    const durationMs = computeJumpDurationMs(320, 'jump-side');
    const arcHeight = computeArcHeight(280, 120, 'jump-side');
    const traj = {
        active: true,
        kind: 'jump-side' as const,
        startTime: 1000,
        durationMs,
        fromDocX: 200,
        fromDocY: 300,
        toAnchorId: 'card-b',
        toRatioX: 0.78,
        fallbackDocX: 480,
        fallbackDocY: 420,
        arcHeight,
        phase: 'crouch' as const,
        pitchDeg: 0,
        depthScale: 1,
    };

    const crouch = stepJumpTrajectory(traj, 1040, 480, 420);
    assert.equal(crouch.phase, 'crouch');
    assert.equal(crouch.docX, 200);
    assert.equal(crouch.docY, 300);

    const midUp = stepJumpTrajectory(traj, 1000 + durationMs * 0.35, 480, 420);
    assert.equal(midUp.phase, 'air-up');
    assert.ok(midUp.docY < 340, 'parabolic lift raises wolf above linear chord');

    const midDown = stepJumpTrajectory(traj, 1000 + durationMs * 0.7, 480, 420);
    assert.equal(midDown.phase, 'air-down');

    const landed = stepJumpTrajectory(traj, 1000 + durationMs, 495, 435);
    assert.equal(landed.phase, 'land');
    assert.equal(landed.done, true);
    assert.equal(landed.docX, 495);
    assert.equal(landed.docY, 435);
});

test('computeSafeBounds protects sticky header and bottom-right ChatWidget on desktop and mobile', () => {
    const desktopNearChat = computeSafeBounds(1440, 900, 112, 820);
    assert.ok(desktopNearChat.minSafeY >= 150);
    assert.ok(desktopNearChat.maxX <= 1440 - 215, 'reserves horizontal space for ChatWidget');

    const mobileTop = computeSafeBounds(390, 844, 62, 320);
    assert.equal(mobileTop.isMobile, true);
    assert.ok(mobileTop.minSafeY >= 115);
    assert.ok(mobileTop.maxX > mobileTop.minX + 100);
});

import { CURVES, evalBezier, evalJumpArc, smoothDamp } from '../src/lib/wolfPhysics.ts';

test('evalBezier curves satisfy endpoints and monotonic easing characteristics', () => {
    for (const curve of Object.values(CURVES)) {
        assert.equal(evalBezier(curve, 0), 0);
        assert.equal(evalBezier(curve, 1), 1);
        const q1 = evalBezier(curve, 0.25);
        const q2 = evalBezier(curve, 0.5);
        const q3 = evalBezier(curve, 0.75);
        assert.ok(q1 > 0 && q1 < q2 && q2 < q3 && q3 < 1);
    }
    // Freio longo avança mais rápido no começo e freia suavemente no final
    assert.ok(evalBezier(CURVES.freioLongo, 0.3) > evalBezier(CURVES.arranqueTardio, 0.3));
    assert.equal(evalJumpArc(0), 0);
    assert.equal(evalJumpArc(0.5), 1);
    assert.equal(evalJumpArc(1), 0);
    assert.ok(smoothDamp(0, 100, 10, 0.016) > 10 && smoothDamp(0, 100, 10, 0.016) < 25);
});
