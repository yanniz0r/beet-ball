import { Orb, OrbEffectTarget } from "./Orb";

export class GunsOrb extends Orb {
    getOrbColor() { return 0xff8800; }
    getLabel() { return 'GUNS!'; }

    applyPickupEffect(target: OrbEffectTarget): void {
        target.activateGuns();
    }
}
