// Art-directed cutaway backing, separate from the playable room and its depth.
// Only visible where the camera sees beyond the geometry; no physics or overlay.
const schemes={
 home:{top:'#383a37',middle:'#454640',bottom:'#343632',lines:'#282a28',light:'#77786b',kind:'plaster'},
 cafe:{top:'#453a34',middle:'#51443a',bottom:'#322d29',lines:'#302823',light:'#807362',kind:'wood'},
 office:{top:'#41443d',middle:'#494d43',bottom:'#343a34',lines:'#2f342e',light:'#74796b',kind:'tile'},
 expert:{top:'#392b28',middle:'#4d3933',bottom:'#251f26',lines:'#282022',light:'#7f6553',kind:'wood'},
 hangar:{top:'#303443',middle:'#3a4150',bottom:'#202530',lines:'#1e2534',light:'#627483',kind:'metal'},
 cockpit:{top:'#252a36',middle:'#313b43',bottom:'#1a2330',lines:'#151e29',light:'#54727a',kind:'metal'},
 lair:{top:'#252431',middle:'#3a3444',bottom:'#1a202b',lines:'#161824',light:'#72617b',kind:'metal'}
};
function paint(ctx,w,h,style){
 const c=schemes[style],g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,c.top);g.addColorStop(.48,c.middle);g.addColorStop(1,c.bottom);ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 let seed=137;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 ctx.globalAlpha=.22;ctx.fillStyle=c.lines;
 if(c.kind==='wood'){for(let x=0;x<w;x+=22){ctx.fillRect(x,0,1.3,h);for(let i=0;i<60;i++)ctx.fillRect(x+r()*20,r()*h,.7,3+r()*24);}}
 else if(c.kind==='tile'){for(let y=0;y<h;y+=34)ctx.fillRect(0,y,w,1.4);for(let y=0;y<h;y+=34)for(let x=(y/34%2)*18;x<w;x+=36)ctx.fillRect(x,y,1,34);}
 else if(c.kind==='metal'){for(let x=-32;x<w+30;x+=52){ctx.fillRect(x,0,1.5,h);ctx.fillRect(x+4,0,.7,h);}for(let y=30;y<h;y+=43){ctx.fillRect(0,y,w,1.1);for(let x=3;x<w;x+=52)ctx.fillRect(x,y+3,2,2);}}
 else {for(let y=20;y<h;y+=33){ctx.fillRect(0,y,w,1);for(let x=(y/33%2)*14;x<w;x+=48)ctx.fillRect(x,y,1,33);}}
 for(let i=0;i<3400;i++){ctx.fillStyle=r()<.52?c.lines:c.light;ctx.globalAlpha=.045+r()*.115;ctx.fillRect(r()*w,r()*h,.5+r()*2,.4+r()*2)}
 ctx.globalAlpha=1;
 const v=ctx.createRadialGradient(w/2,h*.45,w*.22,w/2,h*.45,w*.74);v.addColorStop(0,'#00000000');v.addColorStop(1,'#00000035');ctx.fillStyle=v;ctx.fillRect(0,0,w,h);
}
export function createIndoorBackdrop(B,scene,camera,canvas){
 const mesh=B.MeshBuilder.CreatePlane('Fondale scenografico indoor',{size:1},scene);
 mesh.parent=camera;mesh.position.set(0,0,75);mesh.isPickable=false;
 const mat=new B.StandardMaterial('Fondale opaco indoor',scene);mat.disableLighting=true;mat.backFaceCulling=false;mat.specularColor=B.Color3.Black();mat.emissiveColor=B.Color3.White();mesh.material=mat;mesh.setEnabled(false);
 const textures=new Map();
 function update(kind,fov=camera.fov){
  if(!schemes[kind]){mesh.setEnabled(false);return;}
  if(!textures.has(kind)){const t=new B.DynamicTexture('Trama ambientale '+kind,{width:256,height:256},scene,false,B.Texture.NEAREST_SAMPLINGMODE);paint(t.getContext(),256,256,kind);t.update();textures.set(kind,t);}
  mat.diffuseTexture=textures.get(kind);
  const depth=Math.min(75,camera.maxZ-5),h=2*depth*Math.tan(Math.max(.45,fov)*.5)*1.12,aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);
  mesh.position.z=depth;mesh.scaling.set(h*Math.max(.35,aspect),h,1);mesh.setEnabled(true);
 }
 return {update,mesh};
}

const flatTextures=new Map();
export function paintIndoorMargin(ctx,w,h,kind){
 if(!schemes[kind])return;
 if(!flatTextures.has(kind)){const canvas=document.createElement('canvas');canvas.width=canvas.height=256;paint(canvas.getContext('2d'),256,256,kind);flatTextures.set(kind,canvas);}
 ctx.drawImage(flatTextures.get(kind),0,0,w,h);
}
