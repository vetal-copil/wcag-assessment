import { describe, expect, it } from 'vitest';

import { filterSessions, sessions } from './fixtures';

describe('filterSessions', () => {
  it('returns sessions matching the live and finished filters', () => {
    expect(filterSessions(sessions, 'live').map(({ name }) => name)).toEqual(['Heat 1']);
    expect(filterSessions(sessions, 'finished').map(({ name }) => name)).toEqual(['Heat 2']);
  });

  it('returns every session for the all filter without mutating the source', () => {
    const filteredSessions = filterSessions(sessions, 'all');

    expect(filteredSessions).toEqual(sessions);
    expect(filteredSessions).not.toBe(sessions);
    expect(sessions.map(({ name }) => name)).toEqual(['Heat 1', 'Heat 2', 'Heat 3']);
  });
});
