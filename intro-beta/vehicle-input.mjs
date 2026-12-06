export function createVehicleInput(){
 let down=false,armed=false,reversing=false,up=false;
 return {
  reset(){down=armed=reversing=up=false;},
  get reverseArmed(){return armed;},
  sample({x=0,y=0,gas=false,extraBrake=false},speed){
   const stopped=Math.abs(speed)<.075;
   const brake=extraBrake||y<-(down?.26:.43),exitTap=y>.57&&!up;
   up=y>.57;
   if(brake&&!down){
    reversing=!extraBrake&&stopped&&armed&&!gas;
    armed=false;
   }else if(!brake&&down){
    armed=!reversing&&stopped&&!gas;
    reversing=false;
   }
   if(gas&&!brake){armed=false;reversing=false;}
   down=brake;
   return {x,y:brake&&reversing?-1:gas&&!brake?1:0,brake:brake&&!reversing,exitTap};
  }
 };
}
