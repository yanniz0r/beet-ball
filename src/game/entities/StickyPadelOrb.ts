import { Orb, OrbEffectTarget } from "./Orb";

export class StickyPadelOrb extends Orb {
    getOrbColor() {
        return 0xffdd00;
    }

    applyPickupEffect(target: OrbEffectTarget): void {
        target.setStickyPadel();
    }
}
