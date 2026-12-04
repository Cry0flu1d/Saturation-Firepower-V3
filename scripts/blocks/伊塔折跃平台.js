let count = 0;
const etaPlatform = extend(UnitCargoLoader, "伊塔折跃平台", {
    canPlaceOn(tile, team, rotation) {
        return this.super$canPlaceOn(tile, team, rotation) && count < 6;
    },
    blockChanged(tile){
        this.super$blockChanged(tile);
        count++
    },
    drawPlace(x ,y ,rotation, valid) {
        this.super$drawPlace(x, y, rotation, valid);
        if(Vars.world.tile(x, y) != null) {
            if (!this.canPlaceOn(Vars.world.tile(x, y), Vars.player.team(), rotation) && count >= 6) {
                this.drawPlaceText(Core.bundle.get("bar.buildCountCap"), x, y, valid);
            }
        }
        x *= Vars.tilesize;
        y *= Vars.tilesize;
    },
});

etaPlatform.buildType = prov(()=>{
    return extend(UnitCargoLoader.UnitTransportSourceBuild,etaPlatform,{
        remove(){
            count--
            this.super$remove();
        }
    });
})