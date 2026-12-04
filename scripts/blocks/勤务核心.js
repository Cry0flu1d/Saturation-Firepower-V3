const powerProduction = 40;
const productionEfficiency = 1.0;

const 勤务核心 = extend(CoreBlock, "勤务核心", {

	hasPower: true,
	outputsPower: true,
	consumesPower: false,
	squareSprite: false,

	setStats() {
		this.super$setStats();
		this.stats.add(Stat.basePowerGeneration, powerProduction * 60, StatUnit.powerSecond);
	},
	setBars() {
		this.super$setBars();
		this.addBar("poweroutput", entity => new Bar(
			() => Core.bundle.format("bar.poweroutput", powerProduction * 60),
			() => Pal.powerBar,
			() => 1
		));
	},
});

勤务核心.buildType = () => extend(CoreBlock.CoreBuild, 勤务核心, {
	getPowerProduction() {
		return powerProduction * productionEfficiency;
	},
	handleDamage(D) {
		if (D <= this.block.armor) {
			return 0
		} else if (D <= 5000) {
			return (D - this.block.armor)
		} else {
			return (5000 + Math.pow((D - 5000), 3 / 4) - this.block.armor)
		}
	}
});