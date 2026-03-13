import { Block } from './Block';

const TOUGH_COLOR_FULL    = 0xff6600;  // orange — full health
const TOUGH_COLOR_DAMAGED = 0x993300;  // dark red — one hit taken
const TOUGH_HEALTH        = 2;

export class ToughBlock extends Block
{
    constructor(scene: Phaser.Scene, x: number, y: number)
    {
        super(scene, x, y, TOUGH_COLOR_FULL, TOUGH_HEALTH);
    }

    /** Override to tint the block darker after the first hit. */
    hit(onPickup: () => void)
    {
        const orb = super.hit(onPickup);
        // If still alive (health was > 0 after the decrement), update the tint
        if (this.active && this.health > 0)
        {
            this.setFillStyle(TOUGH_COLOR_DAMAGED);
        }
        return orb;
    }
}
