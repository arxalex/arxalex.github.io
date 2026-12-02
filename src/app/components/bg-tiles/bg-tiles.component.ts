import { isPlatformBrowser } from '@angular/common';
import {
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
  afterNextRender,
  inject
} from '@angular/core';

interface ActiveTile {
  col: number;
  row: number;
  color: string;
  maxAlpha: number;
  phase: number;
  speed: number;
}

const TILE_SIZE = 12;
const TILE_GAP = 6;
const PITCH = TILE_SIZE + TILE_GAP;
const RADIUS = 3;
const TILE_COLORS = ['#fef08a', '#ecc549', '#d4a017', '#a16207'];

@Component({
  selector: 'app-bg-tiles',
  standalone: true,
  template: `<canvas #canvas class="bg-tiles" aria-hidden="true"></canvas>`,
  styles: [`
    .bg-tiles {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 0;
      pointer-events: none;
    }
  `]
})
export class BgTilesComponent implements OnDestroy {
  @ViewChild('canvas', { static: true }) private canvasRef!: ElementRef<HTMLCanvasElement>;

  private readonly platformId = inject(PLATFORM_ID);
  private readonly ngZone = inject(NgZone);

  private ctx: CanvasRenderingContext2D | null = null;
  private bgCanvas: HTMLCanvasElement | null = null;
  private width = 0;
  private height = 0;
  private cols = 0;
  private rows = 0;
  private tiles: ActiveTile[] = [];
  private rafId = 0;
  private lastDraw = 0;
  private resizeTimer: ReturnType<typeof setTimeout> | null = null;
  private reducedMotion = false;

  private readonly onResize = () => {
    if (this.resizeTimer) clearTimeout(this.resizeTimer);
    this.resizeTimer = setTimeout(() => {
      this.setupCanvas();
      this.drawFrame();
    }, 150);
  };

  private readonly onVisibilityChange = () => {
    if (document.hidden) {
      this.stopLoop();
    } else {
      this.startLoop();
    }
  };

  constructor() {
    afterNextRender(() => {
      this.ngZone.runOutsideAngular(() => {
        const canvas = this.canvasRef.nativeElement;
        this.ctx = canvas.getContext('2d');
        if (!this.ctx) return;

        this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.setupCanvas();
        this.drawFrame();

        window.addEventListener('resize', this.onResize, { passive: true });
        document.addEventListener('visibilitychange', this.onVisibilityChange);
        this.startLoop();
      });
    });
  }

  ngOnDestroy(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.stopLoop();
    if (this.resizeTimer) clearTimeout(this.resizeTimer);
    window.removeEventListener('resize', this.onResize);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
  }

  private setupCanvas(): void {
    const canvas = this.canvasRef.nativeElement;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    canvas.width = this.width;
    canvas.height = this.height;

    this.cols = Math.ceil(this.width / PITCH);
    this.rows = Math.ceil(this.height / PITCH);

    // Pre-render the static base grid ONCE into an offscreen canvas
    const bg = document.createElement('canvas');
    bg.width = this.width;
    bg.height = this.height;
    const bgCtx = bg.getContext('2d');
    if (bgCtx) {
      bgCtx.fillStyle = 'rgba(42, 41, 15, 0.032)';
      bgCtx.beginPath();
      for (let r = 0; r < this.rows; r++) {
        const y = r * PITCH + 3;
        for (let c = 0; c < this.cols; c++) {
          const x = c * PITCH + 3;
          bgCtx.rect(x, y, TILE_SIZE, TILE_SIZE);
        }
      }
      bgCtx.fill();
    }
    this.bgCanvas = bg;

    const total = this.cols * this.rows;
    const activeCount = Math.min(Math.max(Math.floor(total * 0.035), 40), 100);
    this.tiles = Array.from({ length: activeCount }, () => this.spawnTile(true));
  }

  private spawnTile(randomPhase = false): ActiveTile {
    const level = Math.floor(Math.random() * TILE_COLORS.length);
    const speedScale = this.reducedMotion ? 0.35 : 1;
    return {
      col: Math.floor(Math.random() * this.cols),
      row: Math.floor(Math.random() * this.rows),
      color: TILE_COLORS[level],
      maxAlpha: 0.3 + level * 0.12,
      phase: randomPhase ? Math.random() * Math.PI : 0,
      speed: (0.035 + Math.random() * 0.04) * speedScale
    };
  }

  private startLoop(): void {
    if (this.rafId) return;
    const tick = (now: number) => {
      this.rafId = requestAnimationFrame(tick);
      if (now - this.lastDraw < 40) return; // ~25fps
      this.lastDraw = now;
      this.updateTiles();
      this.drawFrame();
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private stopLoop(): void {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  private updateTiles(): void {
    for (let i = 0; i < this.tiles.length; i++) {
      const tile = this.tiles[i];
      tile.phase += tile.speed;
      if (tile.phase >= Math.PI) {
        this.tiles[i] = this.spawnTile(false);
      }
    }
  }

  private drawFrame(): void {
    const ctx = this.ctx;
    if (!ctx) return;

    ctx.clearRect(0, 0, this.width, this.height);
    if (this.bgCanvas) {
      ctx.drawImage(this.bgCanvas, 0, 0);
    }

    for (const tile of this.tiles) {
      const alpha = Math.sin(tile.phase) * tile.maxAlpha;
      if (alpha <= 0.01) continue;

      const x = tile.col * PITCH + 3;
      const y = tile.row * PITCH + 3;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = tile.color;
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(x, y, TILE_SIZE, TILE_SIZE, RADIUS);
      } else {
        ctx.rect(x, y, TILE_SIZE, TILE_SIZE);
      }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
