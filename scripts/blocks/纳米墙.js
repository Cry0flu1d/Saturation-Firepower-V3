

function NewRegenWall(name,amount){
    var w = extend(Wall, name, {
        setStats(){
            this.super$setStats();
            if(amount > 0) this.stats.add(new Stat("repairSpeed", StatCat.function), amount * 60, StatUnit.perSecond);
        },
    });
    w.update = true;
    w.buildType = prov(() => extend(Wall.WallBuild, w, {
        update() {
            this.super$update();
            if(this.wasDamaged){
                this.heal(amount * Time.delta * this.efficiency);
                if(Mathf.chanceDelta(0.007 * this.block.size * this.block.size)){
                    Object.assign(new Effect(100, e => {
                        Draw.color(Pal.heal);
                        Fill.square(e.x, e.y, e.fslope() * 1.5 + 0.14, 45);
                    }),).at(this.x + Mathf.range(this.block.size * Vars.tilesize/2 - 1), this.y + Mathf.range(this.block.size * Vars.tilesize/2 - 1));
                }
            }
        },
    }))
    return w
}

exports.纳米护墙 = NewRegenWall("纳米护墙",0.75);
exports.大型纳米护墙 = NewRegenWall("大型纳米护墙",1.5);