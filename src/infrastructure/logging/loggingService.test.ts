import { describe, it, expect, vi, afterEach } from 'vitest';
import { loggingService } from './loggingService';

// In Vitest, import.meta.env.MODE is 'test', so isDev is false.
// Dev-only methods (log, info, debug) are silenced in the test environment.
// This suite verifies the always-on methods (warn, error) and the silent behaviour of dev-only ones.

afterEach(() => {
  vi.restoreAllMocks();
});

describe('loggingService', () => {
  describe('always-on methods', () => {
    it('calls console.warn for warn()', () => {
      const spy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      loggingService.warn('warn message', { detail: 'x' });
      expect(spy).toHaveBeenCalledWith('[WARN] warn message', { detail: 'x' });
    });

    it('calls console.error for error() with error object', () => {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
      const err = new Error('fail');
      loggingService.error('error message', err);
      expect(spy).toHaveBeenCalledWith('[ERROR] error message', err);
    });

    it('calls console.error for error() without error object', () => {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
      loggingService.error('error message');
      expect(spy).toHaveBeenCalledWith('[ERROR] error message', '');
    });
  });

  describe('dev-only methods are silenced in test environment', () => {
    it('does not call console.log in non-development mode', () => {
      const spy = vi.spyOn(console, 'log').mockImplementation(() => undefined);
      loggingService.log('test message', { extra: true });
      expect(spy).not.toHaveBeenCalled();
    });

    it('does not call console.info in non-development mode', () => {
      const spy = vi.spyOn(console, 'info').mockImplementation(() => undefined);
      loggingService.info('info message');
      expect(spy).not.toHaveBeenCalled();
    });

    it('does not call console.debug in non-development mode', () => {
      const spy = vi.spyOn(console, 'debug').mockImplementation(() => undefined);
      loggingService.debug('debug message');
      expect(spy).not.toHaveBeenCalled();
    });
  });
});
