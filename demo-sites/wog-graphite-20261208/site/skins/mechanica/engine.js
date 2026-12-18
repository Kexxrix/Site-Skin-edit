/* The same fifteen rigid subassemblies as Mechanica.blend.
   Coordinates are local to the shaft, in Blender units. No runtime dependencies. */
(() => {
  const canvas = document.getElementById('mc-engine');
  const review = document.querySelector('#gallery-compare.e-portals');
  if (!canvas && !review) return;
  const hero = canvas?.closest('.e-hero');
  const base = new URL('.', document.currentScript.src);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const context = target => target.getContext('webgl2', {
    alpha: true, antialias: false, premultipliedAlpha: true,
    // The model has its own depth buffer. The final composite is a single triangle.
    depth: false, powerPreference: review ? 'default' : 'low-power',
    failIfMajorPerformanceCaveat: !review
  });
  const gl = canvas && context(canvas);
  function fallback() {
    canvas.style.background = 'center / contain no-repeat url("' + new URL('engine-poster.png', base) + '")';
    canvas.dataset.ready = 'fallback';
    canvas.style.cursor = 'default';
    canvas.setAttribute('aria-label', '메카니카 플라이휠');
  }
  if (!gl && !review) { fallback(); return; }

  const vertex = `#version 300 es
    precision highp float;
    layout(location=0) in vec3 aVertex;
    layout(location=1) in vec3 aNormal;
    layout(location=2) in vec2 aSurface;
    uniform vec3 part;
    uniform vec3 view;
    uniform vec2 lens;
    out vec3 P, N, V;
    out float ao;
    flat out int material;
    mat2 rotation(float a){
      float c=cos(a),s=sin(a);
      return mat2(c,s,-s,c);
    }
    vec3 project(vec3 v){
      v.xz=rotation(view.x)*v.xz;
      v.yz=rotation(view.y)*v.yz;
      v.xy=rotation(view.z)*v.xy;
      return v;
    }
    void main() {
      vec3 local=aVertex/7050.;
      mat2 r=rotation(part.z);
      local.xy=r*local.xy+part.xy;
      P=local;
      V=project(local);
      N=project(vec3(r*aNormal.xy,aNormal.z));
      ao=aSurface.y/255.;
      material=int(aSurface.x+.5);
      gl_Position=vec4(V.xy*lens, -V.z*.14, 1.-V.z/18.);
    }`;

  const surface = `#version 300 es
    precision highp float;
    in vec3 P, N, V;
    in float ao;
    flat in int material;
    uniform vec3 energy;
    uniform sampler2D mark;
    out vec4 pixel;
    // Twelve slots correspond to the machined finishes in forge.py.
    const vec3 metal[12]=vec3[12](
      vec3(.035,.044,.052),vec3(.095,.103,.128),vec3(.407,.424,.446),
      vec3(.705,.74,.768),vec3(.37,.172,.048),vec3(.99,.228,.02),
      vec3(1.,.098,.003),vec3(1.,.32,.012),vec3(.35,.36,.38),
      vec3(.57,.371,.185),vec3(.484,.509,.537),vec3(.17,.182,.201));
    float panel(float x,float w,float f){return 1.-smoothstep(w-f,w+f,abs(x));}
    float noise(vec2 p){
      vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
      a+=dot(a,a.yzx+33.33);
      return fract((a.x+a.y)*a.z);
    }
    // Spatial area-light reflections. Sharp white box lights alternate with black flags.
    vec3 studio(vec3 ray,float blur){
      vec3 p=normalize(ray+V*.23);
      float band=dot(p,vec3(-.51,.844,.08));
      vec3 light=vec3(.032,.039,.047)+vec3(.09,.118,.147)*max(p.y,0.);
      light+=vec3(1.03,1.16,1.31)*panel(band-.44,.072,blur);
      light+=vec3(.89,1.06,1.39)*panel(band+.67,.05,blur*.77);
      light+=vec3(.8,.98,1.22)*panel(band-.72,.027,blur*.54);
      light+=vec3(1.58,1.52,1.41)*smoothstep(.72-blur,.86+blur,p.y);
      light+=vec3(1.25,1.25,1.32)*panel(p.x+.74,.079,blur);
      light+=vec3(1.5,1.63,1.67)*panel(p.x-.835,.051,blur);
      light+=vec3(1.23,.39,.075)*smoothstep(.2,.71,-p.y)*panel(p.x-.6,.32,blur);
      light+=vec3(1.63,.49,.102)*smoothstep(.1,.79,-p.z)*panel(p.y-.025,.233,blur);
      return light;
    }
    void main() {
      float t=energy.x,boost=energy.y;
      vec3 n=normalize(N),eye=normalize(vec3(0.,0.,18.)-V);
      float radius=length(P.xy),a=atan(P.y,P.x);
      float facing=clamp(dot(eye,n),0.,1.);
      float grain=noise(floor(gl_FragCoord.xy))-.5;
      float ring=sin(radius*177.+grain*1.4);
      vec3 col=metal[material];
      if(material==6 || material==7){
        float coil=pow(.5+.5*cos(3.*a-1.5*t),4.);
        col*=1.18+.73*coil+boost*.7;
        col.g+=.154+.115*coil;
        col.g+=.17*boost;
      } else if(material==8){
        // Stationary brushed emblem on a separate spindle, framed by the driven shaft.
        float brushed=sin(a*2.+.65*energy.z);
        float clearcoat=pow(max(.0,brushed),5.);
        float glint=pow(abs(sin(2.*a-.9+energy.z)),11.);
        float rim=smoothstep(.337,.437,radius);
        col=vec3(.105,.118,.13)+vec3(.75,.8,.84)*(clearcoat+.48*glint)+.046*ring+.068*grain;
        col+=vec3(.34,.127,.012)*rim;
        col*=.22+.79*smoothstep(.032,.215,abs(P.y));
        col+=vec3(.012,.017,.024)*sin(radius*133.);
        vec2 emblem=vec2(P.x/.792,-P.y/.159)+.5;
        vec4 logo=texture(mark,emblem);
        if (all(lessThan(abs(emblem-.5),vec2(.5)))) {
          col=mix(col,logo.rgb*1.24,logo.a);
        }
      } else {
        float hard=material==3 ? .047 : .12;
        float shine=material==0 ? .43 : material==1 ? .68 : material==5 ? .3 : .97;
        float fres=pow(1.-facing,3.);
        float soft=max(.0,dot(n,normalize(vec3(-.4,.8,.84))));
        vec3 refl=reflect(-eye,n);
        // Circular directional brushing cut by the lathe.
        vec2 axis=normalize(V.xy+vec2(.0001));
        float brush=pow(abs(dot(axis,vec2(-.61,.7924))),9.);
        float crossBrush=pow(abs(dot(axis,vec2(.77,.636))),17.);
        vec3 env=studio(refl,hard);
        env+=vec3(.62,.665,.71)*(brush+.62*crossBrush)*facing;
        env+=vec3(.62,.645,.68)*panel(dot(axis,vec2(.39,.92)),.066,.113)*facing;
        env+=vec3(1.,.643,.355)*pow(max(.0,dot(refl,normalize(vec3(.49,-.46,.7)))),45.);
        col*=mix(vec3(.45+.65*soft),env+vec3(.054+.102*soft),shine);
        col+=vec3(.3,.38,.45)*fres*shine;
        col*=1.+grain*.103+ring*.048;
        float radial=abs(radius-1.984);
        float tubes=exp(-radial*6.)+exp(-abs(radius-.696)*11.)+1.15*exp(-abs(radius-1.625)*5.);
        float contact=exp(-abs(radius-.326)*9.)+.42*exp(-abs(radius-2.18)*9.);
        vec3 glow=vec3(.99,.271,.016)*(tubes*.54+contact*.52);
        col+=glow*(1.13-.86*facing)*(.95+boost)*smoothstep(-.3,.04,P.z);
        col*=ao;
        col*=.77+.24*smoothstep(-.4,1.,V.y);
        float axle=abs(V.x);
        col+=pow(1.-facing,3.)*vec3(.33,.205,.125)*smoothstep(.0,.48,soft);
        col+=vec3(.82,.20,.037)*smoothstep(.33,1.,n.z)*.16*exp(-abs(V.y-.135)*2.);
        col+=vec3(.35,.41,.49)*max(0.,n.y)*.21*smoothstep(-.7,1.7,V.y);
        col*=mix(1.,.77,smoothstep(3.,4.,axle));
      }
      // Mild highlight roll-off keeps the cool silver and warm reflections distinct.
      col=min(col,vec3(.81)+.24*(1.-exp(-max(col-.81,0.)*4.)));
      pixel=vec4(col,1.);
    }`;

  const plane = `#version 300 es
    precision highp float;
    out vec2 uv;
    void main(){
      uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      gl_Position=vec4(uv*2.-1.,0.,1.);
    }`;
  const composite = `#version 300 es
    precision highp float;
    uniform sampler2D scene;
    uniform vec3 energy;
    uniform vec2 lens;
    in vec2 uv;
    out vec4 pixel;
    void main(){
      vec2 p=(uv*2.-1.)/lens;
      float boost=energy.y;
      vec4 base=textureLod(scene,uv,0.);
      vec4 soft=textureLod(scene,uv,2.);
      vec4 haze=textureLod(scene,uv,4.);
      float amber=max(soft.r-soft.b*1.33,0.)*.46+max(haze.r-haze.b*1.14,0.)*.64;
      vec2 q=p+vec2(sin(energy.z),.165)*.69;
      float ray=exp(-abs(q.y)*25.-abs(q.x)*1.51);
      float torch=exp(-dot(q,q)*3.4);
      float ring=smoothstep(.62,1.49,length(q));
      vec3 bloom=vec3(1.,.293,.012)*((amber*(.64+.68*ring)+torch*.22*boost+ray*.66*boost)*(1.+boost));
      float shade=textureLod(scene,uv+vec2(.006,.025),4.9).a;
      base.a+=shade*.91*(1.-base.a);
      bloom+=vec3(.026,.034,.041)*soft.rgb;
      float alpha=min(1.,base.a+bloom.r);
      pixel=vec4(min(vec3(alpha),base.rgb+bloom),alpha);
    }`;
  function program(gl, vs, fs) {
    const result = gl.createProgram();
    for (const [kind, source] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const shader = gl.createShader(kind);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(result, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(result);
    if (!gl.getProgramParameter(result, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(result));
    const p = { program: result };
    for (const key of ['lens', 'view', 'part', 'energy']) p[key] = gl.getUniformLocation(result, key);
    return p;
  }

  function mount([packet, logo], canvas, gl) {
    const count = new DataView(packet).getUint32(0, true);
    const { parts, arm, crank } = JSON.parse(new TextDecoder().decode(new Uint8Array(packet, 4, count)));
    let bytes = 0, elements = 0;
    for (const model of parts) {
      model.offset = bytes;
      model.index = elements;
      bytes += 12 * model.v;
      elements += 2 * model.i;
    }
    if (count + 4 + bytes + elements !== packet.byteLength) throw Error('Incomplete engine geometry');
    const mesh = program(gl, vertex, surface);
    const post = program(gl, plane, composite);
    const emblem = document.createElement('canvas');
    emblem.width = 502;
    emblem.height = 80;
    emblem.getContext('2d').drawImage(logo, 0, 0, 502, 80);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, emblem);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.useProgram(mesh.program);
    gl.uniform1i(gl.getUniformLocation(mesh.program, 'mark'), 1);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(packet, 4 + count, bytes), gl.STATIC_DRAW);
    const indices = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(packet, 4 + count + bytes), gl.STATIC_DRAW);
    for (const m of parts) {
      m.vao = gl.createVertexArray();
      gl.bindVertexArray(m.vao);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
      gl.vertexAttribPointer(0, 3, gl.SHORT, false, 12, m.offset);
      gl.vertexAttribPointer(1, 3, gl.BYTE, true, 12, m.offset + 6);
      gl.vertexAttribPointer(2, 2, gl.UNSIGNED_BYTE, false, 12, m.offset + 9);
      for (let n = 0; n < 3; n++) gl.enableVertexAttribArray(n);
    }
    gl.bindVertexArray(null);

    const frame = gl.createFramebuffer(), resolved = gl.createFramebuffer();
    const color = gl.createRenderbuffer(), depth = gl.createRenderbuffer();
    const shaded = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, shaded);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, 5);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, resolved);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, shaded, 0);
    const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    let w = 0, h = 0;
    function resize() {
      const scale = Math.min(1.8, devicePixelRatio || 1, (review ? 1260 : 1116) / Math.max(canvas.clientWidth, 1));
      const width = Math.max(8, Math.round(canvas.clientWidth * scale));
      const height = Math.max(8, Math.round(canvas.clientHeight * scale));
      if (w === width && h === height) return false;
      w = canvas.width = width;
      h = canvas.height = height;
      gl.viewport(0, 0, w, h);
      gl.bindTexture(gl.TEXTURE_2D, shaded);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      for (const [buffer, format, attachment] of [[color,gl.RGBA8,gl.COLOR_ATTACHMENT0], [depth,gl.DEPTH_COMPONENT16,gl.DEPTH_ATTACHMENT]]) {
        gl.bindRenderbuffer(gl.RENDERBUFFER, buffer);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, w, h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, attachment, gl.RENDERBUFFER, buffer);
      }
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw Error('Engine framebuffer');
      return true;
    }
    const ratio = { fixed: 0, drive: 1, rim: -.5, fan: 2, pinion: -3 };
    let theta = 0, time = 0, boost = 0, yaw = .355, pitch = .165;
    function draw() {
      const lens = 2 / Math.max(6.18, 9.36 * h / w);
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.useProgram(mesh.program);
      gl.uniform3f(mesh.view, yaw, pitch, -.009);
      gl.uniform2f(mesh.lens, lens * h / w, lens);
      gl.uniform3f(mesh.energy, time, boost, yaw);
      for (const m of parts) {
        let x = m.x, y = m.y;
        let a = m.p + theta * (ratio[m.tag] || 0);
        // Closed-form slider-crank linkage, identical to the Blender rig.
        if (m.tag === 'rod' || m.tag === 'slide') {
          const pin = m.p - theta * 3;
          const dx = crank * Math.cos(pin), dy = crank * Math.sin(pin);
          const span = Math.sign(-x) * Math.sqrt(arm * arm - dx * dx);
          if (m.tag === 'rod') { x += dx; y += dy; a = Math.atan2(dx, span); }
          else { y += dy + span; a = 0; }
        }
        gl.uniform3f(mesh.part, x, y, a);
        gl.bindVertexArray(m.vao);
        gl.drawElements(gl.TRIANGLES, m.i, gl.UNSIGNED_SHORT, m.index);
      }
      gl.bindVertexArray(null);
      gl.disable(gl.DEPTH_TEST);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, resolved);
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.bindTexture(gl.TEXTURE_2D, shaded);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.useProgram(post.program);
      gl.uniform2f(post.lens, lens * h / w, lens);
      gl.uniform3f(post.energy, time, boost, yaw);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if (review) {
      canvas.addEventListener('webglcontextlost', () => { review.dataset.render = 'fallback'; });
      return {
        bytes: packet.byteLength,
        triangles: parts.reduce((n,m) => n + m.i / 3, 0),
        resize,
        frame(t, dx, dy) {
          time = t;
          theta = -Math.PI * t / 10;
          yaw = .355 + .07 * Math.sin(t * .61) + dx;
          pitch = .165 + .04 * Math.sin(t * .8) + dy;
          draw();
        }
      };
    }
    const interval = 1000 / 30;
    let raf = 0, last = 0, next = 0, visible = false, drag = null, spin = 0, tx = 0, ty = 0;
    const playing = () => hero?.dataset.paused === undefined ? !reduced.matches : hero.dataset.paused === 'false';
    function tick(now) {
      raf = 0;
      if (document.hidden || !visible || canvas.dataset.ready === 'fallback') return;
      if (!last || now >= next - .5) {
        const dt = last ? Math.min(.065, (now - last) / 1000) : 0;
        next = !last || now - next >= interval ? now + interval : next + interval;
        last = now;
        time += dt;
        if (!drag) {
          theta -= (Math.PI / 10 + 2.75 * boost - spin) * dt;
          spin *= Math.exp(-3.45 * dt);
        }
        boost *= Math.exp(-2.45 * dt);
        yaw += (.355 + .07 * Math.sin(time * .61) + tx - yaw) * (1 - Math.exp(-6 * dt));
        pitch += (.165 + .04 * Math.sin(time * .8) + ty - pitch) * (1 - Math.exp(-6 * dt));
        draw();
      }
      if (playing()) raf = requestAnimationFrame(tick);
    }
    function restart() {
      cancelAnimationFrame(raf);
      last = 0;
      if (playing() && visible && !document.hidden) raf = requestAnimationFrame(tick);
    }
    canvas.addEventListener('pointerdown', e => {
      if (e.button || !e.isPrimary) return;
      const box = canvas.getBoundingClientRect();
      drag = { id: e.pointerId, x: box.left + box.width / 2, y: box.top + box.height / 2,
               startX: e.clientX, startY: e.clientY, time: e.timeStamp };
      drag.a = Math.atan2(drag.y - e.clientY, e.clientX - drag.x);
      canvas.setPointerCapture(e.pointerId);
      spin = 0;
    });
    canvas.addEventListener('pointermove', e => {
      if (drag && drag.id === e.pointerId) {
        const a = Math.atan2(drag.y - e.clientY, e.clientX - drag.x);
        const delta = Math.atan2(Math.sin(a - drag.a), Math.cos(a - drag.a));
        if (Math.hypot(drag.y - e.clientY, e.clientX - drag.x) > 14) {
          theta += delta;
          spin = Math.max(-4, Math.min(4, delta * 1000 / Math.max(12, e.timeStamp - drag.time)));
          if (!playing()) draw();
        }
        drag.a = a;
        drag.time = e.timeStamp;
      } else if (e.pointerType !== 'touch') {
        tx = (e.offsetX / canvas.clientWidth - .5) * .48;
        ty = (e.offsetY / canvas.clientHeight - .5) * .38;
      }
    });
    const surge = () => { if (playing()) boost = 1; };
    canvas.addEventListener('pointerup', e => {
      if (drag && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < 4) surge();
    });
    canvas.addEventListener('lostpointercapture', () => { drag = null; tx = ty = 0; });
    canvas.addEventListener('pointerleave', () => { tx = ty = 0; });
    document.addEventListener('mechanica-boost', surge);
    resize();
    draw();
    canvas.dataset.ready = 'webgl';
    new ResizeObserver(() => {
      if (canvas.dataset.ready === 'webgl' && resize()) draw();
    }).observe(canvas);
    new IntersectionObserver(entries => { visible = entries[0].isIntersecting; restart(); }).observe(canvas);
    if (hero) new MutationObserver(restart).observe(hero, {attributes:true, attributeFilter:['data-paused']});
    document.addEventListener('visibilitychange', restart);
    reduced.addEventListener('change', restart);
    canvas.addEventListener('webglcontextlost', fallback);
    restart();
  }
  const logo = new Image();
  logo.src = new URL('mark.svg', base);
  const optimized = 'engine-v2.bin';
  const ready = logo.decode().then(() => logo);
  async function load(target, context, file) {
    const geometry = fetch(new URL(file, base)).then(res => {
      if (!res.ok) throw Error('Engine asset ' + res.status);
      return res.arrayBuffer();
    });
    return mount(await Promise.all([geometry, ready]), target, context);
  }
  if (review) {
    review.loadEngine = (target, original) => load(target, context(target), original ? 'engine.bin' : optimized);
    return;
  }
  load(canvas, gl, optimized).catch(err => { console.warn('Mechanica renderer:',err); fallback(); });
})();
