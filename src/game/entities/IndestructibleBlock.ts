import { Block } from './Block';
import { Orb } from './Orb';

const CHUNK_TEXTURE = 'indestructible_chunk';

function ensureChunkTexture(scene: Phaser.Scene) {
    if (!scene.textures.exists(CHUNK_TEXTURE)) {
        const g = scene.make.graphics();
        g.fillStyle(0xffffff);
        g.fillRect(0, 0, 6, 6);
        g.generateTexture(CHUNK_TEXTURE, 6, 6);
        g.destroy();
    }
}

export class IndestructibleBlock extends Block
{
    constructor(scene: Phaser.Scene, x: number, y: number)
    {
        super(scene, x, y, 0x555577, Infinity);
        ensureChunkTexture(scene);
    }

    hit(_onPickup: () => void): Orb | null
    {
        // Heavy impact: a burst of slow, heavy chunks that drop with gravity
        const emitter = this.scene.add.particles(this.x, this.y, CHUNK_TEXTURE, {
            speed: { min: 20, max: 90 },
            angle: { min: 200, max: 340 },  // Mostly downward spray
            gravityY: 400,
            scale: { start: 1.2, end: 0.2 },
            alpha: { start: 1, end: 0 },
            lifespan: { min: 400, max: 700 },
            quantity: 8,
            tint: [ 0x555577, 0x7777aa, 0x333355 ],
            emitting: false,
        });
        emitter.explode(8);

        // Screen shake for that "chonky" impact feel
        this.scene.cameras.main.shake(80, 0.004);

        this.scene.time.delayedCall(800, () => emitter.destroy());
        return null;
    }
}
