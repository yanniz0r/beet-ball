import { Orb, OrbEffectTarget } from "./Orb";

export class NewBallOrb extends Orb {
    getOrbColor(): number { return 0x22ff00; }
    getLabel() { return 'EXTRA BALL'; }

    applyPickupEffect(target: OrbEffectTarget): void {
        target.addNormalBall()
    }
}