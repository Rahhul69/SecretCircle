import crypto from 'node:crypto';

export interface AssignmentPair<T> {
  giver: T;
  receiver: T;
}

/**
 * Generates a uniform random single-cycle derangement using Fisher-Yates
 * backed by Node's cryptographically secure `crypto.randomInt`.
 *
 * Assigning p[i] -> p[(i + 1) % n] over a randomly shuffled array guarantees:
 * 1. Nobody is assigned to themselves (giver !== receiver) for n >= 2.
 * 2. The graph forms one single closed Hamiltonian cycle of length n,
 *    preventing any 2-person mutual pairs (A <-> B) for all n >= 3.
 */
export function createSingleCycleDerangement<T>(
  participants: readonly T[]
): AssignmentPair<T>[] {
  const n = participants.length;
  if (n < 3) {
    throw new Error('At least 3 participants are required for a Secret Santa cycle.');
  }

  const uniqueCount = new Set(participants).size;
  if (uniqueCount !== n) {
    throw new Error('Participants must be unique.');
  }

  const shuffled = [...participants];
  for (let i = n - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    const temp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = temp;
  }

  const pairs: AssignmentPair<T>[] = new Array(n);
  for (let i = 0; i < n; i++) {
    pairs[i] = {
      giver: shuffled[i],
      receiver: shuffled[(i + 1) % n],
    };
  }

  return pairs;
}

/**
 * Verifies that an assignment list is a valid single-cycle derangement.
 */
export function isValidSingleCycleDerangement<T>(
  pairs: readonly AssignmentPair<T>[],
  expectedCount: number
): boolean {
  if (pairs.length !== expectedCount || expectedCount < 3) return false;

  const map = new Map<T, T>();
  const receivers = new Set<T>();

  for (const { giver, receiver } of pairs) {
    if (giver === receiver) return false;
    if (map.has(giver) || receivers.has(receiver)) return false;
    map.set(giver, receiver);
    receivers.add(receiver);
  }

  if (map.size !== expectedCount || receivers.size !== expectedCount) {
    return false;
  }

  // Walk from the first giver and verify we visit all nodes in one single cycle
  const start = pairs[0].giver;
  let current = start;
  const visited = new Set<T>();

  for (let step = 0; step < expectedCount; step++) {
    if (visited.has(current)) return false;
    visited.add(current);
    const next = map.get(current);
    if (next === undefined) return false;
    current = next;
  }

  return current === start && visited.size === expectedCount;
}
