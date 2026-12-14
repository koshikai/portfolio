import * as T from "three";

export type AtlasChapter = "works" | "operate" | "research" | null;

export function mountAtlasScene(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setClearColor(0x000000, 0);
  const scene = new T.Scene();
  scene.add(new T.HemisphereLight(0xfff0da, 0x849597, 2.4));
  const sun = new T.DirectionalLight(0xfff5e0, 2.55);
  sun.position.set(-4, 9, 4);
  scene.add(sun);
  const edge = new T.DirectionalLight(0xc2def5, 1.1);
  edge.position.set(4, 3, -5);
  scene.add(edge);
  const camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 70);
  camera.position.set(8.3, 8.6, 11);
  camera.lookAt(0, 1.2, 0);
  const tower = new T.Group();
  scene.add(tower);
  const material = (color: number, metalness = .08, roughness = .55) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const porcelain = material(0xe0d7c7);
  const metal = material(0x363c3d, .44, .39);
  const ink = material(0x272b2a);
  const dim = material(0x7a8180, .25);
  const hot = material(0xee583a, .12, .31);
  const active = material(0xee583a, .12, .32);
  const wire = new T.LineBasicMaterial({ color: 0x725b50, transparent: true, opacity: .36 });
  const meshCache = new Map<string, T.BoxGeometry>();
  function box(root: T.Object3D, size: number[], pos: number[], mat: T.Material) {
    const key = size.join(",");
    const g = meshCache.get(key) ?? new T.BoxGeometry(...size as [number, number, number]);
    meshCache.set(key, g);
    const obj = new T.Mesh(g, mat);
    obj.position.set(...pos as [number, number, number]);
    root.add(obj);
    return obj;
  }
  function rod(root: T.Object3D, start: number[], end: number[], radius: number, mat: T.Material) {
    const a = new T.Vector3(...start as [number, number, number]);
    const b = new T.Vector3(...end as [number, number, number]);
    const dx = b.clone().sub(a);
    const obj = new T.Mesh(new T.CylinderGeometry(radius, radius, dx.length(), 7), mat);
    obj.position.copy(a).lerp(b, .5);
    obj.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dx.normalize());
    root.add(obj);
  }
  function point(root: T.Object3D, pos: number[], r: number, mat: T.Material) {
    const obj = new T.Mesh(new T.SphereGeometry(r, 12, 8), mat);
    obj.position.set(...pos as [number, number, number]);
    root.add(obj);
  }
  const bottom = new T.Group(), server = new T.Group(), web = new T.Group();
  tower.add(bottom, server, web);
  box(bottom, [4.8,.13,3.25], [0,0,0], metal);
  box(bottom, [4.72,.07,3.17], [0,.1,0], porcelain);
  for (let i=0;i<14;i++) box(bottom,[.009,.009,2.95],[(i-6.5)*.32,.143,0],dim);
  for (let i=0;i<9;i++) box(bottom,[4.4,.009,.009],[0,.143,(i-4)*.33],dim);
  const nodes = [[-1.9,-1],[-.62,-1.06],[.52,-.82],[1.81,-1.01],[-1.57,.32],[-.5,.23],[.62,.63],[1.83,.52],[-1.32,1.12],[.28,1.26],[1.64,1.26]];
  const p = ([x,z]: number[]) => [x,.23,z];
  const links = [[0,1],[1,2],[2,3],[0,4],[1,5],[2,6],[3,7],[4,5],[5,6],[6,7],[4,8],[5,8],[5,9],[6,9],[7,10],[9,10],[8,9]];
  links.forEach(([a,b],i)=> rod(bottom,p(nodes[a]),p(nodes[b]),i===4||i===8||i===13?.033:.018,i===4||i===8||i===13?active:metal));
  nodes.forEach((n,i)=>point(bottom,p(n),i===5?.125:.084,i===5?active:i%3===1?porcelain:ink));
  for (let rack=0;rack<2;rack++) {
    const h=rack*.24;
    box(server,[4.12,.22,2.72],[0,h,0],metal);
    box(server,[4.1,.15,.035],[0,h,1.37],rack?porcelain:ink);
    box(server,[.68,.065,.026],[-1.52,h,1.4],rack?metal:dim);
    for(let i=0;i<19;i++) box(server,[.037,.098,.035],[-.75+i*.093,h,1.4],rack?metal:dim);
    for(let i=0;i<4;i++) box(server,[.029,.03,.03],[1.35+i*.13,h,1.4],i===0?active:dim);
    for(let i=0;i<11;i++) box(server,[.04,.1,.09],[2.073,h,-1+i*.2],dim);
  }
  box(server,[4,.03,2.66],[0,.37,0],porcelain);
  for(let i=0;i<12;i++) box(server,[.1,.03,1.15],[-1.63+i*.132,.4,-.42],metal);
  box(server,[1.35,.065,1.08],[.83,.41,.12],ink);
  for(let i=0;i<8;i++) for (const side of [-1,1]) box(server,[.04,.014,.155],[.33+i*.143,.45,.12+side*.49],dim);
  box(server,[.74,.022,.51],[.83,.45,.12],metal);
  box(server,[.1,.02,.1],[.83,.469,.12],active);
  box(web,[4.65,.14,3.02],[0,0,0],metal);
  box(web,[4.57,.045,2.94],[0,.092,0],porcelain);
  box(web,[4.54,.02,.38],[0,.125,-1.26],ink);
  box(web,[.9,.018,2.49],[-1.8,.126,.19],ink);
  [0,1,2].forEach(i=>point(web,[-2+i*.15,.157,-1.25],.046,i===0?active:porcelain));
  for(let i=0;i<5;i++) box(web,[.48-i*.047,.017,.053],[-1.82,.154,-.73+i*.27],dim);
  box(web,[1.1,.025,.104],[-.54,.14,-.78],ink);
  box(web,[.64,.018,.047],[-.74,.143,-.59],dim);
  box(web,[.58,.028,.25],[1.64,.146,-.7],active);
  box(web,[2.98,.022,1.56],[.61,.13,.51],metal);
  for(let i=0;i<10;i++) box(web,[.012,.01,1.38],[-.72+i*.295,.15,.51],dim);
  for(let i=0;i<5;i++) box(web,[2.75,.01,.012],[.61,.151,-.12+i*.31],dim);
  const plot = [[-.72,.93],[-.25,.59],[.13,.68],[.57,.27],[.98,.38],[1.46,-.09],[1.98,.03]];
  plot.slice(1).forEach(([x,z],i)=>rod(web,[plot[i][0],.173,plot[i][1]],[x,.173,z],.027,active));
  plot.forEach(([x,z])=>point(web,[x,.177,z],.045,porcelain));

  // Translucent world-space guide wires maintain the technical-diagram silhouette.
  for (const [x,z] of [[-2,-1.17],[2,-1.17],[-2,1.18],[2,1.18]]) {
    const guide = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(x,-.1,z),new T.Vector3(x,3.9,z)]),wire);
    tower.add(guide);
  }
  const signalMat = new T.MeshBasicMaterial({color:0xff5d34,transparent:true,depthWrite:false});
  const signal = new T.Mesh(new T.SphereGeometry(.105,12,8),signalMat);
  signal.visible=false;
  tower.add(signal);
  const ground = document.createElement("canvas");
  ground.width=ground.height=128;
  const ctx = ground.getContext("2d");
  if (ctx) {
    const grad=ctx.createRadialGradient(64,64,2,64,64,64);
    grad.addColorStop(0,"rgba(22,18,13,.36)");grad.addColorStop(1,"rgba(22,18,13,0)");
    ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
  }
  const texture = new T.CanvasTexture(ground);
  const shadow = new T.Mesh(new T.PlaneGeometry(7.4,5.9), new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2;shadow.position.y=-.18;scene.add(shadow);

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let frame=0, stopped=false, visible=true, playing=true, phaseStart=performance.now(), frozenAt=phaseStart, px=0,py=0,targetX=0,targetY=0;
  let chapter: AtlasChapter = null;
  const settle = (a:number,b:number)=>Math.abs(a-b)<.002?b:a+(b-a)*.14;
  function render(now:number) {
    frame=0;
    if(stopped || !visible)return;
    const t=motion.matches?1:T.MathUtils.clamp(((playing?now:frozenAt)-phaseStart)/1680,0,1);
    const ease = 1-Math.pow(1-t,3);
    px=motion.matches?0:settle(px,targetX);py=motion.matches?0:settle(py,targetY);
    tower.rotation.set(py*.19,(1-ease)*-.8+px*.46,0);
    const phases = [[bottom,0,"research"],[server,1.52,"operate"],[web,3.19,"works"]] as const;
    let moving=false;
    for(const [i,[group,h,name]] of phases.entries()){
      const local=1-Math.pow(1-T.MathUtils.clamp((t-i*.12)/.57,0,1),3);
      const y=h-(1-local)*(.73+h*.53)+(chapter===name?.16:0);
      group.position.y=t<1?y:motion.matches?y:settle(group.position.y,y);
      group.position.x=(1-local)*(i%2===0?-.52:.55);
      group.rotation.y=(1-local)*(i%2===0?.44:-.72);
      moving ||= group.position.y!==y;
    }
    const pulse=T.MathUtils.clamp((t-.64)/.35,0,1);
    signal.visible=pulse>0&&pulse<1;
    signal.position.set(1.76+.58*Math.sin(pulse*Math.PI),.15+pulse*3.35,1.11+.24*Math.sin(pulse*Math.PI));
    signalMat.opacity=Math.sin(Math.PI*pulse);
    signal.scale.setScalar(.65+Math.sin(Math.PI*pulse)*.65);
    active.emissive.setHex(0xf54c28);
    active.emissiveIntensity=(chapter?.28:.09)+.48*Math.sin(Math.PI*pulse);
    renderer.render(scene,camera);
    if(playing&&t<1||moving||px!==targetX&&!motion.matches||py!==targetY&&!motion.matches) schedule();
  }
  function schedule(){ if(!stopped&&visible&&!frame) frame=requestAnimationFrame(render); }
  const resize = () => {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,w<550?1.45:1.7));
    renderer.setSize(w,h,false);
    const aspect=w/h, half=Math.max(3.10,3.63/aspect);
    Object.assign(camera,{left:-half*aspect,right:half*aspect,top:half,bottom:-half});
    camera.updateProjectionMatrix();
    schedule();
  };
  function preference(){targetX=targetY=0;phaseStart=-Infinity;schedule();}
  const ro=new ResizeObserver(resize);
  ro.observe(canvas);
  motion.addEventListener("change",preference);
  resize();

  // Swap colors, not model content or node topology, with the site theme.
  return {
    setTheme(dark:boolean){
      porcelain.color.setHex(dark?0xb8b5a7:0xe0d7c7);
      ink.color.setHex(dark?0x3c403e:0x272b2a);
      metal.color.setHex(dark?0x505a5b:0x363c3d);
      hot.color.setHex(dark?0xff8267:0xe34a2d);
      active.color.copy(hot.color);
      wire.color.setHex(dark?0xc4ad93:0x725b50);
      schedule();
    },
    setChapter(value:AtlasChapter){chapter=value;schedule();},
    setActive(value:boolean){visible=value;if(value)schedule();},
    setPlaying(value:boolean){
      if (value === playing) return;
      const now = performance.now();
      if (value) phaseStart += now - frozenAt;
      else frozenAt = now;
      playing = value;
      schedule();
    },
    replay(){if(!motion.matches){playing=true;phaseStart=performance.now();schedule();}},
    rotate(deltaX:number,deltaY:number){
      if(motion.matches)return;
      targetX=T.MathUtils.clamp(targetX+deltaX/90,-2.1,2.1);
      targetY=T.MathUtils.clamp(targetY+deltaY/140,-.95,.95);
      schedule();
    },
    reset(){targetX=targetY=0;schedule();},
    dispose(){
      stopped=true;cancelAnimationFrame(frame);
      ro.disconnect();
      motion.removeEventListener("change",preference);
      const geometries=new Set<T.BufferGeometry>();
      const materials=new Set<T.Material>();
      scene.traverse((obj)=>{
        if(obj instanceof T.Mesh||obj instanceof T.Line){
          geometries.add(obj.geometry);
          const list=Array.isArray(obj.material)?obj.material:[obj.material];
          list.forEach(m=>materials.add(m));
        }
      });
      geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());
      hot.dispose();texture.dispose();renderer.dispose();
    },
  };
}
