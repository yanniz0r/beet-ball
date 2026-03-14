import { Orb, OrbEffectTarget } from "./Orb";

export class StickyPadelOrb extends Orb {
    getOrbColor() { return 0xffdd00; }
    getLabel() { return 'STICKY PADDLE'; }

    applyPickupEffect(target: OrbEffectTarget): void {
        target.setStickyPadel();
    }
}
