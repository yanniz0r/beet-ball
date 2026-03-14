import { Padel } from "./Padel";
import { Block } from "./Block";

export const BALL_SPEED = 400;
const BALL_MAX_SPEED = 900;
const BALL_ACCELERATION = 5; // units per second
const BALL_RADIUS = 8;
const TRAIL_TEXTURE = 'ball_trail_particle';

function ensureTrailTexture(scene: Phaser.Scene) {
    if (!scene.textures.exists(TRAIL_TEXTURE)) {
        const g = scene.make.graphics();
        g.fillStyle(0xffffff);
        g.fillCircle(4, 4, 4);
        g.generateTexture(TRAIL_TEXTURE, 8, 8);
        g.destroy();
    }
}

export class Ball extends Phaser.GameObjects.Arc
{
    declare body: Phaser.Physics.Arcade.Body;
    protected trail: Phaser.GameObjects.Particles.ParticleEmitter;
    private attachedTo: Padel | null = null;
    protected currentSpeed: number = BALL_SPEED;

    constructor (scene: Phaser.Scene)
    {
        // Start on top of the paddle
        super(scene, 0, 0, BALL_RADIUS, 0, 360, false);
        this.setFillStyle(this.getBallColor());

        scene.add.existing(this);
        const physics = (scene as Phaser.Scene & { physics: Phaser.Physics.Arcade.ArcadePhysics }).physics
        physics.add.existing(this);
        
        this.body.setSize(BALL_RADIUS * 2, BALL_RADIUS * 2);
        this.body.setCircle(BALL_RADIUS, 0, 0);
        this.body.setBounce(1, 1);
        this.body.setCollideWorldBounds(true);
        this.body.onWorldBounds = true;
        this.body.setMaxVelocity(BALL_MAX_SPEED, BALL_MAX_SPEED);

        ensureTrailTexture(scene);
        this.trail = scene.add.particles(0, 0, TRAIL_TEXTURE, {
            lifespan: 250,
            scale: { start: 1.2, end: 0 },
            alpha: { start: 0.4, end: 0 },
            tint: this.getTrailTint(),
            frequency: 24,
            follow: this,
        });
        // Trail particles off until the ball is in motion
        this.trail.pause();
    }

    getBallColor(): number { return 0xffffff; }
    getTrailTint(): number { return 0xaaddff; }

    attachToPadel(padel: Padel) {
        this.attachedTo = padel;
    }

    update ()
    {   
        if (this.attachedTo)
        {
            // Sit on top of the paddle until launched
            this.body.reset(this.attachedTo.x, this.attachedTo.y - this.attachedTo.height / 2 - BALL_RADIUS);
            return;
        }
        if (this.active && this.y - BALL_RADIUS > this.scene.scale.height)
        {            this.trail.destroy();
            this.destroy();
            return;
        }
        // Gradually increase speed over time and normalise velocity to it
        const delta = this.scene.game.loop.delta / 1000;
        this.currentSpeed = Math.min(BALL_MAX_SPEED, this.currentSpeed + BALL_ACCELERATION * delta);
        const vx = this.body.velocity.x;
        const vy = this.body.velocity.y;
        const mag = Math.sqrt(vx * vx + vy * vy);
        if (mag > 0) {
            this.body.setVelocity(
                (vx / mag) * this.currentSpeed,
                (vy / mag) * this.currentSpeed,
            );
        }
    }

    /** Detach from the paddle and fire upward at a random angle. */
    launch ()
    {
        if (!this.attachedTo) return;
        this.attachedTo = null;
        this.trail.resume();
        const angle = Phaser.Math.DegToRad(Phaser.Math.Between(210, 330));
        this.body.setVelocity(
            Math.cos(angle) * BALL_SPEED,
            Math.sin(angle) * BALL_SPEED
        );
    }
    reflectOffPadel (padelX: number, padelWidth: number)
    {
        const hitOffset = (this.x - padelX) / (padelWidth / 2); // -1 to +1
        const bounceAngle = hitOffset * Phaser.Math.DegToRad(60); // max ±60°
        this.body.setVelocity(
            Math.sin(bounceAngle) * this.currentSpeed,
            -Math.abs(Math.cos(bounceAngle) * this.currentSpeed)
        );
    }

    onPadelHit(padel: Padel): void {
        if (padel.isSticky && !padel.scene.input.activePointer.isDown) {
            this.attachToPadel(padel);
        } else {
            this.reflectOffPadel(padel.x, padel.width);
        }
    }

    onBlockHit(block: Block, _allBlocks: Block[]): void {
        block.hit();
    }

    destroy(fromScene?: boolean): void {
        this.trail.destroy(fromScene);
        super.destroy(fromScene);
    }
}
