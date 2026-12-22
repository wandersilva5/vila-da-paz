import { describe, expect, it } from 'vitest';
import { assignRoles, getRoleCard, VILLAGER_ROLES } from '../src/game/roles.js';

describe('roles', () => {
  it.each([6, 7, 8, 9, 10, 11, 12])(
    'assigns 1 assassino, 1 detetive, and %i - 2 unique villagers',
    (count) => {
      const players = Array.from({ length: count }, (_, i) => ({
        id: `p_${i}`,
        isBot: i >= 2,
      }));
      const assignment = assignRoles(players);
      expect(assignment.size).toBe(count);

      const roles = [...assignment.values()];
      expect(roles.filter((r) => r === 'assassino')).toHaveLength(1);
      expect(roles.filter((r) => r === 'detetive')).toHaveLength(1);

      const villagers = roles.filter(
        (r) => r !== 'assassino' && r !== 'detetive'
      );
      expect(villagers).toHaveLength(count - 2);
      expect(new Set(villagers).size).toBe(count - 2);
      for (const v of villagers) {
        expect(VILLAGER_ROLES).toContain(v);
      }
    }
  );

  it('rejects fewer than 6 or more than 12 players', () => {
    expect(() =>
      assignRoles([{ id: '1' }, { id: '2' }, { id: '3' }])
    ).toThrow();
    expect(() =>
      assignRoles(Array.from({ length: 13 }, (_, i) => ({ id: `${i}` })))
    ).toThrow();
  });

  it('builds role cards with proper artKeys', () => {
    expect(getRoleCard('detetive').artKey).toBe('role_detetive');
    expect(getRoleCard('assassino').artKey).toBe('role_assassino');
    expect(getRoleCard('padeiro').artKey).toBe('role_padeiro');
  });
});
