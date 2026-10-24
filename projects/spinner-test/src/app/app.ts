import { Component, inject, signal } from '@angular/core';
import { NgxLoadingSpinnerComponent, NgxLoadingSpinnerService } from '@k-adam/ngx-loading-spinner';

@Component({
  selector: 'app-root',
  imports: [NgxLoadingSpinnerComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly spinner = inject(NgxLoadingSpinnerService);

  protected readonly duration = signal(3000);
  protected readonly timeout = signal(10000);
  protected readonly threshold = signal(500);
  protected readonly zIndex = signal(100);
  protected readonly loadingText = signal('');
  protected readonly custom = signal(false);

  protected load(times = 1): void {
    for (let i = 1; i <= times; i++) {
      const release = this.spinner.show();
      setTimeout(release, this.duration() * i);
    }
  }
}
