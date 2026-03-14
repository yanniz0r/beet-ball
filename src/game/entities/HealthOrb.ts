import { Orb, OrbEffectTarget } from "./Orb";

export class HealthOrb extends Orb {
    applyPickupEffect(target: OrbEffectTarget): void {
        target.playerHealth.add(1)
    }
}