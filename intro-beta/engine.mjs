import {adaptDemo6Bundle} from './demo6-runtime-patches.mjs?v=r117';
/* Reuse the exact Babylon runtime already shipped with Demo 6 (9.38.0),
 * and expose its director without mounting the standalone shell. */
export async function loadEngine(){
 const origin=new URL('../demo-6/assets/index-CU2YU7Vm.js',location.href);
 const asset=path=>{const u=new URL(path,origin);u.searchParams.set('v','r13');return u.href;};
 const versioned=asset(origin.href);
 const r=await fetch(versioned);if(!r.ok)throw Error('Motore della Demo 6 non disponibile');
 const raw=await r.text();
 let s,continuationOk=true;
 try{s=await adaptDemo6Bundle(raw);}catch(error){
  continuationOk=false;s=raw;console.warn("La continuazione non è disponibile; il prologo resta giocabile.",error);
 }
 const mount='(0,f.createRoot)(document.getElementById(`root`)).render((0,$$.jsx)(het,{}));';
 if(!s.includes(mount)||s.indexOf(mount)!==s.lastIndexOf(mount))throw Error('Versione del motore non riconosciuta');
 s=s.replace(mount,()=>'export const IntroBabylon={Engine:_0,Scene:Fc,FreeCamera:q1,Plane:Os,Vector3:M,Matrix:N,Color3:F,Color4:Ue,Mesh:G,VertexData:ql,MeshBuilder:W_,TransformNode:xl,StandardMaterial:U0,Texture:K,DynamicTexture:q0,HemisphericLight:Xy,DirectionalLight:_8,PointLight:PT,Demo6:'+(continuationOk?'{Stage:set,Director:oet,Audio:$$e}':'null')+'};');
 s=s.replace('from"./rolldown-runtime-BLXQ4ufn.js"','from'+JSON.stringify(asset('./rolldown-runtime-BLXQ4ufn.js')));
 s=s.replace(/import\((["'`])(\.\/[^\s"'`]+)\1\)/g,(_,q,p)=>'import('+JSON.stringify(asset(p))+')');
 s=s.replaceAll('import.meta.url',JSON.stringify(origin.href));
 const url=URL.createObjectURL(new Blob([s],{type:'text/javascript'}));
 const map=document.createElement('script');map.type='importmap';map.textContent=JSON.stringify({imports:{[origin.href]:url,[versioned]:url}});
 document.head.append(map);
 const m=await import(url);
 if(m.IntroBabylon?.Engine.Version!=='9.38.0')throw Error('Versione Babylon inattesa');
 return m.IntroBabylon;
}
