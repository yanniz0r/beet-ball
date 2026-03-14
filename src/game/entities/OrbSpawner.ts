import { EventBus } from "../EventBus";
import { Block, BLOCK_DESTROYED_EVENT } from "./Block";
import { GunsOrb } from "./GunsOrb";
import { NewPierceBallOrb } from "./NewPierceBallOrb";
import { HealthOrb } from "./HealthOrb";
import { NewBallOrb } from "./NewBallOrb";
import { NewExplosiveBallOrb } from "./NewExplosiveBallOrb";
import { Orb, OrbEffectTarget } from "./Orb";
import { StickyPadelOrb } from "./StickyPadelOrb";
import { Padel } from "./Padel";

const ORB_SPAWN_CHANCE = 0.2;

type OrbFactory = (scene: Phaser.Scene, x: number, y: number) => Orb;

interface OrbEntry {
    weight: number;
    create: OrbFactory;
}

const ORB_TABLE: OrbEntry[] = [
    { weight: 60, create: (scene, x, y) => new HealthOrb(scene, x, y) },
    { weight: 40, create: (scene, x, y) => new NewBallOrb(scene, x, y) },
    { weight: 10, create: (scene, x, y) => new NewExplosiveBallOrb(scene, x, y) },
    { weight: 20, create: (scene, x, y) => new StickyPadelOrb(scene, x, y) },
    { weight: 5, create: (scene, x, y) => new GunsOrb(scene, x, y) },
    { weight: 5, create: (scene, x, y) => new NewPierceBallOrb(scene, x, y) },
];

export class OrbSpawner {
    constructor(
        physics: Phaser.Physics.Arcade.ArcadePhysics,
        padel: Padel,
        target: OrbEffectTarget
    ) {
        EventBus.addListener(BLOCK_DESTROYED_EVENT, (block: Block) => {
            if (!this.shouldSpawnOrb()) return;
            console.log('Spawning orb at', block.x, block.y);
            const orb = this.spawnRandomOrb(padel.scene, block.x, block.y);
            physics.add.overlap(padel, orb, () => {
                if (orb.active) {
                    orb.applyPickupEffect(target);
                    orb.collect();
                }
            });
        })
    }

    private shouldSpawnOrb() {
        return Math.random() < ORB_SPAWN_CHANCE;
    }

    private spawnRandomOrb(scene: Phaser.Scene, x: number, y: number): Orb {
        const totalWeight = ORB_TABLE.reduce((sum, entry) => sum + entry.weight, 0);
        let roll = Math.random() * totalWeight;
        for (const entry of ORB_TABLE) {
            roll -= entry.weight;
            if (roll <= 0) return entry.create(scene, x, y);
        }
        return ORB_TABLE[ORB_TABLE.length - 1].create(scene, x, y);
    }
}