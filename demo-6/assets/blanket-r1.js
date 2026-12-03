// Leave the unmade surface intact; tuck the hanging fold over the foot-side edge,
// clear of Evy's seated silhouette. This changes neither bed nor character.
export function buildBedroomWithClearDuvet(buildBedroom){
 return (stage, deps)=>{
  buildBedroom(stage,deps);
  const fold=stage.scene.getMeshByName('LivedIn_MussedDuvetEdge');
  if(!fold)throw Error('Bedroom duvet fold not found');
  fold.position.x=-2.29;
  fold.position.z=1.551;
  fold.scaling.x=.38;
 };
}
