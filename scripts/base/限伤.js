const YL = extend(ItemTurret, "怨灵", {});

YL.buildType = prov(() => {
	return extend(ItemTurret.ItemTurretBuild, YL, {
		handleDamage(D) {
			if (D <= this.block.armor) {
				return D * 0.05;
			} else if (D <= 15000) {
				return Math.max(D - this.block.armor, D * 0.05);
			} else {
				return 15000 + Math.pow(D - 15000, 3 / 4) - this.block.armor;
			}
		}
	});
});

const YW = extend(PowerTurret, "余温", {});

YW.buildType = prov(() => {
	return extend(PowerTurret.PowerTurretBuild, YW, {
		handleDamage(D) {
			if (D <= this.block.armor) {
				return D * 0.05;
			} else if (D <= 20000) {
				return Math.max(D - this.block.armor, D * 0.05);
			} else {
				return 20000 + Math.pow(D - 20000, 3 / 4) - this.block.armor;
			}
		}
	});
});

const LD = extend(PowerTurret, "屠龙宝刀", {});

LD.buildType = prov(() => {
	return extend(PowerTurret.PowerTurretBuild, LD, {
		handleDamage(D) {
			if (D <= this.block.armor) {
				return D * 0.05;
			} else if (D <= 50000) {
				return Math.max(D - this.block.armor, D * 0.05);
			} else {
				return 50000 + Math.pow(D - 50000, 3 / 4) - this.block.armor;
			}
		}
	});
});