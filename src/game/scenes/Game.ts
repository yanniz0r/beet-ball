import { EventBus } from '../EventBus';
import { Scene } from 'phaser';
import { Padel, PADDLE_HEIGHT } from '../entities/Padel';
import { Ball } from '../entities/Ball';
import { Block } from '../entities/Block';
import { ToughBlock } from '../entities/ToughBlock';
import { IndestructibleBlock } from '../entities/IndestructibleBlock';
import { ExplosiveBall } from '../entities/ExplosiveBall';
import { HeartsDisplay } from '../entities/HeartsDisplay';
import { PlayerHealth } from '../entities/PlayerHealth';
import { OrbSpawner } from '../entities/OrbSpawner';
import { Bullet } from '../entities/Bullet';

interface LevelData {
    blockWidth: number;
    originX: number;
    originY: number;
    grid: string[][];
}

const MAX_HEARTS = 3;

export class Game extends Scene
{
    camera: Phaser.Cameras.Scene2D.Camera;
    padel: Padel;
    balls: Ball[] = [];
    blocks: Block[] = [];
    private bullets: Bullet[] = [];
    private heartsDisplay: HeartsDisplay;

    public playerHealth: PlayerHealth;

    constructor ()
    {
        super('Game');
    }

    create ()
    {
        this.camera = this.cameras.main;
        this.camera.setBackgroundColor(0x333);

        this.blocks = [];
        const level: LevelData = this.cache.json.get('level1');
        const blockHeight = level.blockWidth / 3;

        for (let row = 0; row < level.grid.length; row++) {
            for (let col = 0; col < level.grid[row].length; col++) {
                const type = level.grid[row][col];
                const x = level.originX + col * level.blockWidth;
                const y = level.originY + row * blockHeight;
                let block: Block;
                if (type === 'T') {
                    block = new ToughBlock(this, x, y);
                } else if (type === 'I') {
                    block = new IndestructibleBlock(this, x, y);
                } else {
                    block = new Block(this, x, y);
                }
                this.blocks.push(block);
            }
        }

        this.padel = new Padel(this, this.scale.width / 2, this.scale.height - 32);

        // Fire ball on click / shoot guns
        this.input.on('pointerdown', () => {
            this.balls.forEach(b => b.launch());
            if (this.padel.gunsActive) {
                const hw = this.padel.width / 2;
                this.spawnBullet(-hw);
                this.spawnBullet(hw);
            }
        });

        
        const physics = (this as Phaser.Scene & { physics: Phaser.Physics.Arcade.ArcadePhysics }).physics
        physics.world.on('worldbounds', (body: Phaser.Physics.Arcade.Body, up: boolean, down: boolean, left: boolean, right: boolean) => {
            const gameObject = body.gameObject;
            if (down && gameObject instanceof Ball) {
                this.killBall(gameObject);
            }
        });
        new OrbSpawner(physics, this.padel, this);

        this.heartsDisplay = new HeartsDisplay(this, MAX_HEARTS);
        this.playerHealth = new PlayerHealth(MAX_HEARTS, (current) => {
            this.heartsDisplay.setValue(current);
        });
        this.heartsDisplay.setValue(this.playerHealth.value);

        this.addNormalBall();

        EventBus.emit('current-scene-ready', this);
    }

    update ()
    {
        this.padel.update();
        this.balls = this.balls.filter(b => b.active);
        this.balls.forEach(ball => ball.update());
        this.bullets = this.bullets.filter(b => b.active);
        this.bullets.forEach(b => b.update());
        this.blocks.forEach(block => block.update());

        const hasActiveBalls = this.balls.some(b => b.active);

        if (!hasActiveBalls) {
            this.balls = [];
            this.playerHealth.deduct();
            this.padel.resetEffects();
            if (this.playerHealth.value <= 0) {
                this.scene.start('GameOver');
            } else {
                this.addNormalBall();
            }
        }
    }
    
    addNormalBall() {
        const newBall = new Ball(this);
        newBall.attachToPadel(this.padel);
        this.balls.push(newBall);
        this.physics.add.collider(newBall, this.padel, () =>
        {
            if (this.padel.isSticky) {
                newBall.attachToPadel(this.padel);
            } else {
                newBall.reflectOffPadel(this.padel.x, this.padel.width);
            }
        });
        for (const block of this.blocks) {
            this.physics.add.collider(newBall, block, () => {
                block.hit();
            });
        }
    }

    addExplosiveBall() {
        const ball = new ExplosiveBall(this);
        ball.attachToPadel(this.padel);
        this.balls.push(ball);
        this.physics.add.collider(ball, this.padel, () =>
        {
            if (this.padel.isSticky) {
                ball.attachToPadel(this.padel);
            } else {
                ball.reflectOffPadel(this.padel.x, this.padel.width);
            }
        });
        for (const block of this.blocks) {
            this.physics.add.collider(ball, block, () => {
                block.hit();
                ball.triggerExplosion(this.blocks);
            });
        }
    }

    setStickyPadel() {
        this.padel.isSticky = true;
    }

    activateGuns() {
        this.padel.gunsActive = true;
        this.time.delayedCall(10000, () => { this.padel.gunsActive = false; });
    }

    private spawnBullet(offsetX: number) {
        const bullet = new Bullet(
            this,
            this.padel.x + offsetX,
            this.padel.y - PADDLE_HEIGHT / 2 - 6,
        );
        this.bullets.push(bullet);
        for (const block of this.blocks) {
            this.physics.add.overlap(bullet, block, () => {
                if (bullet.active && block.active) {
                    block.hit();
                    bullet.destroy();
                }
            });
        }
    }

    killBall(ball: Ball) {
        ball.destroy();
    }

    changeScene ()
    {
        this.scene.start('GameOver');
    }
}
