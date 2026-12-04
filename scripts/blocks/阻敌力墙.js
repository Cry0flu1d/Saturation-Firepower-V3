const myItems = require("SFitems");

const 阻敌力墙 = extend(ForceProjector, "阻敌力墙", {});
阻敌力墙.buildType = prov(() => extend(ForceProjector.ForceBuild, 阻敌力墙, {
    updateTile() {
        this.super$updateTile();
        
        let realRadius = this.realRadius();
        
        if (realRadius > 0 && !this.broken) {
            Units.nearbyEnemies(null, this.x, this.y, realRadius, unit => {
                if (unit.team != this.team && Intersector.isInRegularPolygon(this.block.sides, this.x, this.y, this.realRadius(), this.block.shieldRotation, unit.x, unit.y)) {
                    if (unit.isMissile()) {
                        unit.kill()
                        
                        this.buildup -= unit.health * 2 * Vars.state.rules.unitDamage(unit.team)
                        this.block.hitSound.at(unit.x, unit.y, 1 + Mathf.range(0.1), this.block.hitSoundVolume);
                        this.block.absorbEffect.at(unit);
                        this.hit = 1
                    }
                    //stop
                    unit.vel.setZero();
                    //get out
                    unit.move(
    		            Math.cos(Angles.angle(this.x, this.y, unit.x, unit.y)* Math.PI / 180),
    					Math.sin(Angles.angle(this.x, this.y, unit.x, unit.y)* Math.PI / 180)
    		        )
                    
                    if (Mathf.chanceDelta(0.12 * Time.delta)) {
                        Fx.circleColorSpark.at(unit.x, unit.y, this.team.color);
                    }
                }
            })
        }
    }
}))
阻敌力墙.consumePower(20);
阻敌力墙.phaseUseTime = 120;
阻敌力墙.phaseShieldBoost = 4000;
阻敌力墙.itemConsumer=阻敌力墙.consumeItems(ItemStack.with(myItems.裂位能,1)).boost();