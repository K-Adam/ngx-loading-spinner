import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { NgxLoadingSpinnerComponent } from './ngx-loading-spinner.component';
import { NgxLoadingSpinnerService } from './ngx-loading-spinner.service';

@Component({
  imports: [NgxLoadingSpinnerComponent],
  template: `
    <ngx-loading-spinner [threshold]="0" loadingText="Please wait" [zIndex]="42" />
    <ngx-loading-spinner class="custom"><p>Custom</p></ngx-loading-spinner>
  `,
})
class Host {}

describe('NgxLoadingSpinnerComponent', () => {
  let el: HTMLElement;
  let service: NgxLoadingSpinnerService;

  beforeEach(async () => {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    el = fixture.nativeElement;
    service = TestBed.inject(NgxLoadingSpinnerService);
    service.show();
    vi.advanceTimersByTime(0);
    fixture.detectChanges();
  });

  afterEach(() => vi.useRealTimers());

  it('forwards inputs and reflects visibility', () => {
    const spinner = el.querySelector<HTMLElement>('ngx-loading-spinner')!;
    expect(service.threshold).toBe(0);
    expect(spinner.classList).toContain('on');
    expect(spinner.getAttribute('aria-hidden')).toBe('false');
    expect(spinner.style.zIndex).toBe('42');
    expect(spinner.textContent).toContain('Please wait');
    expect(spinner.querySelector('.dots')).not.toBeNull();
    expect(spinner.querySelector('.sr-only')?.textContent?.trim()).toBe('Please wait');
  });

  it('replaces the default spinner with projected content', () => {
    const custom = el.querySelector('.custom')!;
    expect(custom.querySelector('p')?.textContent).toBe('Custom');
    expect(custom.querySelector('.dots')).toBeNull();
  });
});
