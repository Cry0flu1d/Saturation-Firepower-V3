function randomPointInHitbox(unit) {
	let radius = Math.max(unit.hitSize / 2, 0);
	let r = Math.sqrt(Math.random()) * radius;
	let angle = Math.random() * Math.PI * 2;
	let x = unit.x + Math.cos(angle) * r;
	let y = unit.y + Math.sin(angle) * r;
	return {
		x: x,
		y: y
	};
}

const 内核加速 = extend(StatusEffect, "内核加速", {});

const 纳米瘟疫 = extend(StatusEffect, "纳米瘟疫", {
	update(unit, time) {
		this.super$update(unit, time);
		Core.app.post(() => {
			if (unit.dead) {
				if (unit.hitSize > 80) {
					Object.assign(new WrapEffect(Fx.titanExplosionLarge, Color.valueOf("98FFA9"), 60), {}).at(unit.x, unit.y)
					Object.assign(new WrapEffect(Fx.titanSmokeLarge, Color.valueOf("98FFA9"), 60), {}).at(unit.x, unit.y)
				} else if (unit.hitSize > 30 && unit.hitSize < 80) {
					Object.assign(new WrapEffect(Fx.titanExplosion, Color.valueOf("98FFA9"), 60), {}).at(unit.x, unit.y)
					Object.assign(new WrapEffect(Fx.titanSmoke, Color.valueOf("98FFA9"), 60), {}).at(unit.x, unit.y)
				} else {
					Object.assign(new WrapEffect(Fx.titanExplosionSmall, Color.valueOf("98FFA9"), 60), {}).at(unit.x, unit.y)
					Object.assign(new WrapEffect(Fx.titanSmokeSmall, Color.valueOf("98FFA9"), 60), {}).at(unit.x, unit.y)
				}
				Units.nearby(unit.team, unit.x, unit.y, unit.hitSize + 36, nearby => {
					nearby.apply(纳米瘟疫, 400);
					nearby.damagePierce(Math.floor(unit.maxHealth * 0.15));
				});
			}
		})
	},
});

const 碎甲 = extend(StatusEffect, "碎甲", {
	update(unit, entry) {
		this.super$update(unit, entry);
		let A = unit.type.armor - Math.max((Math.ceil(Math.pow(Math.max(unit.hitSize, 1), 1 / 2) + unit.type.armor * 0.03)), 3)
		if (unit.armor > A) {
			unit.armor = A
		}
	},
	onRemoved(unit) {
		unit.armor = unit.type.armor
	}
});

const 阳电 = extend(StatusEffect, "阳电", {
	init() {
		this.affinity(阴电, (unit, result, time) => {
			unit.damagePierce(this.transitionDamage);
			Object.assign(new WrapEffect(Fx.titanExplosionFrag, Color.valueOf("EFDDFF"), 60), {}).at(unit.x, unit.y)
			result.set(阴电, Math.min(time + result.time, 60));
		});
	}
});
const 阴电 = extend(StatusEffect, "阴电", {
	init() {
		this.affinity(阳电, (unit, result, time) => {
			unit.damagePierce(this.transitionDamage);
			Object.assign(new WrapEffect(Fx.titanExplosionFrag, Color.valueOf("FFEFB2"), 60), {}).at(unit.x, unit.y)
			result.set(阳电, Math.min(time + result.time, 60));
		});
	}
});
const 油蚀 = extend(StatusEffect, "油蚀", {
	init() {
		this.affinity(StatusEffects.burning, (unit, result, time) => {
			result.set(StatusEffects.burning, time + result.time);
		});
		this.affinity(StatusEffects.melting, (unit, result, time) => {
			result.set(StatusEffects.melting, time + result.time);
		});
		this.opposite(StatusEffects.wet, StatusEffects.freezing)
	},
});

const 崩溃 = extend(StatusEffect, "崩溃", {
	init() {
		this.affinity(余热, (unit, result) => {
			result.set(余热, result.time - 1);
		});
	},
	update(unit) {
		if (unit.shield > 100) {
			unit.damageContinuousPierce(this.damage * 2);
			unit.shield -= unit.shield * 0.0002* Time.delta;
		} else if (unit.shield <= 100) {
			unit.damageContinuousPierce(this.damage);
		}
		if (Mathf.chanceDelta(this.effectChance)) {
			let playerTeam = Vars.player ? Vars.player.team() : null;
			if (playerTeam != null && !unit.inFogTo(playerTeam)) {
				let pos = randomPointInHitbox(unit);
				this.effect.at(pos.x, pos.y);
			}
		}
	}
});

const 余热 = extend(StatusEffect, "余热", {
	init() {
		this.affinity(崩溃, (unit, result) => {
			unit.damagePierce(Math.max(this.transitionDamage + (unit.maxHealth + unit.health + unit.shield) * 0.001, this.transitionDamage));
			Object.assign(new WrapEffect(Fx.dynamicSpikes, Color.valueOf("F2FF9C"), 60), {}).at(unit.x, unit.y)
			result.set(余热, result.time - 1);
		});
	},
	update(unit) {
		unit.damageContinuousPierce((this.damage + (unit.health + unit.maxHealth) * 0.0001) * 0.9);
		unit.health -= (this.damage + unit.health * 0.0002) * 0.1* Time.delta;
		if (Mathf.chanceDelta(this.effectChance)) {
			let playerTeam = Vars.player ? Vars.player.team() : null;
			if (playerTeam != null && !unit.inFogTo(playerTeam)) {
				let pos = randomPointInHitbox(unit);
				this.effect.at(pos.x, pos.y);
			}
		}
	}
});

const 崩解 = extend(StatusEffect, "崩解", {
	update(unit, entry) {
		this.super$update(unit, entry);
		let AB = unit.type.armor - Math.max((unit.type.armor * 0.15), 10);
		if (unit.armor > AB) {
			unit.armor = AB
		};
		let ArmorMulti = Math.max(unit.type.armor / 36, 1);
		unit.health -= (this.damage * ArmorMulti + unit.health * 0.0002) * 0.1* Time.delta;
		if (Mathf.chanceDelta(this.effectChance)) {
			let playerTeam = Vars.player ? Vars.player.team() : null;
			if (playerTeam != null && !unit.inFogTo(playerTeam)) {
				let pos = randomPointInHitbox(unit);
				this.effect.at(pos.x, pos.y);
			}
		}
	},
	onRemoved(unit) {
		unit.armor = unit.type.armor
	}
});

const 虚化 = extend(StatusEffect, "虚化", {
	update(unit, time) {
		this.super$update(unit, time);
		if (unit.type.targetable && unit.type.hittable) {
			unit.type.targetable = false;
			unit.type.hittable = false;
		}
	},
	onRemoved(unit) {
		if (!unit.type.targetable && !unit.type.hittable) {
			unit.type.targetable = true;
			unit.type.hittable = true;
		}
	}
});

exports.内核加速 = 内核加速;
exports.纳米瘟疫 = 纳米瘟疫;
exports.碎甲 = 碎甲;
exports.油蚀 = 油蚀;
exports.阳电 = 阳电;
exports.阴电 = 阴电;
exports.崩溃 = 崩溃;
exports.余热 = 余热;
exports.崩解 = 崩解;
exports.虚化 = 虚化;