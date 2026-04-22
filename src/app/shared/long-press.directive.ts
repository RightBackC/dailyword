// src/app/shared/long-press.directive.ts
import { Directive, EventEmitter, HostListener, Input, OnDestroy, Output } from '@angular/core';

@Directive({
  selector: '[appLongPress]'
})
export class LongPressDirective implements OnDestroy {
  @Input() duration = 600; // ms
  @Output() longPress = new EventEmitter<void>();

  private timer: any = null;
  private moved = false;

  // 不传 ['$event']，方法也不接参数 —— 简洁且避免类型检查问题
  @HostListener('touchstart')
  @HostListener('mousedown')
  onStart() {
    this.clearTimer();
    this.moved = false;
    this.timer = setTimeout(() => {
      if (!this.moved) this.longPress.emit();
    }, this.duration);
  }

  @HostListener('touchmove')
  @HostListener('mousemove')
  onMove() {
    // 用户滑动/移动就取消长按
    this.moved = true;
    this.clearTimer();
  }

  @HostListener('touchend')
  @HostListener('mouseup')
  @HostListener('mouseleave')
  @HostListener('touchcancel')
  onEnd() {
    this.clearTimer();
  }

  private clearTimer() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  ngOnDestroy(): void {
    this.clearTimer();
  }
}
