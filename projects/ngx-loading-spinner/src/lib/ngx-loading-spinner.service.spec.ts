import { effect, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { NgxLoadingSpinnerService } from './ngx-loading-spinner.service';

describe('NgxLoadingSpinnerService', () => {
  let service: NgxLoadingSpinnerService;

  beforeEach(() => {
    vi.useFakeTimers();
    service = TestBed.inject(NgxLoadingSpinnerService);
  });

  afterEach(() => vi.useRealTimers());

  it('stays hidden when hidden before the threshold', () => {
    service.show();
    vi.advanceTimersByTime(499);
    service.hide();
    vi.advanceTimersByTime(1000);
    expect(service.visible()).toBe(false);
  });

  it('shows after the threshold and auto-hides after the timeout', () => {
    service.show();
    vi.advanceTimersByTime(500);
    expect(service.visible()).toBe(true);
    vi.advanceTimersByTime(9999);
    expect(service.visible()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(service.visible()).toBe(false);
  });

  it('stays visible until every show() is matched by hide()', () => {
    service.show();
    service.show();
    vi.advanceTimersByTime(500);
    service.hide();
    expect(service.visible()).toBe(true);
    service.hide();
    expect(service.visible()).toBe(false);
  });

  it('ignores unmatched hide() calls', () => {
    service.hide();
    service.show();
    vi.advanceTimersByTime(500);
    expect(service.visible()).toBe(true);
  });

  it('resets the count after the timeout', () => {
    service.show();
    service.show();
    vi.advanceTimersByTime(500 + 10000);
    service.show();
    vi.advanceTimersByTime(500);
    service.hide();
    expect(service.visible()).toBe(false);
  });

  it('restarts the timeout on show() while visible', () => {
    service.show();
    vi.advanceTimersByTime(500 + 9000);
    service.show();
    vi.advanceTimersByTime(9000);
    expect(service.visible()).toBe(true);
  });

  it('restarts a pending show when the threshold changes', () => {
    service.show();
    vi.advanceTimersByTime(400);
    service.threshold = 1000;
    vi.advanceTimersByTime(999);
    expect(service.visible()).toBe(false);
    vi.advanceTimersByTime(1);
    expect(service.visible()).toBe(true);
  });

  it('ignores a release from before a timeout', () => {
    const stale = service.show();
    vi.advanceTimersByTime(500 + 10000);
    service.show();
    vi.advanceTimersByTime(500);
    stale();
    expect(service.visible()).toBe(true);
  });

  it('release is idempotent', () => {
    const release = service.show();
    service.show();
    vi.advanceTimersByTime(500);
    release();
    release();
    expect(service.visible()).toBe(true);
  });

  it('applies a new timeout to a visible spinner', () => {
    service.show();
    vi.advanceTimersByTime(500);
    service.timeout = 60000;
    vi.advanceTimersByTime(59999);
    expect(service.visible()).toBe(true);
  });

  it('does not make a calling effect depend on visibility', () => {
    const loading = signal(true);
    TestBed.runInInjectionContext(() =>
      effect(() => (loading() ? service.show() : service.hide())),
    );
    TestBed.tick();
    vi.advanceTimersByTime(500);
    expect(service.visible()).toBe(true);
    TestBed.tick();
    loading.set(false);
    TestBed.tick();
    expect(service.visible()).toBe(false);
  });

  it('ignores invalid delays', () => {
    service.threshold = NaN;
    service.timeout = -1;
    expect(service.threshold).toBe(500);
    expect(service.timeout).toBe(10000);
  });
});
