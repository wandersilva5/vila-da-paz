import { describe, expect, it } from 'vitest';
import { isMessageAllowed } from '../src/moderation.js';

describe('message moderation', () => {
  it('allows normal game messages and empty lines', () => {
    expect(isMessageAllowed(undefined)).toBe(true);
    expect(isMessageAllowed('')).toBe(true);
    expect(isMessageAllowed('Foi ele, eu vi!')).toBe(true);
    expect(isMessageAllowed('Desconfio do padeiro, ele estava perto do beco.')).toBe(true);
    expect(isMessageAllowed('A vila precisa votar com calma.')).toBe(true);
  });

  it('blocks profanity, slurs and direct threats', () => {
    expect(isMessageAllowed('isso e uma merda')).toBe(false);
    expect(isMessageAllowed('VAI SE FUDER')).toBe(false);
    expect(isMessageAllowed('filho da puta')).toBe(false);
    expect(isMessageAllowed('seu viado')).toBe(false);
    expect(isMessageAllowed('vou te matar')).toBe(false);
    expect(isMessageAllowed('mensagem com açúcar e café')).toBe(true);
  });
});
