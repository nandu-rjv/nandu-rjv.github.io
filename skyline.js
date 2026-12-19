import * as T from './three.module.min.js';
export function create(base,lost){
 const canvas=document.createElement('canvas');canvas.className='city-gl';canvas.setAttribute('aria-hidden','true');
 const mobile=matchMedia('(max-width:760px)').matches;
 const r=new T.WebGLRenderer({canvas,antialias:!mobile,powerPreference:'low-power'});
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(56,1,.4,550);
 scene.background=new T.Color(0x101e39);scene.fog=new T.FogExp2(0x21365b,.009);
 const key=new T.DirectionalLight(0xb9d7ff,2.2);key.position.set(-30,48,20);
 scene.add(key,new T.HemisphereLight(0xc2dfff,0x151b31,1.3));
 let seed=398;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const geo=new T.BoxGeometry(),o=new T.Object3D(),mats=[],tex=[];
 function batch(mat,boxes){
 const mesh=new T.InstancedMesh(geo,mat,boxes.length);mats.push(mat);
 boxes.forEach(([x,y,z,w,h,d,c],i)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);if(c)mesh.setColorAt(i,new T.Color(c))});scene.add(mesh)}
 const glass=[],lights=[],baseBoxes=[],gold=0xe3b879,ice=0x89caff;
 const surface=color=>new T.MeshStandardMaterial({color,metalness:.38,roughness:.46});
 // Facade atlas with five light temperatures and dark mullions.
 const tile=document.createElement('canvas');tile.width=128;tile.height=256;
 const g=tile.getContext('2d');g.fillStyle='#101d32';g.fillRect(0,0,128,256);
 for(let y=0;y<32;y++)for(let x=0;x<12;x++){
 let t=rnd();g.fillStyle=t<.045?'#ffe2ac':t<.14?'#7faadc':t<.4?'#334e70':'#1b304e';g.fillRect(1+x*10.65,y*8+1,9,5)}
 const map=new T.CanvasTexture(tile);map.colorSpace=T.SRGBColorSpace;tex.push(map);
 for(let j=0;j<32;j++)for(let side of [-1,1])for(let k=0;k<(mobile?3:5);k++){
 const x=side*(22+k*20+3*rnd()),z=32-j*21,w=11+rnd()*7,d=12+6*rnd(),h=9+rnd()**2*64+k*3;
 glass.push([x,h/2,z,w,h,d]);baseBoxes.push([x,h+.35,z,w+.25,.7,d+.25],[x,h+1,z,w*.62,1.5,d*.65]);
 const tone=rnd()<.32?gold:ice;
 if(rnd()<.48){lights.push([x,h-.4,z+d/2,w,.21,.17,tone],[x-side*w/2,h-.4,z,.18,.21,d,tone]);if(h>42)lights.push([x,h+4,z,.14,7,.14,tone])}
 if(rnd()<.23)lights.push([x-side*w/2,h*.5,z+d/2,.17,h,.17,tone]);
 }
 for(let side of [-1,1]){for(let x of [1,9,11])lights.push([side*x,.12,-292,.1,.06,668,x===9?gold:ice]);
 for(let i=0;i<156;i++){const z=30-i*4.2;lights.push([side*5,.14,z,.09,.04,1.8,0x8ebcde]);if(i%3===0)lights.push([side*(2+6*rnd()),.23,z,.22,.17,rnd()*3+1,side>0?ice:gold])}}
 baseBoxes.push([0,-.4,-289,320,.8,680]);
 batch(surface(0x19283e),baseBoxes);batch(new T.MeshStandardMaterial({map,metalness:.22,roughness:.5,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.42}),glass);batch(new T.MeshBasicMaterial(),lights);
 const sky=new T.Mesh(new T.SphereGeometry(460,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;void main(){vec3 d=normalize(v);float h=max(0.,d.y);vec3 c=mix(vec3(.01,.025,.06),vec3(.22,.38,.60),exp(-h*6.));c+=vec3(.56,.33,.12)*exp(-length(d.xy-vec2(.02,.05))*10.);gl_FragColor=vec4(c,1.);}'}));scene.add(sky);
 let last=0,angle=0;
 function draw(p,a){last=p;angle=a;
 const z=20-p*430,x=4*Math.sin(10*p)+a*8,y=25+9*Math.cos(p*11)+7*Math.sin(p*4);
 cam.position.set(x,y,z);cam.lookAt(0,y-9-3*Math.cos(p*7),z-58);sky.position.copy(cam.position);
 r.render(scene,cam);canvas.classList.add('ready')}
 function size(){let w=base.clientWidth,h=base.clientHeight;if(!w||!h)return;r.setPixelRatio(Math.min(devicePixelRatio,mobile?1:1.4));r.setSize(w,h,false);cam.aspect=w/h;cam.setViewOffset(w,h,w<720?0:-w*.14,w<641?h*.13:0,w,h);cam.updateProjectionMatrix();draw(last,angle)}
 base.after(canvas);const ro=new ResizeObserver(size);ro.observe(base);size();
 canvas.addEventListener('webglcontextlost',lost);
 return {draw,dispose(){canvas.removeEventListener('webglcontextlost',lost);ro.disconnect();scene.children.forEach(n=>{if(n.isInstancedMesh)n.dispose()});[geo,...mats,...tex,sky.geometry,sky.material].forEach(x=>x.dispose());r.dispose();canvas.remove()}}
}
