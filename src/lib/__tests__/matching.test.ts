import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createSingleCycleDerangement,
  isValidSingleCycleDerangement,
} from '../matching.ts';

function assertSingleClosedCycle<T>(
  pairs: ReadonlyArray<{ giver: T; receiver: T }>,
  participants: readonly T[]
) {
  const n = participants.length;
  assert.equal(pairs.length, n, `Expected ${n} assignment pairs`);

  const giverSet = new Set<T>();
  const receiverSet = new Set<T>();
  const nextMap = new Map<T, T>();

  for (const { giver, receiver } of pairs) {
    assert.notEqual(giver, receiver, 'Participant must never be assigned to themselves');
    assert.equal(giverSet.has(giver), false, 'Each participant must give once');
    assert.equal(receiverSet.has(receiver), false, 'Each participant must receive once');
    giverSet.add(giver);
    receiverSet.add(receiver);
    nextMap.set(giver, receiver);
  }

  for (const p of participants) {
    assert.equal(giverSet.has(p), true, 'Missing participant in givers');
    assert.equal(receiverSet.has(p), true, 'Missing participant in receivers');
  }

  // Verify no 2-person mutual loops (A <-> B) and full single Hamiltonian cycle
  const visited = new Set<T>();
  let current = participants[0];
  for (let step = 0; step < n; step++) {
    assert.equal(visited.has(current), false, 'Sub-cycle detected before visiting all nodes');
    visited.add(current);
    const next = nextMap.get(current);
    assert.ok(next !== undefined, 'Broken cycle link');
    // Explicitly check no 2-cycle: next's receiver cannot be current
    assert.notEqual(
      nextMap.get(next),
      current,
      'Mutual pair (2-person loop) detected'
    );
    current = next;
  }

  assert.equal(current, participants[0], 'Cycle must close back on start');
  assert.equal(visited.size, n, 'Cycle must visit every participant exactly once');
  assert.equal(isValidSingleCycleDerangement(pairs, n), true);
}

test('single-cycle derangement works cleanly for n = 4 across 500 runs', () => {
  const ids = ['uuid-1', 'uuid-2', 'uuid-3', 'uuid-4'];
  for (let run = 0; run < 500; run++) {
    const pairs = createSingleCycleDerangement(ids);
    assertSingleClosedCycle(pairs, ids);
  }
});

test('single-cycle derangement works cleanly for n = 10 across 200 runs', () => {
  const ids = Array.from({ length: 10 }, (_, idx) => `participant-${idx + 1}`);
  for (let run = 0; run < 200; run++) {
    const pairs = createSingleCycleDerangement(ids);
    assertSingleClosedCycle(pairs, ids);
  }
});

test('single-cycle derangement works cleanly for n = 50 across 100 runs', () => {
  const ids = Array.from({ length: 50 }, (_, idx) => `participant-${idx + 1}`);
  for (let run = 0; run < 100; run++) {
    const pairs = createSingleCycleDerangement(ids);
    assertSingleClosedCycle(pairs, ids);
  }
});

test('rejects groups smaller than 3 or duplicate participants', () => {
  assert.throws(() => createSingleCycleDerangement(['a', 'b']));
  assert.throws(() => createSingleCycleDerangement(['a', 'b', 'a']));
});
