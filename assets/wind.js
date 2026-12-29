(() => {
  'use strict';

  const hero = document.querySelector('.cover');
  const modes = document.documentElement.classList;
  const toggle = hero.querySelector('.wind-toggle');
  function labelMode() {
    toggle.textContent = modes.contains('wind-mono') ? 'Colour' : 'Mono';
  }
  labelMode();
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const mono = modes.toggle('wind-mono');
    labelMode();
    try {
      localStorage.setItem('cppwrf-wind', mono ? 'mono' : 'colour');
    } catch {}
  });

  const scrollLink = hero.querySelector('.scroll-down');
  function updateScrollLink() {
    scrollLink.hidden = window.scrollY > 8;
  }
  window.addEventListener('scroll', updateScrollLink, { passive: true });
  updateScrollLink();

  const still = hero.querySelector('img');
  const canvas = hero.querySelector('canvas');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const vertex = `#version 300 es
    out vec2 uv;
    void main() {
      vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
      uv = p;
      gl_Position = vec4(2.0*p-1.0, 0., 1.);
    }`;
  const common = `#version 300 es
    precision highp float;
    precision highp int;
    in vec2 uv;
    out vec4 result;
    uniform sampler2D photo;
    const vec3 grey = vec3(.2126,.7152,.0722);
    float value(vec2 p, float lod) {
      return dot(textureLod(photo,p,lod).rgb,grey);
    }
  `;

  // Encode line orientation at twice its angle. Opposite gradients
  // on either side of a ridge then reinforce each other in the mip chain.
  const tensor = `
    void main() {
      vec2 d = vec2(1./1280.,0.);
      vec2 g = vec2(value(uv+d.xy,1.) - value(uv-d.xy,1.),
                    value(uv+d.yx,1.) - value(uv-d.yx,1.));
      vec2 axis = vec2(g.y*g.y-g.x*g.x,-2.*g.x*g.y);
      result = vec4(.5+.5*axis/(dot(g,g)+.0012),0.,1.);
    }`;

  const seed = `
    void main() {
      uvec2 id = uvec2(gl_FragCoord.xy);
      uint n = id.x + 256u * id.y;
      n = n * 747796405u + 2891336453u;
      n = ((n >> ((n >> 28u) + 4u)) ^ n) * 277803737u;
      n ^= n >> 22u;
      result = vec4(float(n & 255u),float((n>>8u)&255u),0.,255.) / 255.;
    }`;

  // Integrate two complex travelling waves along the engraving. Only
  // the four coefficients survive this pass, independent of frame time.
  const integrate = `
    uniform sampler2D axes;
    uniform sampler2D grain;
    vec2 tangent(vec2 p) {
      vec2 a = textureLod(axes,p,3.).rg * 2. - 1.;
      a *= inversesqrt(max(dot(a,a),1e-8));
      vec2 t = sqrt(max(vec2(0.), .5 + vec2(.5,-.5)*a.x));
      return vec2(t.x, a.y < 0. ? -t.y : t.y);
    }
    vec4 wave(vec2 p, float s) {
      vec2 noisePair = textureLod(grain,p,0.).rg - .5;
      vec2 angle = s * vec2(.304,.157);
      return noisePair.xxyy * vec4(cos(angle.x),sin(angle.x),cos(angle.y),sin(angle.y));
    }
    void main() {
      vec2 t = tangent(uv);
      vec4 sum = wave(uv,0.);
      for (int side=-1; side<=1; side+=2) {
        vec2 dir = float(side)*t;
        vec2 p = uv;
        for (int i=1; i<=24; ++i) {
          p += dir*(2.6/1280.);
          vec2 next = tangent(p);
          dir = dot(next,dir)<0. ? -next : next;
          float window = .5+.5*cos(float(i)*.1256637);
          sum += wave(p,float(i*side))*window;
        }
      }
      // Fade through standing waves where the apparent wind changes
      // sign, preserving continuity at the half-angle branch cut.
      sum.yw *= smoothstep(-.38,.38,dot(t,vec2(.52,.854)));
      result = .5 + .195*sum;
    }`;

  const render = `
    uniform sampler2D flow;
    uniform vec4 crop;
    uniform vec4 phase;
    uniform vec3 pointer;
    uniform float seconds;
    uniform float colour;
    void main() {
      vec2 p = crop.xy+uv*crop.zw;
      vec2 offset = (uv-pointer.xy)*crop.zw;
      float pressure = pointer.z*exp(-dot(offset,offset)*51.);
      vec2 bend = sin(vec2(dot(p,vec2(8.,-11.)),dot(p,vec2(13.,7.)))
                      +seconds*vec2(.57,-.46));
      vec2 swell = sin(vec2(p.y,p.x)*18.+bend.yx+seconds*vec2(-.73,.65));
      vec2 edge = smoothstep(vec2(0.),vec2(.035),min(p,1.-p));
      p += edge*(.0029*bend+.0015*swell-.115*pressure*offset);

      vec4 coefficients = texture(flow,p)-.5;
      vec2 light = vec2(dot(coefficients.xy,phase.xy), dot(coefficients.zw,phase.zw));
      vec3 rgb = texture(photo,p).rgb;
      float luma = dot(rgb,grey);
      float relief = luma*1.2882-.0791;
      float lift = dot(light,vec2(1.52,1.24)) + .12*swell.y + .37*pressure;
      float ink = max(.024,relief);
      // Roll off the peaks so the finest white filaments stay distinct.
      ink += lift*ink*(1.-.79*min(ink,1.));
      ink = ink > .84 ? .84+.16*(1.-exp(-6.25*(ink-.84))) : ink;
      result = vec4(vec3(max(.024,ink)) + colour*(rgb-luma),1.);
    }`;

  function prepare(gl) {
    const shaders = [];
    const programs = [];
    const textures = [];
    const framebuffer = gl.createFramebuffer();

    function compile(kind, source) {
      const shader = gl.createShader(kind);
      shaders.push(shader);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    }
    const vs = compile(gl.VERTEX_SHADER, vertex);
    function program(body) {
      const pass = gl.createProgram();
      programs.push(pass);
      gl.attachShader(pass, vs);
      gl.attachShader(pass, compile(gl.FRAGMENT_SHADER, common + body));
      gl.linkProgram(pass);
      if (!gl.getProgramParameter(pass, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(pass) || shaders.map(s => gl.getShaderInfoLog(s)).join(' '));
      }
      return pass;
    }
    function allocate(unit, size, mip) {
      const texture = gl.createTexture();
      textures.push(texture);
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      for (const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, axis, gl.CLAMP_TO_EDGE);
      if (size) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      } else {
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, still);
        gl.generateMipmap(gl.TEXTURE_2D);
      }
      return texture;
    }
    function pass(body, unit, size, mip = false) {
      const shader = program(body);
      gl.useProgram(shader);
      const target = allocate(unit, size, mip);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
        throw new Error('Incomplete flow buffer');
      gl.uniform1i(gl.getUniformLocation(shader,'axes'),1);
      gl.uniform1i(gl.getUniformLocation(shader,'grain'),2);
      gl.viewport(0, 0, size, size);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    }

    let final;
    try {
      gl.disable(gl.DITHER);
      allocate(0, 0, true);
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      pass(tensor, 1, 1280, true);
      pass(seed, 2, 256);
      pass(integrate, 3, 896);
      const display = program(render);
      gl.useProgram(display);
      const location = name => gl.getUniformLocation(display, name);
      gl.uniform1i(location('flow'), 3);
      if (gl.getError() !== gl.NO_ERROR) throw new Error('Wind texture unavailable');
      const crop = location('crop'), phase = location('phase');
      const pointer = location('pointer'), seconds = location('seconds');
      final = display;
      const colour = location('colour');
      return (time, framing, mouse) => {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform4fv(crop, framing);
        gl.uniform3fv(pointer, mouse);
        gl.uniform1f(seconds, time);
        gl.uniform1f(colour, modes.contains('wind-mono') ? 0 : 1);
        const a = time*1.84, b = time*.815;
        gl.uniform4f(phase, Math.cos(a), -Math.sin(a), Math.cos(b), -Math.sin(b));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
    } finally {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.deleteFramebuffer(framebuffer);
      shaders.forEach(s => gl.deleteShader(s));
      programs.forEach(p => { if (p !== final) gl.deleteProgram(p) });
      textures.forEach((t,i) => { if (!final || i === 1 || i === 2) gl.deleteTexture(t) });
    }
  }

  const target = [.5,.5,0], mouse = [...target];
  const framing = new Float32Array(4);
  let visible = false, ready = false, lost = false, failed = false;
  let draw, frame = 0, previous = 0, time = 0, samples = 0, elapsed = 0;
  let budget = 1680000;

  function resize() {
    const w = hero.clientWidth, h = hero.clientHeight;
    if (!w || !h) return;
    // Keep the same crop as object-fit:cover, accounting for GL's lower origin.
    const style = getComputedStyle(hero);
    const x = parseFloat(style.getPropertyValue('--focus-x')) / 100;
    const y = parseFloat(style.getPropertyValue('--focus-y')) / 100;
    const sx = Math.min(1,w/h), sy = Math.min(1,h/w);
    framing.set([(1-sx)*x,(1-sy)*(1-y),sx,sy]);
    const scale = Math.min(devicePixelRatio || 1, 1.75, Math.sqrt(budget/(w*h)), 2560/Math.max(w,h));
    const width = Math.max(1, Math.round(w*scale));
    const height = Math.max(1, Math.round(h*scale));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
  }

  function tick(now) {
    const delta = previous ? (now-previous)*.001 : 0;
    previous = now;
    const dt = Math.min(.05, delta);
    time += dt;
    for (let i=0; i<3; i++)
      mouse[i] += (target[i]-mouse[i])*(1-Math.exp(-dt*(i===2 ? 4 : 8)));

    if (delta && delta < .15 && budget > 660000) {
      elapsed += delta;
      if (++samples === 90) {
        if (elapsed > 1.84) {
          budget = Math.max(660000, Math.floor(canvas.width*canvas.height*.74));
          resize();
        }
        samples = elapsed = 0;
      }
    }
    draw(time, framing, mouse);
    hero.classList.add('live');
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    previous = samples = elapsed = 0;
    if (motion.matches || lost || failed) hero.classList.remove('live');
    if (!ready || !visible || document.hidden || motion.matches || lost || failed) return;
    resize();
    if (!draw) {
      try {
        const gl = canvas.getContext('webgl2', {
          alpha: false, depth: false, stencil: false, antialias: false,
          failIfMajorPerformanceCaveat: true
        });
        if (!gl || gl.getParameter(gl.MAX_TEXTURE_SIZE) < still.naturalWidth) {
          failed = true;
          return;
        }
        draw = prepare(gl);
      } catch (error) {
        failed = true;
        console.warn(error);
        return;
      }
    }
    frame = requestAnimationFrame(tick);
  }

  hero.addEventListener('pointermove', event => {
    if (!draw || motion.matches || event.pointerType === 'touch') return;
    const rect = hero.getBoundingClientRect();
    target[0] = (event.clientX-rect.left)/rect.width;
    target[1] = 1-(event.clientY-rect.top)/rect.height;
    target[2] = 1;
  });
  hero.addEventListener('pointerleave', () => { target[2] = 0 });
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    lost = true;
    draw = null;
    sync();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = failed = false;
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', sync);
  const title = hero.querySelector('h1');
  const header = title.parentElement;
  new ResizeObserver(() => {
    // Wider system substitutes can overshoot the right margin on phones.
    const stacked = getComputedStyle(header).flexDirection === 'column';
    const limit = hero.clientWidth * (stacked ? .91 : .696);
    const ratio = Math.min(1, limit / title.offsetWidth);
    title.style.transform = 'scaleX(' + ratio + ')';
    title.style.marginRight = Math.min(0, limit - title.offsetWidth) + 'px';
    if (draw && visible && !motion.matches && !document.hidden) resize();
  }).observe(hero);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(hero);
  still.decode().then(() => { ready = true; sync() }).catch(() => {});
})();
