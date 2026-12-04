const SFStatusEffects = require("base/status");

const etaPulse = new MultiEffect(
	extend(WaveEffect, {
		interp: Interp.circleOut,
		lifetime: 60,
		sizeFrom: 0,
		sizeTo: 120,
		strokeFrom: 6,
		strokeTo: 0,
		colorFrom: Color.valueOf("FEEBB3A8"),
		colorTo: Color.valueOf("FEEBB3")
	}),
	extend(WaveEffect, {
		interp: Interp.circleOut,
		startDelay: 15,
		lifetime: 60,
		sizeFrom: 0,
		sizeTo: 120,
		strokeFrom: 6,
		strokeTo: 0,
		colorFrom: Color.valueOf("FEEBB3A8"),
		colorTo: Color.valueOf("FEEBB3")
	}),
	extend(WaveEffect, {
		interp: Interp.circleOut,
		startDelay: 30,
		lifetime: 60,
		sizeFrom: 0,
		sizeTo: 120,
		strokeFrom: 6,
		strokeTo: 0,
		colorFrom: Color.valueOf("FEEBB3A8"),
		colorTo: Color.valueOf("FEEBB3")
	}),
);

const jumpEscapeAbility = extend(Ability, {
	display: false,
	death(unit) {
		Fx.unitDespawn.at(unit.x, unit.y, unit.rotation, unit.team.color, unit);
	}
});
const etaRegenAbility = extend(RegenAbility, {
	percentAmount: 0.05,
	localized() {
		return Core.bundle.get("ability.regen");
	},
	addStats(t) {
		this.super$addStats(t);
		t.row();
		t.add(Core.bundle.get("ability.regen.description")).wrap().width(350);
	}
});

const etaBoosterAbility = extend(StatusFieldAbility, SFStatusEffects.内核加速, 720, 1800, 200, {
	applyEffect: extend(WaveEffect, {
		interp: Interp.circleOut,
		lifetime: 60,
		sizeFrom: 0,
		sizeTo: 40,
		strokeFrom: 4,
		strokeTo: 0,
		colorFrom: Color.valueOf("FEEBB3A8"),
		colorTo: Color.valueOf("FEEBB3")
	}),
	"activeEffect": etaPulse,
	localized() {
		return Core.bundle.get("ability.statusfield");
	}
});



let 伊塔 = extend(UnitType, "伊塔", {});
伊塔.constructor = () => extend(BuildingTetherPayloadUnit, {});
伊塔.abilities.addAll(jumpEscapeAbility, etaRegenAbility,
	new ForceFieldAbility(72, 7.2, 4000, 400, 4, 0),
	etaBoosterAbility);