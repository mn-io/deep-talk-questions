import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ClickThrottleDirective } from './click-throttle.directive';

@Component({
  imports: [ClickThrottleDirective],
  template: '<button type="button" (appThrottleClick)="clicks = clicks + 1">x</button>',
})
class HostComponent {
  clicks = 0;
}

describe('ClickThrottleDirective', () => {
  afterEach(() => vi.useRealTimers());

  it('ignores repeated clicks within 500 ms', () => {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');

    button.click();
    button.click();
    expect(fixture.componentInstance.clicks).toBe(1);

    vi.advanceTimersByTime(501);
    button.click();
    expect(fixture.componentInstance.clicks).toBe(2);
  });
});
