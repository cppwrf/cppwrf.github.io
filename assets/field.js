// From ortakkasa/astramax/assets/field.js, unchanged below this line.
/* The three studies are procedural drawings, not meteorological observations. */
window.createField = (canvas) => {
  'use strict';
  const gl = canvas.getContext('webgl2', {
    alpha: false, antialias: true, depth: true, powerPreference: 'low-power'
  });
  if (!gl) return;

  const source = `#version 300 es
  precision highp float;
  precision highp int;
  layout(location=0) in vec4 seed;
  layout(location=1) in vec4 path;
  uniform vec2 viewport;
  uniform vec2 tilt;
  uniform float t, pixel, scale, quality, fold;
  uniform int pass, mode;
  out vec3 light;
  const float tau = 6.28318530718;
  mat2 rot(float a) {float c=cos(a), s=sin(a); return mat2(c,s,-s,c);}
  float sq(float x) {return x*x;}
  float saturate(float x) {return clamp(x,0.,1.);}

  // The first harmonic opens each lobe, the second closes the overhand knot.
  // The frame is analytic to keep adjacent streamlines parallel at the crossings.
  vec3 knot(float u, float a, float r, float phase, out float glow) {
    float rad = .79 + .48*cos(3.*u);
    vec3 p = vec3(rad*cos(2.*u),rad*sin(2.*u), .52*sin(3.*u));
    vec3 v = normalize(vec3(2.*rad*vec2(-sin(2.*u),cos(2.*u))-1.44*sin(3.*u)*vec2(cos(2.*u),sin(2.*u)),1.56*cos(3.*u)));
    vec3 n = normalize(vec3(v.y, -v.x, 0.));
    vec3 b = cross(n,v);
    float wave = sin(3.*u+.44*t+phase);
    float angle = a+u+.23*t+.8*sin(2.*u-.36*t)+.2*wave;
    float ripples = .058*sin(a*5.+2.*u-.38*t)+.038*cos(a*3.-3.*u+.18*t);
    float radius = r*(.33+.04*wave+.085*sin(u+.31*t)+ripples);
    vec2 off = rot(u-.31*t) * vec2(cos(angle),.58*sin(angle));
    p += radius*(n*off.x + b*off.y);
    p += .054*sin(4.*u+phase+t*.26)*b;
    p.yz = rot(.41+.18*sin(.15*t)) * p.yz;
    p.xz = rot(.04+.25*sin(.21*t)) * p.xz;
    p.xy = rot(.68+.21*sin(.13*t)) * p.xy;
    glow = .39 + .61*sq(.5+.5*sin(3.*u+a*.7-.52*t));
    return p;
  }

  vec3 lift(vec3 p, float id) {
    p.xz = rot(tilt.x+fold*(1.6+id))*p.xz;
    p.yz = rot(tilt.y)*p.yz;
    p.xy = rot(fold*id*.83)*p.xy;
    return p * vec3(1.-fold*.52,1.-fold*.94,1.-fold*.65);
  }
  void projectPoint(vec3 p) {
    float persp = 5./(5.-p.z);
    gl_Position = vec4(p.xy*min(viewport.x,viewport.y)/viewport*scale*persp,-p.z*.16,1.);
  }
  void vortex(){
    bool thread = pass == 0;
    float u = thread ? float(gl_VertexID)/384.*tau : tau*fract(path.x+t*(.022+.01*path.y));
    float a = seed.x*tau;
    float r = .85+seed.y*.084 + pow(seed.y,16.)*(.66+seed.z);
    float phase = 0.;
    if (!thread) {
      r += (path.z-.5)*.15+pow(path.w,14.)*(1.+seed.w);
      phase = .29*(path.w-.5);
    }
    float emission;
    vec3 p = knot(u,a,r,phase,emission);
    p = lift(p,seed.x);
    float depth = saturate((p.z+1.18)*.43);
    float persp = 5./(5.-p.z);
    projectPoint(p);
    float heat = smoothstep(.1,.95,.5+.33*cos(u*3.+.3*t)+.32*sin(a+u*2.));
    vec3 base = mix(vec3(.04,.32,.45),vec3(.12,.79,.75),heat);
    base = mix(base,vec3(.75,.89,.89),smoothstep(.33,.86,seed.x+sin(u*3.+t*.26)*.38));
    if ((thread && seed.w>.987) || (!thread && seed.w>.89)) base = vec3(1.,.327,.12);
    float occlusion = .092+.15*depth+1.38*sq(depth);
    float power = emission * occlusion*(.42+.58*smoothstep(-.45,.55,cos(5.*u+.47*a-.45*t)));
    if(thread) {
      float flow = .23+.77*pow(.5+.5*sin(8.*u+11.*seed.z-t*1.6),3.);
      light = base*power*flow*(.12+.60*pow(seed.z,2.))*quality;
    } else {
      float size = .68+1.2*seed.z+1.9*pow(seed.z,24.);
      gl_PointSize = max(1.0, size*pixel*persp*(.48+.65*depth));
      light = base*power*(.28+1.25*sq(seed.z))*(.25+1.05*sin(path.y*3.14159));
      if(seed.w>.955) light *= 2.12;
    }
  }

  // A wave packet passing through five independent height surfaces.
  void strata() {
    bool line = pass == 0;
    int id = gl_InstanceID;
    int j = id % 98;
    float f = float(gl_VertexID)/144.;
    vec2 uv = j<65 ? vec2(f,float(j)/64.) : vec2(float(j-65)/32.,f);
    float h = float(id/98)*.25;
    if(!line) {
      h = floor(seed.z*5.)*.25;
      uv = vec2(fract(seed.x + t*(.043+.032*path.z)),seed.y);
    }
    vec2 s = uv*2.-1.;
    float freq = 3.3*s.y - 2.25*s.x + .57*t;
    float front = .33*sin(freq*.46)+.42*cos(3.*s.y+.24*t+1.61*h);
    float crest = exp(-5.*sq(s.x-front))*(.82+.18*cos(freq+s.x));
    float y = .52*crest+.078*sin(2.*freq+h)+.046*cos(6.*s.y+2.*s.x+t*.42)
             + .18*s.x + (h-.5)*.98 + .009;
    if (!line) y+=.013*(path.y-.5)+pow(path.x,7.)*.48;
    vec3 p = vec3(s.x*1.11,y,s.y*.95);
    p.xz = rot(-.69+.24*sin(t*.18))*p.xz;
    p.yz = rot(.49+.09*sin(t*.28)) * p.yz;
    p = lift(p,h);
    projectPoint(p);
    float depth = saturate(.5+p.z*.33);
    vec3 base = mix(vec3(.032,.18,.42),vec3(.08,.78,.78),h);
    base = mix(base,vec3(.95,1.,1.),crest*.77+.08);
    if (line) {
      bool edge = j==0 || j==64 || j==65 || j==97;
      float gain = edge ? 1.15 : (j<65 ? .39:.21);
      if (h>.99 && j%8==0) gain*=1.47;
      light=base*(.18+depth*depth*1.55)*gain*quality;
      if(h==.5 && j==64) light = vec3(1.,.32,.12);
    } else {
      float pulse = pow(.5+.5*cos(7.*s.x+freq+seed.z*5.-t*1.2),2.);
      if (seed.w>.93) base=vec3(1.,.38,.12);
      light=base*(.26+.74*depth)*(.31+1.11*pulse)*(.16+.84*path.y);
      gl_PointSize = pixel*(.74+1.14*path.w+1.65*pow(path.w,16.));
    }
  }
  // A geodesic shell. Each vertex carries the centre of the dual cell.
  void shell() {
    bool point = pass==1;
    vec3 n = seed.xyz, v=path.xyz;
    if(point) {
      float u = tau*seed.x;
      float z = 2.*seed.y-1.;
      n = vec3(sqrt(1.-z*z)*vec2(cos(u),sin(u)),z);
      v=n;
    }
    float wave = .5+.5*cos(5.6*n.y+3.3*n.z-.66*t+1.45*sin(4.*n.x+.6*t));
    float split = smoothstep(.18,.93,wave);
    float size = .98+(.098+.40*seed.w)*split;
    float gap = .93-(.08+.46*seed.w)*split;
    vec3 p = n*size + (v-n)*gap;
    if(point) p=n*(.79+.12*seed.z+pow(path.z,9.)*(.72+.35*split));
    p.xz = rot(.51+.19*t) * p.xz;
    p.yz = rot(.47+.12*sin(.34*t)) * p.yz;
    p = lift(p,seed.w);
    projectPoint(p);
    float rim=1.-saturate(abs(p.z-.22)/1.25);
    float bright = .32+1.06*wave+.44*rim;
    vec3 amber = mix(vec3(.96,.234,.035),vec3(1.,.73,.39),wave*wave*.8);
    if(point) {
      light=amber*(.14+.46*path.y)*(.2+rim)*(.37+wave);
      gl_PointSize = pixel*(.64+.69*path.w+1.5*pow(path.w,18.));
    } else if(pass==2) {
      light=amber*bright*(.24+.79*seed.w)*(.46+.68*smoothstep(-.15,.45,p.z))*quality;
    } else {
      light=mix(vec3(.009,.011,.015),amber,.018+(.055+.32*sq(seed.w))*wave*wave+.036*rim)*(.65+.5*path.w);
    }
  }
  void main(){
    if(mode==0) vortex();
    else if(mode==1) strata();
    else shell();
    light *= 1.-smoothstep(.4,1.,fold);
  }`;
  const frag = `#version 300 es
  precision highp float;
  precision highp int;
  in vec3 light;
  uniform int pass;
  out vec4 color;
  void main(){
    float opacity = 1.;
    if(pass == 1) {
      vec2 d=gl_PointCoord*2.-1.;
      opacity = exp(-dot(d,d)*3.)*.9;
    }
    color=vec4(light*opacity,1.);
  }`;

  function compile(type, text) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    return shader;
  }
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, source));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const loc = {};
  for (const key of ['viewport','tilt','t','pixel','scale','quality','pass','mode','fold']) loc[key]=gl.getUniformLocation(program,key);
  let randomState = 360;
  const random = () => ((randomState = Math.imul(randomState,1664525)+1013904223) >>> 0)/4294967296;
  const threads = 670, points = 82000;
  function buffer(data, divisor = 0) {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    for (let i=0;i<2;i++){
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16);
      gl.vertexAttribDivisor(i,divisor);
    }
    return vao;
  }
  const fiber = buffer(Float32Array.from({length:threads*8},random),1);
  const dust = buffer(Float32Array.from({length:points*8},random));
  let cells;
  // Subdivide an icosahedron. The dual has twelve pentagons and 1,430 hexagons.
  function buildCells() {
    const radius = (1+Math.sqrt(5))/2;
    const unit = v => { const d=Math.hypot(...v); return v.map(k=>k/d); };
    const sum = (a,b,c) => unit(a.map((k,i)=>k+b[i]+(c?c[i]:0)));
    const dot = (a,b) => a.reduce((s,k,i)=>s+k*b[i],0);
    const cross = (a,b) => a.map((_,i)=>a[(i+1)%3]*b[(i+2)%3]-a[(i+2)%3]*b[(i+1)%3]);
    const corners = [];
    for (const x of [-1,1]) for (const y of [-radius,radius]) corners.push([0,x,y],[x,y,0],[y,0,x]);
    const faces = new Map();
    function triangle(a,b,c) {
      const f = sum(a,b,c);
      for (const point of [a,b,c]) {
        const id = point.map(k=>Math.round(k*10000)).join('/');
        if (!faces.has(id)) faces.set(id,{point, neighbours:[]});
        faces.get(id).neighbours.push(f);
      }
    }
    const near = (a,b) => Math.abs(dot(a,b)-radius)<1e-7;
    for (let i=0;i<12;i++) for(let j=i+1;j<12;j++) for(let k=j+1;k<12;k++) {
      const a=corners[i],b=corners[j],c=corners[k];
      if (!near(a,b)||!near(b,c)||!near(a,c)) continue;
      const interp = (x,y) => unit(a.map((v,m)=>(12-x-y)*v + x*b[m]+y*c[m]));
      for (let x=0;x<12;x++) for (let y=0;x+y<12;y++) {
        const v=interp(x+1,y),w=interp(x,y+1);
        triangle(interp(x,y),v,w);
        if (x+y<11) triangle(v,w,interp(x+1,y+1));
      }
    }
    const edges=[], surfaces=[];
    for (const {point:n,neighbours} of faces.values()){
      const u=unit(cross(n,neighbours[0])), v=cross(n,u);
      const angle = a=>Math.atan2(dot(a,u),dot(a,v));
      neighbours.sort((a,b)=>angle(a)-angle(b));
      const value=random();
      neighbours.forEach((p,i)=>{
        const q=neighbours[(i+1)%neighbours.length];
        edges.push(...n,value,...p,1,...n,value,...q,1);
        surfaces.push(...n,value,...n,0,...n,value,...p,1,...n,value,...q,1);
      });
    }
    return {edges:buffer(new Float32Array(edges)), surfaces:buffer(new Float32Array(surfaces)),
      lines:edges.length/8,triangles:surfaces.length/8};
  }
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE,gl.ONE);
  gl.clearColor(0,0,0,1);
  return function draw({mode, t, x, y, fold, zoom, pixel, width, height}) {
    if(canvas.width!==width||canvas.height!==height){
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0,0,width,height);
    }
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(loc.t,t);
    gl.uniform2f(loc.tilt,x,y);
    gl.uniform2f(loc.viewport,canvas.width,canvas.height);
    gl.uniform1f(loc.pixel,pixel);
    const mobile = Math.min(width,height)/pixel<545;
    gl.uniform1f(loc.scale,(mode===2 ? .602 : mode===1 ? .515 : .595)*zoom);
    gl.uniform1f(loc.quality,.98*pixel*Math.min(1,Math.min(width,height)/pixel/750+.08));
    gl.uniform1f(loc.fold,fold);
    gl.uniform1i(loc.mode,mode);
    if (mode===2) {
      cells ??= buildCells();
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.disable(gl.BLEND);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1,2);
      gl.uniform1i(loc.pass,3);
      gl.bindVertexArray(cells.surfaces);
      gl.drawArrays(gl.TRIANGLES,0,cells.triangles);
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.enable(gl.BLEND);
      gl.uniform1i(loc.pass,2);
      gl.bindVertexArray(cells.edges);
      gl.drawArrays(gl.LINES,0,cells.lines);
    } else {
      gl.uniform1i(loc.pass,0);
      gl.bindVertexArray(fiber);
      if(mode===0) gl.drawArraysInstanced(gl.LINE_STRIP,0,385,mobile?484:threads);
      else gl.drawArraysInstanced(gl.LINE_STRIP,0,145,490);
    }
    gl.uniform1i(loc.pass,1);
    gl.bindVertexArray(dust);
    gl.drawArrays(gl.POINTS,0,mobile?24500:points);
    gl.disable(gl.DEPTH_TEST);
  };
};
