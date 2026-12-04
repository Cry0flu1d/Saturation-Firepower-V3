const discAbsorb = extend(ParticleEffect,{
    particles: 1,
    sizeFrom: 6,
    sizeTo: 0,
    length: 0,
    baseLength: 0,
    lifetime: 120,
    sizeInterp: Interp.pow5In,
    colorFrom: Color.valueOf("EEC591"),
    colorTo: Color.valueOf("00000000")
}) 

function NewAbsorberWall(name){
    var w = extend(Wall, name, {});
    w.buildType = prov(() => extend(Wall.WallBuild, w, {
        collision(bullet) {
            if (bullet.type.speed >= 0.1) {
            let damage = bullet.type.buildingDamage(bullet);
            if (!bullet.type.pierceArmor) {
            damage = Damage.applyArmor(damage, this.block.armor);
            }
            if (damage <= 150 && damage > 0){
            damage *= 0.3564 * Math.log(damage + 9.653)- 0.8081;
            }
            this.damage(bullet, bullet.team, damage);
            bullet.hit = true;
            bullet.frags = -1;
            discAbsorb.at(bullet.x, bullet.y);
            bullet.remove();
            } else {
                this.super$collision(bullet);
            }
            return true;
        }
    }))
    return w
}

exports.裂位墙 = NewAbsorberWall("裂位墙");
exports.大裂位墙 = NewAbsorberWall("大裂位墙");