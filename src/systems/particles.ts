export class ParticleSystem {
    private readonly MAX = 2000;
    private count = 0;
    private x: Float32Array;
    private y: Float32Array;
    private vx: Float32Array;
    private vy: Float32Array;
    private life: Float32Array;
    private decay: Float32Array;
    private charIdx: Uint8Array;
    private readonly chars = ['.', ',', '*', "'", '`'];

    constructor() {
        this.x = new Float32Array(this.MAX);
        this.y = new Float32Array(this.MAX);
        this.vx = new Float32Array(this.MAX);
        this.vy = new Float32Array(this.MAX);
        this.life = new Float32Array(this.MAX);
        this.decay = new Float32Array(this.MAX);
        this.charIdx = new Uint8Array(this.MAX);
    }

    spawn(px: number, py: number, count: number): void {
        for (let i = 0; i < count; i++) {
            if (this.count >= this.MAX) return;
            const idx = this.count++;
            this.x[idx] = px;
            this.y[idx] = py;
            this.vx[idx] = (Math.random() - 0.5) * 10;
            this.vy[idx] = (Math.random() - 0.5) * 10;
            this.life[idx] = 1.0;
            this.decay[idx] = 0.02 + Math.random() * 0.05;
            this.charIdx[idx] = Math.floor(Math.random() * this.chars.length);
        }
    }

    update(): void {
        for (let i = this.count - 1; i >= 0; i--) {
            this.x[i] += this.vx[i];
            this.y[i] += this.vy[i];
            this.life[i] -= this.decay[i];

            if (this.life[i] <= 0) {
                this.count--;
                const last = this.count;
                if (i !== last) {
                    this.x[i] = this.x[last];
                    this.y[i] = this.y[last];
                    this.vx[i] = this.vx[last];
                    this.vy[i] = this.vy[last];
                    this.life[i] = this.life[last];
                    this.decay[i] = this.decay[last];
                    this.charIdx[i] = this.charIdx[last];
                }
            }
        }
    }

    draw(ctx: CanvasRenderingContext2D): void {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '12px "IBM Plex Mono", monospace';
        for (let i = 0; i < this.count; i++) {
            ctx.fillStyle = `rgba(255,255,255,${this.life[i]})`;
            ctx.fillText(this.chars[this.charIdx[i]], this.x[i], this.y[i]);
        }
    }

    reset(): void {
        this.count = 0;
    }
}
