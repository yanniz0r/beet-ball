import { Orb, OrbEffectTarget } from "./Orb";

export class HealthOrb extends Orb {
    getLabel() { return '+1 HEART'; }

    applyPickupEffect(target: OrbEffectTarget): void {
        target.playerHealth.add(1)
    }
}