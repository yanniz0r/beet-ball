import { Orb, OrbEffectTarget } from "./Orb";

export class NewBallOrb extends Orb {
    getOrbColor(): number {
        return 0x22ff00;
    }

    applyPickupEffect(target: OrbEffectTarget): void {
        target.addNormalBall()
    }
}