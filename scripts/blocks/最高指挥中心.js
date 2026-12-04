const myitems = require("SFitems");

let range = 520; //俩圆半径，炮塔射程
const turretZ = extend(ItemTurret, "怨灵Z", {});
const core = extend(CoreBlock, "最高指挥中心", {
	drawPlace(x, y, rotation, valid) {
		this.super$drawPlace(x, y, rotation, valid);
		Drawf.dashCircle(x * 8 + this.offset, y * 8 + this.offset, range, Pal.accent);
	}
});

core.buildType = prov(() => {
	const p = new BuildPayload(turretZ, Team.derelict);
	return extend(CoreBlock.CoreBuild, core, {
		updateTile() {
			this.super$updateTile();
			if (p.build.team != this.team) {
				p.build.team = this.team;
			}
			p.update(null, this);
			if (p.build.acceptItem(this, myitems.裂位能) && this.team.core().items.get(myitems.裂位能) >= 1) {
				p.build.handleItem(this, myitems.裂位能);
				this.team.core().items.remove(myitems.裂位能, 1);
			}

			p.set(this.x, this.y, p.build.payloadRotation || 0);
		},
		draw() {
			this.super$draw();
			p.draw();
		},
		drawSelect() {
			this.super$drawSelect();
			Drawf.dashCircle(this.x, this.y, range, Pal.accent);
		},
		handleDamage(D) {
			if (D <= this.block.armor) {
				return D * 0.05;
			} else if (D <= 6000) {
				return Math.max(D - this.block.armor, D * 0.05);
			} else {
				return (6000 + Math.pow((D - 6000), 3 / 4) - this.block.armor)
			}
		}
	});
});