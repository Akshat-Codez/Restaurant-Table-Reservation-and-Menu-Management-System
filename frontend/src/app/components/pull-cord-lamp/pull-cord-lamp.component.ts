import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
  ViewEncapsulation
} from '@angular/core';

import { PullCord } from './pull-cord-engine';

@Component({
  selector: 'app-pull-cord-lamp',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  template: `<div #host class="pc-host" [style.width.px]="width" [style.height.px]="height"></div>`,
  styles: [`
    .pc-host {
      display: block;
      position: relative;
      max-width: 100%;
    }
    .pc {
      position: relative;
      width: 100%;
      height: 100%;
      min-height: 84px;
      touch-action: pan-y;
      cursor: pointer;
      outline: none;
      -webkit-tap-highlight-color: transparent;
      user-select: none;
    }
    .pc canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      pointer-events: none;
      max-width: none;
      max-height: none;
    }
    .pc-light, .pc-glow { mix-blend-mode: screen; }
    .pc-grip {
      position: absolute;
      left: 0;
      top: 0;
      width: 44px;
      height: 44px;
      margin: -22px 0 0 -22px;
      border-radius: 50%;
      touch-action: none;
      cursor: grab;
    }
    .pc.pc-held, .pc.pc-held .pc-grip { cursor: grabbing; }
    .pc-grip::after {
      content: '';
      position: absolute;
      left: 50%;
      top: 50%;
      width: var(--pc-ring, 36px);
      height: var(--pc-ring, 36px);
      transform: translate(-50%, -50%);
      border-radius: 50%;
    }
    .pc:focus-visible .pc-grip::after {
      outline: 2px solid var(--primary, #F2751F);
      outline-offset: 1px;
    }
  `]
})
export class PullCordLampComponent implements OnInit, OnChanges, OnDestroy {
  @ViewChild('host', { static: true }) hostRef!: ElementRef<HTMLDivElement>;

  @Input() on = false;
  @Input() shade: 'dome' | 'tube' | 'bare' = 'dome';
  @Input() bulb: 'clear' | 'frosted' = 'clear';
  @Input() finish: 'theme' | 'auto' | 'aluminium' | 'graphite' = 'auto';
  @Input() cord = 0.85;
  @Input() warmth = 2700;
  @Input() label = 'Toggle light or dark theme';
  @Input() sound = true;
  @Input() width = 56;
  @Input() height = 108;

  @Output() toggled = new EventEmitter<boolean>();

  private lamp: PullCord | null = null;
  private onChangeListener = (e: Event) => {
    const detail = (e as CustomEvent<{ on: boolean }>).detail;
    this.toggled.emit(detail.on);
  };

  ngOnInit(): void {
    this.lamp = new PullCord(this.hostRef.nativeElement, {
      on: this.on,
      shade: this.shade,
      bulb: this.bulb,
      finish: this.finish,
      cord: this.cord,
      warmth: this.warmth,
      label: this.label,
      sound: this.sound,
    });
    this.lamp.root.addEventListener('change', this.onChangeListener);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.lamp) return;
    this.lamp.update({
      shade: this.shade,
      bulb: this.bulb,
      finish: this.finish,
      cord: this.cord,
      warmth: this.warmth,
      label: this.label,
      sound: this.sound,
    });
    if (changes['on'] && this.lamp.checked !== this.on) {
      this.lamp.set(this.on);
    }
  }

  ngOnDestroy(): void {
    if (this.lamp) {
      this.lamp.root.removeEventListener('change', this.onChangeListener);
      this.lamp.destroy();
      this.lamp = null;
    }
  }
}
