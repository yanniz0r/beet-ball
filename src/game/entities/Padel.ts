import { darkenColor, lightenColor } from '../utils/color';
import { Bullet } from './Bullet';

export const PADDLE_WIDTH = 70;
export const PADDLE_HEIGHT = 12;

const TEXTURE_KEY = 'paddle_texture';
const BASE_COLOR  = 0x44ddff;
const STICKY_TINT = 0xffdd00;

function ensurePaddleTexture(scene: Phaser.Scene) {
    if (scene.textures.exists(TEXTURE_KEY)) return;

    const w = PADDLE_WIDTH;
    const h = PADDLE_HEIGHT;
    const g = scene.make.graphics();

    // Outer dark border
    g.fillStyle(darkenColor(BASE_COLOR, 0.6));
    g.fillRoundedRect(0, 0, w, h, 4);

    // Main body
    g.fillStyle(BASE_COLOR);
    g.fillRoundedRect(1, 1, w - 2, h - 2, 3);

    // Subtle shadow on the lower half
    g.fillStyle(darkenColor(BASE_COLOR, 0.25));
    g.fillRoundedRect(1, Math.ceil(h / 2), w - 2, Math.floor(h / 2) - 1, { bl: 3, br: 3, tl: 0, tr: 0 });

    // Glossy highlight stripe near the top
    g.fillStyle(lightenColor(BASE_COLOR, 0.7), 0.45);
    g.fillRoundedRect(4, 2, w - 8, Math.round(h * 0.3), 2);

    g.generateTexture(TEXTURE_KEY, w, h);
    g.destroy();
}

export class Padel extends Phaser.GameObjects.Image
{
    declare body: Phaser.Physics.Arcade.StaticBody;

    isSticky: boolean = false;
    gunsActive: boolean = false;
    private shootLeft: boolean = true;
    private halfW: number;
    private canvasWidth: number;

    constructor (scene: Phaser.Scene, x: number, y: number)
    {
        ensurePaddleTexture(scene);
        super(scene, x, y, TEXTURE_KEY);

        this.halfW = PADDLE_WIDTH / 2;
        this.canvasWidth = scene.scale.width;

        scene.add.existing(this);
        (scene as Phaser.Scene & { physics: Phaser.Physics.Arcade.ArcadePhysics }).physics.add.existing(this, true);
        this.body.setSize(PADDLE_WIDTH, PADDLE_HEIGHT);
    }

    update ()
    {
        const mouseX = this.scene.input.activePointer.x;
        this.x = Phaser.Math.Clamp(mouseX, this.halfW, this.canvasWidth - this.halfW);
        this.body.reset(this.x, this.y);
        this.setTint(this.isSticky ? STICKY_TINT : 0xffffff);
    }

    resetEffects() {
        this.isSticky = false;
        this.gunsActive = false;
    }

    shoot(): Bullet {
        const hw = this.width / 2;
        const spawnY = this.y - PADDLE_HEIGHT / 2 - 6;
        const offsetX = this.shootLeft ? -hw : hw;
        this.shootLeft = !this.shootLeft;

        const flashX = this.x + offsetX;
        // Construct bullet first so its texture is guaranteed to exist for the flash
        const bullet = new Bullet(this.scene, flashX, spawnY);

        const flash = this.scene.add.particles(flashX, spawnY, 'bullet_trail', {
            lifespan: 120,
            scale: { start: 2.2, end: 0 },
            alpha: { start: 1, end: 0 },
            tint: [0xffffff, 0xffee44, 0xff8800],
            speed: { min: 20, max: 60 },
            angle: { min: 230, max: 310 },
            quantity: 10,
            blendMode: Phaser.BlendModes.ADD,
            emitting: false,
        });
        flash.explode(10);
        this.scene.time.delayedCall(200, () => flash.destroy());

        return bullet;
    }
}