/* Reuse the exact Babylon runtime already shipped with Demo 6 (9.38.0),
 * without mounting Demo 6 or modifying any existing file. */
export async function loadEngine(){
 const origin=new URL('../demo-6/assets/index-CU2YU7Vm.js',location.href);
 const r=await fetch(origin);if(!r.ok)throw Error('Motore della Demo 6 non disponibile');
 let s=await r.text();
 const mount='(0,f.createRoot)(document.getElementById(`root`)).render((0,$$.jsx)(het,{}));';
 if(!s.includes(mount)||s.indexOf(mount)!==s.lastIndexOf(mount))throw Error('Versione del motore non riconosciuta');
 s=s.replace(mount,'export const IntroBabylon={Engine:_0,Scene:Fc,FreeCamera:q1,Vector3:M,Matrix:N,Color3:F,Color4:Ue,Mesh:G,VertexData:ql,MeshBuilder:W_,TransformNode:xl,StandardMaterial:U0,Texture:K,DynamicTexture:q0,HemisphericLight:Xy,DirectionalLight:_8,PointLight:PT};');
 s=s.replace('from"./rolldown-runtime-BLXQ4ufn.js"','from'+JSON.stringify(new URL('./rolldown-runtime-BLXQ4ufn.js',origin).href));
 s=s.replace(/import\((["'`])(\.\/[^\s"'`]+)\1\)/g,(_,q,p)=>'import('+JSON.stringify(new URL(p,origin).href)+')');
 s=s.replaceAll('import.meta.url',JSON.stringify(origin.href));
 const url=URL.createObjectURL(new Blob([s],{type:'text/javascript'}));
 const map=document.createElement('script');map.type='importmap';map.textContent=JSON.stringify({imports:{[origin.href]:url}});
 document.head.append(map);
 const m=await import(url);
 if(m.IntroBabylon?.Engine.Version!=='9.38.0')throw Error('Versione Babylon inattesa');
 return m.IntroBabylon;
}
