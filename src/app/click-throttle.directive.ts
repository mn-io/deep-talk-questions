import {Directive, ElementRef, Output} from '@angular/core';
import {debounceTime, fromEvent, throttleTime} from 'rxjs';

// credits: https://ankit-kaushik.medium.com/handle-repeated-user-clicks-in-your-angular-application-f60d2317e618

@Directive({
  selector: '[click.throttle], [click.debounce]',
  standalone: true
})
export class ClickThrottleDirective {

  private static readonly IDLE_TIME_IN_MS = 500;

  @Output('click.throttle') throttledClicks$;

  @Output('click.debounce') debouncedClicks$;

  constructor(el: ElementRef) {
    this.throttledClicks$ = fromEvent(el.nativeElement, 'click')
      .pipe(throttleTime(ClickThrottleDirective.IDLE_TIME_IN_MS));
    this.debouncedClicks$ = fromEvent(el.nativeElement, 'click')
      .pipe(debounceTime(ClickThrottleDirective.IDLE_TIME_IN_MS));

  }
}
