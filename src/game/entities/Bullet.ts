const BULLET_SPEED = 500;
const BULLET_W = 4;
const BULLET_H = 10;
const TEXTURE_KEY = 'bullet_texture';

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

export class Bullet extends Phaser.GameObjects.Image {
    declare body: Phaser.Physics.Arcade.Body;

    constructor(scene: Phaser.Scene, x: number, y: number) {
        ensureBulletTexture(scene);
        super(scene, x, y, TEXTURE_KEY);

        scene.add.existing(this);
        (scene as Phaser.Scene & { physics: Phaser.Physics.Arcade.ArcadePhysics }).physics.add.existing(this);

        this.body.setAllowGravity(false);
        this.body.setVelocityY(-BULLET_SPEED);
        this.body.setSize(BULLET_W, BULLET_H);
    }

    update() {
        if (this.active && this.y + BULLET_H < 0) {
            this.destroy();
        }
    }
}
