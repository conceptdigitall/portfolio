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
