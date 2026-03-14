import { Orb, OrbEffectTarget } from "./Orb";

export class NewExplosiveBallOrb extends Orb {
    getOrbColor(): number {
        return 0xff2123;
    }

    applyPickupEffect(target: OrbEffectTarget): void {
        target.addExplosiveBall()
    }
}