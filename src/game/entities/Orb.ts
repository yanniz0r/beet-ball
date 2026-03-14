import { PlayerHealth } from "./PlayerHealth";

const ORB_RADIUS = 6;
const ORB_DROP_SPEED = 160;

export interface OrbEffectTarget {
    playerHealth: PlayerHealth

    addNormalBall(): void;
    addExplosiveBall(): void;
    setStickyPadel(): void;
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
        this.destroy();
    }

    getOrbColor() {
        return 0x1122ff;
    }

    abstract applyPickupEffect(target: OrbEffectTarget): void;
}
