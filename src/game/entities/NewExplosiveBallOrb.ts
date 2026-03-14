import { Orb, OrbEffectTarget } from "./Orb";

export class NewExplosiveBallOrb extends Orb {
    getOrbColor(): number { return 0xff2123; }
    getLabel() { return 'EXPLOSIVE BALL'; }

    applyPickupEffect(target: OrbEffectTarget): void {
        target.addExplosiveBall()
    }
}