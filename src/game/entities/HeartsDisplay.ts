const FILLED_HEART = '\u2665';
const EMPTY_HEART = '\u2661';

export class HeartsDisplay {
    private text: Phaser.GameObjects.Text;
    private max: number;

    constructor(scene: Phaser.Scene, max: number) {
        this.max = max;
        this.text = scene.add.text(8, 8, '', {
            fontSize: '24px',
            color: '#ff4444',
            stroke: '#000000',
            strokeThickness: 3,
        }).setDepth(20).setScrollFactor(0);
    }

    setValue(current: number): void {
        this.text.setText(
            FILLED_HEART.repeat(Math.max(0, current)) +
            EMPTY_HEART.repeat(Math.max(0, this.max - current))
        );
    }
}
