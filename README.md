# ngx-loading-spinner

Lightweight full-screen loading spinner for Angular, controlled with two methods: `show()` and `hide()`. Standalone, signal based, zoneless friendly, no dependencies besides `@angular/core`.

A demo app lives in [`projects/spinner-test`](projects/spinner-test) (`npm start`).

## Install

```
npm install @k-adam/ngx-loading-spinner
```

| Angular | Package version                                   |
| ------- | ------------------------------------------------- |
| 22+     | 2.x                                               |
| 8 – 10  | 1.x (`npm install @k-adam/ngx-loading-spinner@1`) |

## Setup

Place the component once, in your root component:

```ts
import { NgxLoadingSpinnerComponent } from '@k-adam/ngx-loading-spinner';

@Component({
  selector: 'app-root',
  imports: [NgxLoadingSpinnerComponent],
  template: `
    <router-outlet />
    <ngx-loading-spinner />
  `,
})
export class App {}
```

## Use

Inject `NgxLoadingSpinnerService` wherever you load something:

```ts
import { NgxLoadingSpinnerService } from '@k-adam/ngx-loading-spinner';

export class UsersPage {
  private readonly spinner = inject(NgxLoadingSpinnerService);

  async load() {
    const release = this.spinner.show();
    try {
      // ...
    } finally {
      release();
    }
  }
}
```

- **Threshold:** the spinner only appears if loading takes longer than `threshold`, so fast loads don't flicker.
- **Reference counting:** concurrent callers are counted. The spinner stays until every `show()` has a matching `hide()`. Extra `hide()` calls are ignored.
- **Timeout:** a visible spinner is force-hidden after `timeout` (this also resets the count), so a forgotten `hide()` can't lock the UI. Every `show()` while visible restarts the timeout.
- `show()` returns a release function. Prefer it over `hide()`: it can be called twice safely, and after a timeout it is ignored instead of releasing someone else's `show()`.
- `threshold`/`timeout` must be finite and non-negative; other values are ignored.
- One `<ngx-loading-spinner>` per app: the service is a singleton, so several instances share (and overwrite) its settings.
- `spinner.visible()` is a read-only signal if you need the state yourself.

### Inputs

All inputs are optional.

| Name        | Type   | Default  | Description                                             |
| ----------- | ------ | -------- | ------------------------------------------------------- |
| threshold   | number | 500 ms   | Delay before the spinner appears                        |
| timeout     | number | 10000 ms | Visible spinner is hidden automatically after this time |
| zIndex      | number | 100      | `z-index` of the overlay                                |
| loadingText | string |          | Text displayed under the spinner                        |

`threshold` and `timeout` can also be set directly on the service.

```html
<ngx-loading-spinner [threshold]="250" [timeout]="20000" loadingText="Loading..." />
```

### Custom content

Any projected content replaces the default spinner animation:

```html
<ngx-loading-spinner>
  <img src="logo.svg" alt="" class="pulse" />
</ngx-loading-spinner>
```

## Migrating from 1.x

- Remove `NgxLoadingSpinnerModule.forRoot()`; add `NgxLoadingSpinnerComponent` to your root component's `imports` instead.
- `[template]="'<b>html</b>'"` is gone; project the content instead (see above).
- `visibleSubject` is replaced by the `visible` signal (use `toObservable(spinner.visible)` if you need an observable).
- `hide()` now only hides once every `show()` has been matched. If you relied on a single `hide()` closing everything, call it once per `show()`.

## Development

```
npm start      # demo app
npm test       # unit tests (Vitest)
npm run lint   # ESLint and Prettier
npm run build  # library package in dist/ngx-loading-spinner
```

Publish: `cd dist/ngx-loading-spinner && npm publish --access public`.
