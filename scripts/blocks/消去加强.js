
//添加了范围消除和优先锁定高伤害子弹的功能
const splashRadius = 36;
const splashFalloff = true, fallOffMultiplier = 0.667;//线性伤害衰减及衰减倍率
const effectOnEachTarget = false;//在范围内每个子弹生成特效
// ===== 方块定义 =====
const 消去 = extend(PointDefenseTurret, "消去", {
    /* 需在语言文件里添加
    stat.splashdamage = {0} ~ {1} 格
    才能正常显示 */
    setStats() {
        this.super$setStats();
        this.stats.remove(Stat.damage);
        this.stats.add(Stat.damage, Core.bundle.format("bullet.splashdamage", this.bulletDamage, splashRadius / Vars.tilesize));
    },
});
// ===== 建筑逻辑 =====
消去.buildType = prov(() => new JavaAdapter(PointDefenseTurret.PointDefenseBuild, {
    retargetTimer: 0,
    updateTile() {
        //当shouldConsume()返回false时建筑的效率会被视为0导致time.edelta()永远返回0，所以要进行单独判断
        const edelta = this.shouldConsume() ? this.edelta() : this.delta();

        // 检测目标
        this.retargetTimer += edelta;
        print(this.efficiency + " " + this.retargetTimer);
        if (this.retargetTimer >= this.block.retargetTime) {
            this.retargetTimer = 0;

            const range = this.block.range;
            const candidates = [];
            Groups.bullet.intersect(
                this.x - range, this.y - range, range * 2, range * 2,
                new JavaAdapter(Cons, {
                    get: function (b) {
                        if (b.team != this.team && b.type.hittable) {
                            candidates.push(b);
                        }
                    }
                })
            );
            print(candidates);
            // 清除失效目标
            if (this.target != null && !this.target.isAdded()) {
                this.target = null;
            }
            // 选择伤害最高的子弹
            let best = null;
            let bestDamage = 0;
            for (let i = 0; i < candidates.length; i++) {
                const d = candidates[i].damage;
                if (d > bestDamage) {
                    bestDamage = d;
                    best = candidates[i];
                }
            }
            this.target = best;
        }


        // 冷却处理
        if (this.coolant != null && this.reloadCounter < this.block.reload) {
            this.updateCooling();
        }

        // 瞄准并射击
        if (this.target != null
            && this.target.within(this, this.block.range)
            && this.target.team != this.team
            && this.target.type != null
            && this.target.type.hittable) {

            const dest = Angles.angle(this.x, this.y, this.target.x, this.target.y);
            this.rotation = Angles.moveToward(this.rotation, dest, this.block.rotateSpeed * edelta);
            this.reloadCounter += edelta;

            if (Angles.within(this.rotation, dest, this.block.shootCone)
                && this.reloadCounter >= this.block.reload) {

                const realDamage = this.block.bulletDamage * Vars.state.rules.blockDamage(this.team);

                // 获取目标周围所有敌方子弹
                var hitList = [];
                Groups.bullet.intersect(
                    this.target.x - splashRadius,
                    this.target.y - splashRadius,
                    splashRadius * 2,
                    splashRadius * 2,
                    new JavaAdapter(Cons, {
                        get: function (b) {
                            if (b.team != this.team && b.type.hittable) {
                                hitList.push(b);
                            }
                        }
                    })
                );
                // 对每颗子弹造成伤害
                for (let i = 0; i < hitList.length; i++) {
                    const b = hitList[i];
                    let dmg = realDamage;

                    if (splashFalloff) {
                        const dst = Mathf.dst(b.x, b.y, this.target.x, this.target.y);
                        const falloff = Math.max(0, 1 - (dst / splashRadius) * fallOffMultiplier);
                        dmg = realDamage * falloff;
                    }
                    if (dmg <= 0 || b.within(this.target.x, this.target.y, splashRadius + 1) == false) continue;

                    if (b.damage > dmg) {
                        b.damage -= dmg;
                    } else {
                        b.remove();
                    }
                    if (effectOnEachTarget) this.block.hitEffect.at(b.x, b.y, this.block.color);
                }

                // 特效
                Tmp.v1.trns(this.rotation, this.block.shootLength);
                this.block.beamEffect.at(
                    this.x + Tmp.v1.x, this.y + Tmp.v1.y,
                    this.rotation, this.block.color,
                    new Vec2().set(this.target.x, this.target.y)
                );
                this.block.shootEffect.at(this.x + Tmp.v1.x, this.y + Tmp.v1.y, this.rotation, this.block.color);
                this.block.hitEffect.at(this.target.x, this.target.y);
                this.block.shootSound.at(this.x + Tmp.v1.x, this.y + Tmp.v1.y, Mathf.random(0.9, 1.1));

                this.reloadCounter = 0;
            }
        }
    },

    shouldConsume() {
        return this.super$shouldConsume() && this.target != null;
        // return false;
    },
}, 消去));

exports.消去 = 消去;