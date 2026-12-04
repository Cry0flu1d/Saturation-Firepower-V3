//感谢画盒豆腐提供的js
//originally from 冰霜工业

const fromColor = Color.valueOf("FFFFFF")
const toColor = Color.valueOf("EEC591")
const range = 200
const targetGround = true
const targetAir = true
const targetBuilding = false

const absorb = new Effect(20,50,e => {
    Draw.color(e.color)
    Lines.stroke(e.fout() * 2)
    const circleRad = 6 + e.finpow() * 6;
    Lines.circle(e.x, e.y, circleRad);
    const rand = Fx.rand
    rand.setSeed(e.id);
    for(let i = 0; i < 8; i++){
        const angle = rand.random(360);
        const lenRand = rand.random(0.5, 1);
        Tmp.v1.trns(angle, circleRad);

        for(let s of Mathf.signs){
            Drawf.tri(e.x + Tmp.v1.x, e.y + Tmp.v1.y, e.foutpow() * 4, e.fout() * 8 * lenRand + 6, angle + 90 + s * 90);
        }
    }
})

const absorbBig = new Effect(20,50,e => {
    Draw.color(e.color)
    Lines.stroke(e.fout() * 2)
    const circleRad = 6 + e.finpow() * 12;
    Lines.circle(e.x, e.y, circleRad);
    const rand = Fx.rand
    rand.setSeed(e.id);
    for(let i = 0; i < 8; i++){
        const angle = rand.random(360);
        const lenRand = rand.random(0.5, 1);
        Tmp.v1.trns(angle, circleRad);

        for(let s of Mathf.signs){
            Drawf.tri(e.x + Tmp.v1.x, e.y + Tmp.v1.y, e.foutpow() * 15, e.fout() * 20 * lenRand + 6, angle + 90 + s * 90);
        }
    }
})

const retaliatorBullet = extend(ShrapnelBulletType,{
    fromColor: Color.valueOf("EEC591"),
    toColor: Color.valueOf("FFFFFF"),
    length: 200,
    width: 6,
    serrations: 12,
    serrationWidth: 2,
    serrationSpacing: 4,
    damage: 400,
    pierceArmor: true,
})

const retaliatorWall = extend(Wall,"充能反击墙",{})
retaliatorWall.buildType = prov(() => extend(Wall.WallBuild,retaliatorWall,{
    maxEnergy: 750,
    energy: 0,
    attacking: false,
    collision(bullet) {
        this.super$collision(bullet)
        this.energy += bullet.damage
        absorb.at(this.x,this.y,gradient(fromColor,toColor,this.energy/this.maxEnergy))
        if(this.energy >= this.maxEnergy) {
            absorbBig.at(this.x,this.y,Color.valueOf("EEC591"))
            this.attacking = true
            this.energy = 0
        }
        return true
    },

    update() {
        this.super$update()
        if(this.attacking) {
            this.attack()
        }
    },

    attack() {
        const target = this.findTarget()
        if(target) {
            retaliatorBullet.create(this,this.x,this.y,this.angleTo(target))
            this.attacking = false
        }
    },

    findTarget() {
         return Units.bestTarget(this.team, this.x, this.y, range,
                    e => !e.dead&& (e.isGrounded() || targetAir) && (!e.isGrounded() || targetGround),
                    b => targetBuilding,UnitSorts.closest);
    },

    draw() {
        this.super$draw()
        //绘制能量槽
        const sin = Mathf.absin(Time.time,6,1)
        const fin = this.energy/this.maxEnergy
        Draw.z(Layer.effect)
        Draw.color(gradient(fromColor,toColor,fin))
        Lines.stroke(sin)
        Lines.circle(this.x, this.y, 4+12*fin);
    }
}))

//utils 按理来说工具方法放在单独的util.js较为合适
function gradient(from,to,t) {
    const clamoedT = Math.max(0,Math.min(1,t))
    const r = Mathf.lerp(from.r,to.r,clamoedT)
    const g = Mathf.lerp(from.g,to.g,clamoedT)
    const b = Mathf.lerp(from.b,to.b,clamoedT)
    const a = Mathf.lerp(from.a,to.a,clamoedT)
    return new Color(r,g,b,a)
}