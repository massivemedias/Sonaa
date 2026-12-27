import { expect, it } from 'vitest';
import { systemeDe } from './studio.ts';

//ms comment : Checks which file is offered to the visitor
it('propose d’abord le paquet du visiteur, et les deux quand on ne sait pas', () => {
  expect(systemeDe('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605')).toBe('mac');
  expect(systemeDe('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143')).toBe('windows');
  expect(systemeDe('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605', 5)).toBeNull();
  expect(systemeDe('Mozilla/5.0 (iPhone; CPU iPhone OS 19_0) Mobile/15E148')).toBeNull();
  expect(systemeDe('Mozilla/5.0 (X11; Linux x86_64) Chrome/143')).toBeNull();
});
