import { EventBus } from "../EventBus";
import { darkenColor, lcg, lightenColor } from "../utils/color";

const BLOCK_WIDTH = 80;
const BLOCK_HEIGHT = Math.round(BLOCK_WIDTH / 3);
const PARTICLE_KEY = 'block_particle';

export const BLOCK_DESTROYED_EVENT = 'block-destroyed';

function ensureParticleTexture(scene: Phaser.Scene) {
    if (!scene.textures.exists(PARTICLE_KEY)) {
        const g = scene.make.graphics();
        g.fillStyle(0xffffff);
        g.fillRect(0, 0, 4, 4);
        g.generateTexture(PARTICLE_KEY, 4, 4);
        g.destroy();
    }
}

function spawnParticles(scene: Phaser.Scene, x: number, y: number, color: number) {
    ensureParticleTexture(scene);
    const emitter = scene.add.particles(x, y, PARTICLE_KEY, {
        speed: { min: 80, max: 220 },
        angle: { min: 0, max: 360 },
        scale: { start: 1, end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: 500,
        quantity: 14,
        tint: color,
        emitting: false,
    });
    emitter.explode(14);
    scene.time.delayedCall(600, () => emitter.destroy());
}

// Deterministic LCG pseudo-random (seeded) so grain is the same every run
function ensureBlockTexture(scene: Phaser.Scene, color: number): string {
    const key = `block_bevel_${color.toString(16)}`;
    if (scene.textures.exists(key)) return key;

    const w = BLOCK_WIDTH;
    const h = BLOCK_HEIGHT;
    const g = scene.make.graphics();

    // Dark outer border
    g.fillStyle(darkenColor(color, 0.4));
    g.fillRect(0, 0, w, h);

    // Top-left highlight bevel
    g.fillStyle(lightenColor(color, 0.3));
    g.fillRect(1, 1, w - 2, h - 2);

    // Bottom-right shadow bevel
    g.fillStyle(darkenColor(color, 0.15));
    g.fillRect(3, 3, w - 4, h - 4);

    // Main fill
    g.fillStyle(color);
    g.fillRect(3, 3, w - 6, h - 6);

    // Grain: scatter light and dark specks over the inner face
    const rand = lcg(color ^ 0x5a4d3c);
    for (let px = 3; px < w - 3; px++) {
        for (let py = 3; py < h - 3; py++) {
            const r = rand();
            if (r < 0.12) {
                const bright = r < 0.06;
                const grainColor = bright ? lightenColor(color, 0.35) : darkenColor(color, 0.3);
                g.fillStyle(grainColor, 0.55);
                g.fillPoint(px, py, 1);
            }
        }
    }

    g.generateTexture(key, w, h);
    g.destroy();

    return key;
}

export class Block extends Phaser.GameObjects.Image {
    declare body: Phaser.Physics.Arcade.StaticBody;

    protected health: number;
    protected blockColor: number;

    constructor(scene: Phaser.Scene, x: number, y: number, color = 0xffffff, health = 1)
    {
        super(scene, x, y, ensureBlockTexture(scene, color));
        this.health = health;
        this.blockColor = color;
        scene.add.existing(this);
        
        (scene as Phaser.Scene & { physics: Phaser.Physics.Arcade.ArcadePhysics }).physics.add.existing(this, true);
        this.body.setSize(BLOCK_WIDTH, BLOCK_HEIGHT);
    }

    setBlockColor(color: number) {
        this.blockColor = color;
        this.setTexture(ensureBlockTexture(this.scene, color));
    }

    hit() {
        spawnParticles(this.scene, this.x, this.y, this.blockColor);
        if (--this.health <= 0) {
            console.log('Block destroyed at', this.x, this.y);  
            EventBus.emit(BLOCK_DESTROYED_EVENT, this);
            this.destroy();
            return;
        }
        // Block survived — show a floating "-1" label
        const label = this.scene.add.text(this.x, this.y, '-1', {
            fontSize: '14px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 3,
        }).setOrigin(0.5, 0.5).setDepth(10);
        this.scene.tweens.add({
            targets: label,
            y: this.y - 40,
            alpha: 0,
            duration: 700,
            ease: 'Cubic.Out',
            onComplete: () => label.destroy(),
        });
        return null;
    }
}