import { PlayerHealth } from "./PlayerHealth";

const ORB_RADIUS = 6;
const ORB_DROP_SPEED = 160;

export interface OrbEffectTarget {
    playerHealth: PlayerHealth

    addNormalBall(): void;
    addExplosiveBall(): void;
    addPierceBall(): void;
    setStickyPadel(): void;
    activateGuns(): void;
}

export abstract class Orb extends Phaser.GameObjects.Arc
{
    declare body: Phaser.Physics.Arcade.Body;

    constructor (scene: Phaser.Scene, x: number, y: number)
    {
        super(scene, x, y, ORB_RADIUS, 0, 360, false);
        this.setFillStyle(this.getOrbColor());

        scene.add.existing(this);
        (scene as Phaser.Scene & { physics: Phaser.Physics.Arcade.ArcadePhysics }).physics.add.existing(this);

        this.body.setCircle(ORB_RADIUS, 0, 0);
        this.body.setAllowGravity(false);
        this.body.setVelocityY(ORB_DROP_SPEED);
        this.body.setAccelerationY(120);
    }

    /** Called when the padel catches the orb. Override onPickup for power-up logic. */
    collect ()
    {
        this.announcePickup();
        this.destroy();
    }

    announcePickup() {
        const scene = this.scene;
        const cx = scene.scale.width / 2;
        const cy = scene.scale.height / 2;
        const color = '#' + this.getOrbColor().toString(16).padStart(6, '0');
        const text = scene.add.text(cx, cy, this.getLabel(), {
            fontSize: '36px',
            fontStyle: 'bold',
            color,
            stroke: '#000000',
            strokeThickness: 6,
            shadow: { offsetX: 2, offsetY: 2, color: '#000', blur: 6, fill: true },
        }).setOrigin(0.5).setAlpha(0).setScale(0.4).setDepth(100);

        scene.tweens.chain({
            targets: text,
            tweens: [
                { alpha: 1, scale: 1.1, duration: 200, ease: 'Back.Out' },
                { scale: 1, duration: 80 },
                { alpha: 1, duration: 600 },
                { alpha: 0, y: cy - 40, duration: 400, ease: 'Quad.In', onComplete: () => text.destroy() },
            ],
        });
    }

    getOrbColor() {
        return 0x1122ff;
    }

    abstract getLabel(): string;
    abstract applyPickupEffect(target: OrbEffectTarget): void;
}
