const BULLET_SPEED = 500;
const BULLET_W = 4;
const BULLET_H = 10;
const TEXTURE_KEY = 'bullet_texture';
const TRAIL_KEY = 'bullet_trail';

function ensureBulletTexture(scene: Phaser.Scene) {
    if (scene.textures.exists(TEXTURE_KEY)) return;
    const g = scene.make.graphics();
    // Bright yellow core with a white tip
    g.fillStyle(0xffee44);
    g.fillRect(1, 2, BULLET_W - 2, BULLET_H - 2);
    g.fillStyle(0xffffff);
    g.fillRect(1, 0, BULLET_W - 2, 2);
    g.generateTexture(TEXTURE_KEY, BULLET_W, BULLET_H);
    g.destroy();
}

function ensureTrailTexture(scene: Phaser.Scene) {
    if (scene.textures.exists(TRAIL_KEY)) return;
    const g = scene.make.graphics();
    g.fillStyle(0xffffff);
    g.fillCircle(2, 2, 2);
    g.generateTexture(TRAIL_KEY, 4, 4);
    g.destroy();
}

export class Bullet extends Phaser.GameObjects.Image {
    declare body: Phaser.Physics.Arcade.Body;
    private trail: Phaser.GameObjects.Particles.ParticleEmitter;

    constructor(scene: Phaser.Scene, x: number, y: number) {
        ensureBulletTexture(scene);
        ensureTrailTexture(scene);
        super(scene, x, y, TEXTURE_KEY);

        scene.add.existing(this);
        (scene as Phaser.Scene & { physics: Phaser.Physics.Arcade.ArcadePhysics }).physics.add.existing(this);

        this.body.setAllowGravity(false);
        this.body.setVelocityY(-BULLET_SPEED);
        this.body.setSize(BULLET_W, BULLET_H);

        this.trail = scene.add.particles(0, 0, TRAIL_KEY, {
            follow: this,
            lifespan: 140,
            scale: { start: 0.6, end: 0 },
            alpha: { start: 0.5, end: 0 },
            tint: [0xffee44, 0xff8800],
            speed: { min: 0, max: 12 },
            angle: { min: 80, max: 100 },  // mostly downward relative to up-travel
            frequency: 18,
            blendMode: Phaser.BlendModes.ADD,
        });
    }

    update() {
        if (this.active && this.y + BULLET_H < 0) {
            this.destroy();
        }
    }

    destroy(fromScene?: boolean) {
        this.trail?.destroy(fromScene);
        super.destroy(fromScene);
    }
}
