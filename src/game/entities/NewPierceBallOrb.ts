import { Orb, OrbEffectTarget } from "./Orb";

export class NewPierceBallOrb extends Orb {
    getOrbColor() { return 0x00ffcc; }
    getLabel() { return 'PIERCE BALL'; }

    applyPickupEffect(target: OrbEffectTarget): void {
        target.addPierceBall();
    }
}
