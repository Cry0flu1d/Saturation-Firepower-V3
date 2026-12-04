function newWall(name) {
	exports[name] = (() => {
		let myWall = extend(Wall, name, {});
		return myWall;
	})();
}

newWall("铜铅合金墙");
newWall("大铜铅合金墙");
const 硅钢墙 = extend(Battery, "硅钢墙", {});
const 大型硅钢墙 = extend(Battery, "大型硅钢墙", {});
newWall("浮墙");
newWall("大型浮墙");
newWall("波能墙");
newWall("大型波能墙");
newWall("镄墙");
newWall("大镄墙");
const 大型镄门 = extend(AutoDoor, "大型镄门", {});
newWall("莱普合金墙");
newWall("大莱普合金墙");
newWall("基础收容块");
newWall("裂位收容块");
newWall("装甲收容块");
newWall("泰勒合金储存块");