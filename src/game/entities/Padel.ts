const PADDLE_WIDTH = 100;
const PADDLE_HEIGHT = 16;

export class Padel extends Phaser.GameObjects.Rectangle
{
    declare body: Phaser.Physics.Arcade.StaticBody;

    isSticky: boolean = false;
    private halfW: number;
    private canvasWidth: number;

    constructor (scene: Phaser.Scene, x: number, y: number)
    {
        super(scene, x, y, PADDLE_WIDTH, PADDLE_HEIGHT, 0xffffff);

        this.halfW = PADDLE_WIDTH / 2;
        this.canvasWidth = scene.scale.width;

        scene.add.existing(this);
        (scene as Phaser.Scene & { physics: Phaser.Physics.Arcade.ArcadePhysics }).physics.add.existing(this, true);
    }

    update ()
    {
        const mouseX = this.scene.input.activePointer.x;
        this.x = Phaser.Math.Clamp(mouseX, this.halfW, this.canvasWidth - this.halfW);
        // Sync the static physics body to the new visual position
        this.body.reset(this.x, this.y);
    }

    resetEffects() {
        this.isSticky = false;
    }
}