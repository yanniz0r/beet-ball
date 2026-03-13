import { Padel } from "./Padel";

export const BALL_SPEED = 400;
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
    private attachedTo: Phaser.GameObjects.Rectangle | null = null;

    constructor (scene: Phaser.Scene, color = 0xffffff, trailTint = 0xaaddff)
    {
        // Start on top of the paddle
        super(scene, 0, 0, BALL_RADIUS, 0, 360, false, color);

        scene.add.existing(this);
        (scene as Phaser.Scene & { physics: Phaser.Physics.Arcade.ArcadePhysics }).physics.add.existing(this);

        this.body.setSize(BALL_RADIUS * 2, BALL_RADIUS * 2);
        this.body.setCircle(BALL_RADIUS, 0, 0);
        this.body.setBounce(1, 1);
        this.body.setCollideWorldBounds(true);
        this.body.world.on('worldbounds', (body: Phaser.Physics.Arcade.Body) => {
            if (body.gameObject === this && body.blocked.down) {
                this.trail.destroy();
                this.destroy();
            }
        });

        this.body.setMaxVelocity(BALL_SPEED * 2, BALL_SPEED * 2);

        ensureTrailTexture(scene);
        this.trail = scene.add.particles(0, 0, TRAIL_TEXTURE, {
            lifespan: 250,
            scale: { start: 1.2, end: 0 },
            alpha: { start: 0.4, end: 0 },
            tint: trailTint,
            frequency: 24,
            follow: this,
        });
        // Trail particles off until the ball is in motion
        this.trail.pause();
    }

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
        {
            this.trail.destroy();
            this.destroy();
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
            Math.sin(bounceAngle) * BALL_SPEED,
            -Math.abs(Math.cos(bounceAngle) * BALL_SPEED)
        );
    }
}
