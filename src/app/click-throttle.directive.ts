import { Directive, ElementRef, inject } from '@angular/core';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import { fromEvent, throttleTime } from 'rxjs';

const IDLE_TIME_IN_MS = 500;

// credits: https://ankit-kaushik.medium.com/handle-repeated-user-clicks-in-your-angular-application-f60d2317e618
@Directive({ selector: '[appThrottleClick]' })
export class ClickThrottleDirective {
  readonly appThrottleClick = outputFromObservable(
    fromEvent<MouseEvent>(inject(ElementRef).nativeElement, 'click').pipe(
      throttleTime(IDLE_TIME_IN_MS),
    ),
  );
}
