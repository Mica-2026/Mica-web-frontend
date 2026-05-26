import {
  Directive, ElementRef, Input, OnInit, OnDestroy, SimpleChanges, OnChanges,
} from '@angular/core';

@Directive({
  selector: '[countUp]',
  standalone: true,
})
export class CountUpDirective implements OnInit, OnDestroy, OnChanges {
  private _countUp = 0;
  @Input() set countUp(val: number) {
    this._countUp = val;
    if (this.started) {
      this.animate();
    }
  }
  get countUp(): number {
    return this._countUp;
  }

  @Input() countDuration = 2000;
  @Input() countSuffix = '';

  private observer!: IntersectionObserver;
  private started = false;

  constructor(private el: ElementRef) {}

  ngOnInit() {
    this.observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && !this.started) {
        this.started = true;
        this.animate();
        this.observer.disconnect();
      }
    }, { threshold: 0.5 });
    this.observer.observe(this.el.nativeElement);
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['countUp'] && this.started && !changes['countUp'].firstChange) {
      this.animate();
    }
  }

  private animate() {
    const start = 0;
    const end   = this.countUp;
    const duration = this.countDuration;
    const startTime = performance.now();
    const el = this.el.nativeElement;

    const step = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Easing: ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(start + (end - start) * eased);
      el.textContent = value.toLocaleString('fr-FR') + this.countSuffix;
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  }

  ngOnDestroy() { this.observer?.disconnect(); }
}