import { Ball } from './Ball';
import { Block } from './Block';
import { Orb } from './Orb';
import { Padel } from './Padel';

const EXPLOSION_RADIUS = 150;
const EXPLOSION_TEXTURE = 'explosion_particle';

function ensureExplosionTexture(scene: Phaser.Scene) {
    if (!scene.textures.exists(EXPLOSION_TEXTURE)) {
        const g = scene.make.graphics();
        g.fillStyle(0xffffff);
        g.fillCircle(6, 6, 6);
        g.generateTexture(EXPLOSION_TEXTURE, 12, 12);
        g.destroy();
    }
}

export class ExplosiveBall extends Ball
{
    constructor (scene: Phaser.Scene)
    {
        super(scene, 0xff4400, 0xff8800);
        ensureExplosionTexture(scene);
    }

    /**
     * Destroys the ball and damages all active blocks within EXPLOSION_RADIUS.
     * @returns array of any Orbs dropped by destroyed blocks
     */
    triggerExplosion (blocks: Block[], onPickup: () => void): Orb[]
    {
        if (!this.active) return [];

        // Visual: big orange/yellow burst
        const emitter = this.scene.add.particles(this.x, this.y, EXPLOSION_TEXTURE, {
            speed: { min: 80, max: 420 },
            angle: { min: 0, max: 360 },
            gravityY: 200,
            scale: { start: 1.5, end: 0 },
            alpha: { start: 1, end: 0 },
            tint: [ 0xff4400, 0xff8800, 0xffcc00, 0xffffff ],
            lifespan: { min: 350, max: 650 },
            quantity: 40,
            emitting: false,
        });
        emitter.explode(40);
        this.scene.cameras.main.shake(150, 0.009);
        this.scene.time.delayedCall(750, () => emitter.destroy());

        // Hit every block within the radius
        const orbs: Orb[] = [];
        for (const block of blocks) {
            if (!block.active) continue;
            const dist = Phaser.Math.Distance.Between(this.x, this.y, block.x, block.y);
            if (dist <= EXPLOSION_RADIUS) {
                const orb = block.hit(onPickup);
                if (orb) orbs.push(orb);
            }
        }

        this.trail.destroy();
        this.destroy();

        return orbs;
    }
}
