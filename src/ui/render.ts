import { GAME_WIDTH, GAME_HEIGHT, TILE_SIZE, MAP_COLS, MAP_ROWS } from '../core/constants';
import { Point, Rect } from '../systems/physics';

export class RenderSystem {
    private ditherPattern: CanvasPattern | null = null;
    private staticCanvas: HTMLCanvasElement;
    private sCtx: CanvasRenderingContext2D;

    constructor(private ctx: CanvasRenderingContext2D) {
        this.staticCanvas = document.createElement('canvas');
        this.staticCanvas.width = GAME_WIDTH;
        this.staticCanvas.height = GAME_HEIGHT;
        this.sCtx = this.staticCanvas.getContext('2d', { alpha: false })!;
        this.initDither();
    }

    private initDither() {
        const ditherCanvas = document.createElement('canvas');
        ditherCanvas.width = 4;
        ditherCanvas.height = 4;
        const dCtx = ditherCanvas.getContext('2d', { alpha: false })!;
        dCtx.fillStyle = '#000'; dCtx.fillRect(0, 0, 4, 4);
        dCtx.fillStyle = '#fff'; dCtx.fillRect(0, 0, 2, 2); dCtx.fillRect(2, 2, 2, 2);

        const ditherPatternCanvas = document.createElement('canvas');
        ditherPatternCanvas.width = 4;
        ditherPatternCanvas.height = 4;
        const dpCtx = ditherPatternCanvas.getContext('2d')!;
        dpCtx.globalAlpha = 0.25;
        dpCtx.drawImage(ditherCanvas, 0, 0);
        this.ditherPattern = this.ctx.createPattern(ditherPatternCanvas, 'repeat');
    }

    public updateStaticLayer(grid: number[][], secretDoors: Point[], secretRoomOpen: boolean, secretRoomCells: {gx: number, gy: number}[], getWallChar: (x: number, y: number) => string) {
        this.sCtx.fillStyle = '#000';
        this.sCtx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        this.sCtx.textAlign = 'center';
        this.sCtx.textBaseline = 'middle';
        this.sCtx.font = 'bold 20px "IBM Plex Mono", monospace';

        for (let x = 0; x < MAP_COLS; x++) {
            for (let y = 0; y < MAP_ROWS; y++) {
                const cx = x * TILE_SIZE + TILE_SIZE / 2;
                const cy = y * TILE_SIZE + TILE_SIZE / 2;
                const isSecDoor = secretDoors.some(d => d.x === x && d.y === y);
                const isSecret = secretRoomCells.some(c => c.gx === x && c.gy === y);
                let isWall = grid[x][y] === 1;
                if (isSecDoor && secretRoomOpen) isWall = false;

                if (isWall) {
                    this.sCtx.fillStyle = '#fff';
                    this.sCtx.fillText(getWallChar(x, y), cx, cy);
                } else {
                    this.sCtx.fillStyle = '#666';
                    this.sCtx.fillText(isSecret && (x + y) % 2 === 0 ? '░' : '.', cx, cy);
                }
            }
        }
    }

    public drawText1bit(text: string, x: number, y: number, fg = '#fff', outline = '#000') {
        this.ctx.miterLimit = 2;
        this.ctx.lineJoin = 'round';
        this.ctx.strokeStyle = outline;
        this.ctx.lineWidth = 3;
        this.ctx.strokeText(text, x, y);
        this.ctx.fillStyle = fg;
        this.ctx.fillText(text, x, y);
    }

    public clear() {
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    }

    public drawStaticLayer() {
        this.ctx.drawImage(this.staticCanvas, 0, 0);
    }

    public drawDitherOverlay(visibleCells: Record<string, boolean>, explored: boolean[][], seeAllMap: boolean) {
        if (seeAllMap) return;
        for (let x = 0; x < MAP_COLS; x++) {
            for (let y = 0; y < MAP_ROWS; y++) {
                if (!visibleCells[`${x},${y}`]) {
                    this.ctx.fillStyle = explored[x][y] ? this.ditherPattern! : '#000';
                    this.ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
                }
            }
        }
    }
}
