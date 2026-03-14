import { EventBus } from "../EventBus";

const BLOCK_WIDTH = 80;
const BLOCK_HEIGHT = BLOCK_WIDTH / 3;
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

export class Block extends Phaser.GameObjects.Rectangle {
    declare body: Phaser.Physics.Arcade.StaticBody;

    protected health: number;

    constructor(scene: Phaser.Scene, x: number, y: number, color = 0xffffff, health = 1)
    {
        super(scene, x, y, BLOCK_WIDTH, BLOCK_HEIGHT, color);
        this.health = health;
        scene.add.existing(this);
        
        (scene as Phaser.Scene & { physics: Phaser.Physics.Arcade.ArcadePhysics }).physics.add.existing(this, true);
        this.body.setSize(BLOCK_WIDTH, BLOCK_HEIGHT);
    }

    hit() {
        spawnParticles(this.scene, this.x, this.y, this.fillColor);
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