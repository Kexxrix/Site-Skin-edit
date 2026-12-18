(() => {
  'use strict';
  const canvas = document.getElementById('eclipse-orb');
  if (!canvas) return;
  const hero = canvas.closest('.e-hero');
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false });
  if (!hero || !gl) return;

  // Analytic orthographic projection. Distances, ring plane intersections and
  // orbiting stones share one coordinate system and one per-pixel depth test.
  const vertex = `#version 300 es
  out vec2 uv;
  void main() {
    uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2. - 1.;
    gl_Position = vec4(uv, 0., 1.);
  }`;
  const fragment = `#version 300 es
  precision highp float;
  precision highp sampler3D;
  in vec2 uv;
  out vec4 frag;
  uniform float t, px, spin;
  uniform vec2 look, phase;
  uniform sampler3D grain;

  const float TAU = 6.2831853;
  const float radius = .445;
  vec2 p, sun;
  vec3 brass, sea, light, radiance;
  vec4 layer;
  float zBuffer;

  mat2 turn(float a) {
    float c = cos(a), s = sin(a);
    return mat2(c, s, -s, c);
  }
  float field(vec3 q) { return texture(grain, (q + .5) / 64.).r; }
  float cloud(vec3 q) {
    float v = 0.;
    for (int i=0; i<6; ++i) {
      v += (field(q)-.5) * exp2(-float(i));
      q = q.yzx * 2.07 + 7.2;
    }
    return v;
  }
  float bump(float x) { return exp(-x*x); }
  void paint(vec3 rgb, float opacity, float z) {
    if (z < zBuffer || opacity < .01) return;
    zBuffer = z;
    layer = layer * (1.-opacity) + vec4(rgb, 1.) * opacity;
  }
  void glint(vec2 d, float size, float power) {
    d /= size;
    float l = length(d);
    vec2 v = abs(turn(-.06) * d);
    float rays = exp(-v.x*1.5-v.y*110.) + exp(-v.y*4.-v.x*85.);
    radiance += (brass + .1) * power * (exp(-l*6.) + rays * .62 + 3.*bump(l*32.));
  }
  void planet() {
    float r = length(p);
    float d = r - radius;
    vec2 dir = p / max(.00001, r);
    float incidence = dot(dir, sun);
    float fire = pow(max(incidence,0.), 5.);
    float aqua = pow(max(-incidence,0.), 3.);
    float outside = max(0., d);
    // Rays follow the limb, so their direction stays fixed as the marble turns.
    float jets = field(vec3(72.*dir, t*.32))*.38 + field(vec3(17.*dir, t*.13))*.6;
    vec3 corona = brass*(1.16+fire*1.08) + sea*(.055+aqua*.16);
    radiance = corona * (exp(-outside*12.)*(.12+jets*.32)
                    + exp(-outside*34.)*(.25+jets*.61) + 2.4*exp(-outside*180.));
    if (d < px) {
      vec3 n = vec3(p / radius, sqrt(max(0., 1.-r*r/(radius*radius))));
      vec3 q = n;
      q.xy = turn(-.72)*q.xy;
      q.xz = turn(t*.045 + spin + look.x*.29)*q.xz;
      q.yz = turn(.36+look.y*.14)*q.yz;
      q *= vec3(2.8, 5.4, 2.8);
      float warp = cloud(q*.68 + 17.);
      q += vec3(1.8,1.2,1.) * warp;
      float a = cloud(q);
      float b = cloud(q*2.53 - a*1.35);
      float c = cloud(q*5. + 1.6*b);
      float vein = abs(a + .17*b + c*.042 - .057);
      float marble = clamp(.38 + a*.49 + b*.42 + c*.32, 0., 1.);
      float crack = .94*bump(vein*67.)+.28*bump(vein*16.);
      float reflection = pow(1.-n.z, 2.);
      float rock = .45 + marble + .63*c;
      vec3 base = mix(vec3(.004,.012,.018),sea*.42,marble*marble);
      vec3 stone = base * (.52 + .45*rock);
      stone += sea * max(0.,aqua*.8-n.z*.48+.13) * (.15 + marble*marble*.86);
      stone += mix(sea, brass, smoothstep(-.15,.44,warp)) * crack * max(0., .23 + .18*phase.x + .12*phase.y + .52*warp + .33*b + reflection*.88);
      stone += brass * pow(fire, .74) * pow(1.-n.z, 2.7) * (rock+.08)*.57;
      stone += corona * (reflection*.13 + exp(-abs(d)*288.)*1.5);
      stone += sea * .17*pow(max(0.,dot(n,normalize(vec3(-.8,.7,.35)))),18.)*rock;
      paint(stone, 1.-smoothstep(-px*.65, px*.65,d), n.z*radius);
      radiance *= smoothstep(-.004, 0., d);
    }
    glint(sun*radius-p, .40, 1.12);
    glint(vec2(-.035,-.444)-p, .35, 1.2);
    glint(-sun*radius-p,.16,.42);
  }

  // Project both the top and inner / outer walls of each annulus. Its
  // thickness stays visible even where the engraved face is almost edge-on.
  void ring(float R, float angle, float squeeze, float width, float height, float offset, float divisions) {
    vec2 local = turn(-angle)*p;
    vec2 q = local / vec2(1.,squeeze);
    float r = length(q);
    float rise = sqrt(1.-squeeze*squeeze);
    float z = q.y * rise;
    if (z < zBuffer) return;
    vec2 normal = q / max(.0001,r);
    float factor = max(.001,length(vec2(normal.x, normal.y/squeeze)));
    float edge = (r-R)/factor;
    float halfWidth = max(width/factor, width*.38);
    float shift = -normal.y * rise * height / abs(squeeze) / factor;
    float border = halfWidth+abs(shift)-abs(edge);
    float aa = px * .68;
    if (border < -aa) return;
    float a = atan(q.y,q.x) + offset;
    float e = (edge-shift) / halfWidth;
    float spec = pow(abs(dot(normal, turn(-angle)*sun)),12.);
    float polish = .5 + .5*cos(a*5.+.14*t);
    float flash = pow(max(0., cos(8.*a + .03*t)),15.);
    float facet = .22 + .57*polish + spec*1.5 + 1.2*flash;
    float opacity = smoothstep(-aa,aa,border);
    vec3 metal = brass*(facet+.25) + sea*.14;
    if (divisions > 0.) {
      float tick = a * divisions / TAU;
      float index = abs(fract(tick+.5)-.5);
      float segment = abs(fract(tick/8.+.5)-.5);
      float engrave = bump((abs(e)-.75)*10.);
      float sculpture = .5+.5*cos(e*18.-.4);
      float marks = (1.-smoothstep(.08,.18,index)) * smoothstep(.22,.4,abs(e));
      float filigree = bump((abs(e)*.76+segment*3.4-.46)*10.);
      float pin = bump(length(vec2(segment*8.,e)) * 4.5);
      float patina = field(vec3(105.*normal,3.*e));
      vec3 gilding = (brass+.12)*facet * (.6+patina*.72);
      vec3 enamel = sea*.065 + brass*(.02+patina*.075);
      vec3 face = enamel + gilding * (.13*sculpture+engrave*1.5 + marks + filigree + pin*3.);
      float bevel = pow(abs(cos(a*3.-sign(shift))),6.);
      vec3 wall = brass * (.035 + .09*polish + .68*bevel) + sea*.054;
      wall += gilding*(.063+.78*bump((border-.0014)*730.)+.16*bump((border-.006)*640.));
      metal = mix(wall,face,smoothstep(-aa,aa,halfWidth-abs(edge-shift)));
    }
    paint(metal,opacity,z);
  }

  void jewel(float R, float angle, float squeeze, float a, float size, float blue) {
    vec2 center = turn(angle) * (R*vec2(cos(a),sin(a)*squeeze));
    float z = R*sin(a)*sqrt(1.-squeeze*squeeze);
    if (z+size < zBuffer) return;
    vec2 v = (p-center)/size;
    float r = length(v);
    if (r > 4.) return;
    vec3 mat = mix(brass,sea,blue);
    if (r<1.+px/size) {
      vec3 n = vec3(v,sqrt(max(0.,1.-r*r)));
      float highlight = max(0.,dot(n,light));
      vec3 color = mat * (.048 + highlight*highlight*.94 + .88*pow(1.-n.z,2.));
      color += mat * bump((n.y+n.x*.27-.08-.14*n.z)*14.)*.16;
      color += mat.bgr * .36*pow(max(0.,dot(n,vec3(-.6,-.7,.36))),7.);
      color += (brass+.55) * (pow(highlight,22.)*1.5 + bump((r-.91)*20.)*.66);
      paint(color, 1.-smoothstep(-.65*px,.65*px,(r-1.)*size),z+size*n.z);
    }
    glint(p-center-light.xy*size, size*2.1, .73);
  }
  void compass(float angle, float squeeze, float phase) {
    vec2 d = turn(-angle)*p-vec2(.081*phase,.895*squeeze);
    float r = length(d);
    if (r > .24) return;
    float angle2 = atan(d.y,d.x);
    float face = floor(angle2*4./TAU+.5)*TAU/4.;
    vec2 axis = turn(-face)*d;
    vec2 diag = turn(-.78539816)*vec2(axis.x,abs(axis.y));
    float inner = .099;
    float ray = min(abs(axis.y)-(.021-.019*axis.x/inner),
                    abs(diag.y)-(.018-.017*diag.x/.076));
    vec3 base = brass*(.23+1.48*step(0.,axis.y));
    float aa = .66*px;
    float ring = abs(r-inner)-.0016;
    float axisLine = max(abs(axis.y)-.0014,axis.x-.21);
    paint(brass*1.7, 1.-smoothstep(-aa,aa,min(axisLine,ring)),1.);
    paint(base+brass*.61*bump(ray*425.),1.-smoothstep(-aa,aa,ray),1.01);
    glint(d,.135,.78);
  }
  void dust() {
    vec2 grid = turn(.052*t+.15*spin)*p * 49.;
    vec3 cell = vec3(floor(grid), 0.);
    float id = field(cell);
    if (id < .92) return;
    vec2 center = vec2(field(cell+7.),field(cell-17.))*.58+.21;
    float r = length(fract(grid)-center);
    float fleck = bump(r*11.) + .15*bump(r*5.);
    float sparkle = pow(.5+.5*sin(224.*id+t*1.25),2.);
    float dist = length(p);
    radiance += brass * fleck * sparkle * (smoothstep(.39,.6,dist)-smoothstep(.8,.99,dist));
  }
  void main() {
    p = uv - .018*look;
    if (dot(p,p) > 1.) { frag = vec4(0.); return; }
    brass = mix(mix(vec3(1.65,.89,.31), vec3(1.8,.54,.16),phase.x),
                      vec3(1.12,1.48,1.8), phase.y);
    sea = mix(mix(vec3(.055,.88,.91), vec3(1.05,.25,.067), phase.x),
                   vec3(.21,.53,1.34), phase.y);
    sun = vec2(cos(.69+look.y*.2),sin(.69+look.y*.2));
    light = normalize(vec3(sun,.75));
    zBuffer = -2.;
    layer = vec4(0.);
    planet();

    float precession = sin(t*.19+spin*.45);
    float obliquity = sin(t*.12+spin);
    float x = .025+.09*precession+look.x*.11 + .33*phase.x-.29*phase.y;
    float y = .109+.033*obliquity+look.y*.054+.085*phase.x+.064*phase.y;
    float u = -.33+.23*obliquity+look.x*.17-.72*phase.x+1.1*phase.y;
    float v = -.78+.063*precession+look.y*.082+.11*phase.x+.19*phase.y;
    float k = .36+.085*precession-.8*phase.x+.41*phase.y;
    float j = .17+.06*obliquity+.32*phase.x+.11*phase.y;
    float course = t*.055+spin;
    ring(.68, -.18,.81,.0025, 0., course,0.);
    ring(.677, .53,.94,.0013, 0., course,0.);
    ring(.692, u,v, .027,.009, -.6*course, 168.);
    ring(.741, u,v, .0025,0., course,0.);
    ring(.879, k,j, .0027,.0015, course,0.);
    ring(.896, x,y, .021+.006*phase.x+.003*phase.y,.006+.002*phase.x, course, 192.);
    ring(.863,x,y,.0024,0.,course,0.);
    ring(.90,-.14,-.2,.002,0.,course,0.);
    jewel(.677,.53,.94,.39-course*.74,.022,0.);
    jewel(.741,u,v,-.10+course,.062,.91);
    jewel(.741,u,v,2.43+course,.03,.72);
    jewel(.879,k,j,.39-course*.7,.044,.96);
    jewel(.879,k,j,2.58-course*.7,.018,0.);
    jewel(.90,-.14,-.2,3.42+course*.68,.037,.63);
    jewel(.90,-.14,-.2,.43+course*.68,.018,0.);
    compass(x,y,precession);
    dust();
    vec3 glow = radiance * (1.-smoothstep(.93,1.,length(uv)));
    float alpha = layer.a;
    vec3 color = alpha*(1.-exp(-layer.rgb/max(.001,alpha)));
    color += (1.-color)*(1.-exp(-glow));
    frag = vec4(color, max(alpha, .56*max(max(color.r,color.g),color.b)));
  }`;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const paused = () => hero.dataset.paused === 'true' || (motion.matches && hero.dataset.paused !== 'false');
  let program, locations, frame, last, seen = true;
  let resolution = 1, slowFrames = 0;
  let time = 0, spin = 0, target = 0, velocity = 0;
  let yaw = 0, pitch = 0, x = 0, y = 0, drag;
  let copper = 0, silver = 0;

  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  function init() {
    program = gl.createProgram();
    compile(gl.VERTEX_SHADER, vertex);
    compile(gl.FRAGMENT_SHADER, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn(gl.getAttachedShaders(program).map(s => gl.getShaderInfoLog(s)).join('\n'));
      return;
    }
    gl.useProgram(program);
    locations = Object.fromEntries(['t','px','spin','look','phase'].map(k => [k, gl.getUniformLocation(program, k)]));
    // One repeatable scalar field for the stone, veins and corona.
    const volume = new Uint8Array(64**3);
    let seed = 6723;
    for (let i=0; i<volume.length; ++i) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      volume[i] = seed >>> 24;
    }
    gl.bindTexture(gl.TEXTURE_3D, gl.createTexture());
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, 64,64,64,0, gl.RED,gl.UNSIGNED_BYTE,volume);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    resize();
  }
  function resize() {
    const size = Math.round(Math.min(960, canvas.clientWidth * Math.min(2, devicePixelRatio*1.25)) * resolution);
    if (!size || !locations) return;
    if (canvas.width !== size || canvas.height !== size) {
      canvas.width = canvas.height = size;
    }
    gl.viewport(0,0,size,size);
    gl.uniform1f(locations.px, 2/size);
    refresh();
  }
  function draw(now) {
    frame = 0;
    const dt = last ? Math.min(.06,(now-last)/1000) : 0;
    last = now;
    // Reduce fill rate only after sustained slowdown, e.g. software WebGL.
    if (dt > .038 && resolution > .5 && canvas.width > 440) {
      if (++slowFrames >= 9) {
        resolution *= .7;
        slowFrames = 0;
        resize();
        return;
      }
    } else slowFrames = Math.max(0,slowFrames-1);
    const still = paused();
    const lerp = still || !dt ? 1 : 1-Math.exp(-6*dt);
    const mode = hero.dataset.phase;
    copper += ((mode==='1' ? 1 : 0)-copper)*lerp;
    silver += ((mode==='2' ? 1 : 0)-silver)*lerp;
    if (!still) {
      time += dt;
      if (!drag) {
        target += velocity*dt;
        velocity *= Math.exp(-3*dt);
      }
    }
    spin += (target-spin)*(still ? 1 : 1-Math.exp(-13*dt));
    yaw += (x-yaw)*lerp;
    pitch += (y-pitch)*lerp;
    gl.uniform1f(locations.t, time);
    gl.uniform1f(locations.spin, spin);
    gl.uniform2f(locations.look, yaw,pitch);
    gl.uniform2f(locations.phase, copper,silver);
    gl.drawArrays(gl.TRIANGLES, 0,3);
    if (canvas.dataset.renderer !== 'webgl') canvas.dataset.renderer = 'webgl';
    if (!still) frame = requestAnimationFrame(draw);
  }
  function refresh() {
    if (frame) cancelAnimationFrame(frame);
    frame = last = 0;
    if (seen && locations && !document.hidden && !gl.isContextLost()) frame = requestAnimationFrame(draw);
  }

  canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary) return;
    canvas.setPointerCapture(e.pointerId);
    drag = e;
    velocity = 0;
  });
  hero.addEventListener('pointermove', e => {
    if (drag && drag.pointerId === e.pointerId) {
      const delta = ((e.clientX-drag.clientX)*7.5 + (e.clientY-drag.clientY)*2.1)/canvas.clientWidth;
      velocity = Math.min(6,Math.max(-6,delta*1000/Math.max(8,e.timeStamp-drag.timeStamp)));
      target += delta;
      drag = e;
      if (paused()) refresh();
    }
    if (paused()) return;
    const rect = hero.getBoundingClientRect();
    x = Math.max(-1, Math.min(1, 2*(e.clientX-rect.left)/rect.width-1));
    y = Math.max(-1, Math.min(1, 1-2*(e.clientY-rect.top)/rect.height));
  });
  hero.addEventListener('pointerleave', () => { x = y = 0; });
  canvas.addEventListener('lostpointercapture', e => {
    if (drag && e.timeStamp-drag.timeStamp > 80) velocity = 0;
    drag = null;
  });
  new IntersectionObserver(entries => {
    seen = entries[0].isIntersecting;
    refresh();
  }).observe(canvas);
  new ResizeObserver(resize).observe(canvas);
  new MutationObserver(() => {
    if (!frame || paused()) refresh();
  }).observe(hero, { attributes:true, attributeFilter:['data-phase','data-paused'] });
  document.addEventListener('visibilitychange', refresh);
  motion.addEventListener('change', refresh);
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    delete canvas.dataset.renderer;
    refresh();
  });
  canvas.addEventListener('webglcontextrestored', init);
  init();
})();
