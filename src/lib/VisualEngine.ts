import { AppConfig, AudioData } from '../types';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface GridNode {
  x: number;
  y: number;
  type: number;
  baseColor: string;
  offsetY: number;
  rot: number;
}

export class VisualEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width: number = 0;
  private height: number = 0;
  private config: AppConfig;
  
  private particles: Particle[] = [];
  private grid: GridNode[] = [];
  
  private cols = 15;
  private rows = 12;
  private spacing = 60;
  
  private lastTime = 0;
  private frameCount = 0;
  private fpsTimer = 0;
  private renderDisabledBlur = false;
  
  private colors = [
    '#ff0055', '#00ffcc', '#aa00ff', '#ffcc00', '#0066ff', '#ffffff'
  ];

  constructor(canvas: HTMLCanvasElement, config: AppConfig) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false }) as CanvasRenderingContext2D;
    this.config = config;
    this.resize();
    this.initGrid();
  }

  public updateConfig(config: AppConfig) {
    this.config = config;
    if (config.device === 'mobile' && this.cols > 8) {
      this.cols = 8;
      this.rows = 15;
      this.initGrid();
    } else if (config.device === 'desktop' && this.cols < 15) {
      this.cols = 15;
      this.rows = 12;
      this.initGrid();
    }
  }

  public resize() {
    this.width = this.canvas.parentElement?.clientWidth || window.innerWidth;
    this.height = this.canvas.parentElement?.clientHeight || window.innerHeight;
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    
    // Calculate new spacing based on size
    this.spacing = Math.min(this.width / (this.cols - 2), this.height / (this.rows - 2));
    this.initGrid();
  }

  private initGrid() {
    this.grid = [];
    const startX = (this.width - (this.cols - 1) * this.spacing) / 2;
    const startY = (this.height - (this.rows - 1) * this.spacing) / 2;
    
    for (let c = 0; c < this.cols; c++) {
      for (let r = 0; r < this.rows; r++) {
        if (Math.random() > 0.8) continue; // Sparse grid
        this.grid.push({
          x: startX + c * this.spacing,
          y: startY + r * this.spacing,
          type: Math.floor(Math.random() * 4),
          baseColor: this.colors[Math.floor(Math.random() * this.colors.length)],
          offsetY: 0,
          rot: 0
        });
      }
    }
  }

  private emitParticles(count: number, x: number, y: number, spread: number, color: string) {
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.config.performance.particleLimit) break;
      
      this.particles.push({
        x: x + (Math.random() - 0.5) * spread,
        y: y + (Math.random() - 0.5) * spread,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        life: 0,
        maxLife: Math.random() * 60 + 30,
        color: color,
        size: Math.random() * 4 + 1
      });
    }
  }

  public render(audioData: AudioData, targetFps: number) {
    const now = performance.now();
    const dt = now - this.lastTime;
    
    // FPS throttler
    const fpsInterval = 1000 / targetFps;
    if (dt < fpsInterval) return false;
    
    this.lastTime = now - (dt % fpsInterval);

    // FPS Calculation for UI
    this.frameCount++;
    if (now - this.fpsTimer > 1000) {
      this.config.performance.currentFps = this.frameCount;
      this.frameCount = 0;
      this.fpsTimer = now;
      
      // Auto degradation
      if (this.config.performance.autoDegrade) {
        if (this.config.performance.currentFps < targetFps - 5) {
          this.renderDisabledBlur = true;
        } else {
          this.renderDisabledBlur = false;
        }
      } else {
        this.renderDisabledBlur = false;
      }
    }

    const { ctx, width, height, config } = this;
    const { bass, mid, high, beatPulse, amplitude, beat } = audioData;

    // --- 1. Background Layer (Bass controlled) ---
    // Clear with trail effect
    const fadeAlpha = 0.15 + (1 - bass) * 0.1; // Less bass = clear faster
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = `rgba(10, 10, 15, ${fadeAlpha})`;
    ctx.fillRect(0, 0, width, height);

    // Background gradient pulse driven by bass and beat
    const bgScale = 1 + bass * config.visual.bass.backgroundMotion;
    const gradientRadius = (Math.max(width, height) / 2) * bgScale;
    const grd = ctx.createRadialGradient(width/2, height/2, 0, width/2, height/2, gradientRadius);
    
    const baseLightness = 5 + bass * 15 + (beatPulse * 20); // Flash on beat
    grd.addColorStop(0, `hsla(${bass * 360}, 80%, ${baseLightness}%, 0.3)`);
    grd.addColorStop(1, 'rgba(5, 5, 10, 0)');
    
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, width, height);

    // --- 2. Main Layer: Grid Objects (Mid controlled) ---
    ctx.globalCompositeOperation = 'lighter';
    ctx.save();
    
    // Global Camera Zoom based on Bass
    const zoom = 1 + bass * config.visual.bass.zoomIntensity * 0.5 + beatPulse * 0.1;
    ctx.translate(width/2, height/2);
    ctx.scale(zoom, zoom);
    ctx.translate(-width/2, -height/2);

    const midMove = mid * config.visual.mid.movement * 50;
    const useShadows = !this.renderDisabledBlur;

    this.grid.forEach(node => {
      // Rotation
      node.rot += (mid * config.visual.mid.rotationSpeed * 0.1) + ((bass > 0.5) ? 0.05 : 0);
      
      // Position jitter
      const shiftX = Math.sin(now * 0.001 + node.x) * config.visual.mid.layoutShift * 30 + midMove * (Math.random()-0.5);
      const shiftY = Math.cos(now * 0.001 + node.y) * config.visual.mid.layoutShift * 30 + (amplitude * 20) * Math.sin(node.y);
      
      const drawX = node.x + shiftX;
      const drawY = node.y + shiftY;

      ctx.save();
      ctx.translate(drawX, drawY);
      ctx.rotate(node.rot);
      
      // Flicker based on high
      const flicker = (Math.random() < high * config.visual.high.flickerRate) ? 0.2 : 1;
      const glowScale = 1 + amplitude * 1.5 + beatPulse;
      
      if (useShadows) {
        ctx.shadowBlur = 10 * glowScale;
        ctx.shadowColor = node.baseColor;
      }
      
      ctx.strokeStyle = node.baseColor;
      ctx.lineWidth = 2 + mid * 4;
      ctx.fillStyle = node.baseColor;
      ctx.globalAlpha = flicker * 0.8 + beatPulse * 0.2;

      // Draw different shapes
      const size = this.spacing * 0.4 * (1 + bass * 0.5);
      
      if (node.type === 0) { // Square hollow
         ctx.strokeRect(-size/2, -size/2, size, size);
      } else if (node.type === 1) { // Circle hollow
         ctx.beginPath();
         ctx.arc(0, 0, size/2, 0, Math.PI*2);
         ctx.stroke();
      } else if (node.type === 2) { // Square solid
         ctx.fillRect(-size/4, -size/4, size/2, size/2);
      } else if (node.type === 3) { // Nested square
         ctx.strokeRect(-size/2, -size/2, size, size);
         ctx.strokeRect(-size/4, -size/4, size/2, size/2);
      }
      
      ctx.restore();

      // Emit particles from active nodes based on high freqs & beat
      if (Math.random() < high * 0.1 * config.visual.high.particleDensity) {
        this.emitParticles(2, drawX, drawY, size/2, node.baseColor);
      }
      if (beat && config.visual.beat.enabled && Math.random() < 0.3) {
         this.emitParticles(5, drawX, drawY, size, '#ffffff');
      }
    });
    ctx.restore();

    // --- 3. Detail Layer: Particles (High controlled) ---
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * (1 + high * 2);
      p.y += p.vy * (1 + high * 2);
      p.life++;
      
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      
      const alpha = 1 - (p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = alpha;
      if (useShadows) {
        ctx.shadowBlur = 5;
        ctx.shadowColor = p.color;
      }
      
      ctx.beginPath();
      // Add slight noise to particle path based on high freq
      const px = p.x + (Math.random() - 0.5) * high * config.visual.high.noiseIntensity * 20;
      const py = p.y + (Math.random() - 0.5) * high * config.visual.high.noiseIntensity * 20;
      ctx.arc(px, py, p.size * (1 + amplitude), 0, Math.PI * 2);
      ctx.fill();
    }
    
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;

    // --- 4. Event Layer (Beat Flash) ---
    if (config.visual.beat.enabled && beatPulse > 0.05) {
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = `rgba(255, 255, 255, ${beatPulse * 0.15})`;
      ctx.fillRect(0, 0, width, height);

      // Flash glitch lines
      ctx.fillRect(0, Math.random() * height, width, 2 + Math.random() * 8);
    }
    
    return true; // Frame rendered
  }
}
