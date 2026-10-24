import { ChangeDetectionStrategy, Component, effect, inject, input } from '@angular/core';

import { NgxLoadingSpinnerService } from './ngx-loading-spinner.service';

@Component({
  selector: 'ngx-loading-spinner',
  templateUrl: './ngx-loading-spinner.component.html',
  styleUrl: './ngx-loading-spinner.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'status',
    'aria-live': 'polite',
    '[class.on]': 'visible()',
    '[attr.aria-hidden]': '!visible()',
    '[inert]': '!visible()',
    '[style.z-index]': 'zIndex()',
  },
})
export class NgxLoadingSpinnerComponent {
  readonly #service = inject(NgxLoadingSpinnerService);

  readonly threshold = input<number>();
  readonly timeout = input<number>();
  readonly zIndex = input(100);
  readonly loadingText = input<string>();

  protected readonly visible = this.#service.visible;

  constructor() {
    effect(() => {
      const threshold = this.threshold();
      if (threshold !== undefined) this.#service.threshold = threshold;
    });
    effect(() => {
      const timeout = this.timeout();
      if (timeout !== undefined) this.#service.timeout = timeout;
    });
  }
}
