/* Ocean visitors • WebGL 2.0
   Model-space skinning from the Fourier coefficients of animated Blender meshes.
   At any phase each vertex and smooth normal is evaluated on the GPU. */
(() => {
  'use strict';
  const directory = new URL('visitors3d/', document.currentScript.src);
  const models = ['turtle','shark','dolphin','manta','whale','jelly'];
  const packets = new Map();

  function packet(name) {
    if (!packets.has(name)) {
      const promise = fetch(new URL(name + '.bin', directory)).then(r => {
        if (!r.ok) throw Error('Ocean mesh ' + name + ': ' + r.status);
        return r.arrayBuffer();
      }).catch(err => { packets.delete(name); throw err; });
      packets.set(name, promise);
    }
    return packets.get(name);
  }

  const vertex = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 anchor;
  layout(location=1) in vec3 c1;
  layout(location=2) in vec3 s1;
  layout(location=3) in vec3 c2;
  layout(location=4) in vec3 s2;
  layout(location=5) in vec3 c3;
  layout(location=6) in vec3 s3;
  layout(location=7) in vec3 normal0;
  layout(location=8) in vec3 normalCos;
  layout(location=9) in vec3 normalSin;
  layout(location=10) in vec4 pigment;
  layout(location=11) in vec2 mapping;
  uniform mat4 mvp;
  uniform mat3 rotation;
  uniform vec4 waves;
  uniform vec2 highWave;
  out vec3 world;
  out vec3 normal;
  out vec3 surface;
  out vec3 base;
  out vec2 uv;
  flat out int material;
  void main() {
    vec3 position = anchor + c1*waves.x + s1*waves.y + c2*waves.z + s2*waves.w
                          + c3*highWave.x + s3*highWave.y;
    normal = rotation * (normal0 + normalCos*waves.x + normalSin*waves.y);
    base = anchor;
    world = rotation * position;
    surface = pigment.rgb;
    material = int(pigment.a*255.+.5);
    uv = mapping;
    gl_Position = mvp*vec4(position,1.);
  }`;

  const fragment = `#version 300 es
  precision highp float;
  in vec3 world;
  in vec3 normal;
  in vec3 surface;
  in vec3 base;
  in vec2 uv;
  flat in int material;
  uniform sampler2D reflectance;
  uniform float time;
  uniform float opacity;
  uniform float fog;
  uniform vec3 tint;
  uniform int kind;
  out vec4 pixel;

  float refractedLight(vec3 pos) {
    vec2 q = (pos.xz + pos.y*vec2(.42,.57))*31.;
    q += vec2(sin(q.y*.65 + time*.86),cos(q.x*.48 - time*.66));
    float crest = sin(q.x*.84+time*.8) + sin(q.y*.71-time*.6) + sin((q.y+q.x)*.96);
    return pow(max(0.,1.-abs(crest)*.65),4.);
  }

  void main() {
    vec3 n = normal*inversesqrt(max(dot(normal,normal),1e-7));
    if (n.z < 0.) n = -n;
    float edge = pow(max(0.,1.-n.z),2.);
    float daylight = max(0.,dot(n,vec3(-.29,.829,.478)));
    float skim = max(0.,dot(n,vec3(-.2,.574,.794)));
    float caustic = refractedLight(world)*daylight;
    vec3 rgb;
    float a = opacity;
    if (kind == 3) {
      // The shell, petal structures, fluttering oral arms and independent
      // fishing filaments use different responses to the same refracted light.
      float pulse = .5+.5*sin(time*2.5-23.*base.y);
      if (material == 0) {
        float az = atan(base.z+.015,base.x-.028);
        float spoke = pow(.5+.5*cos(16.*az+.45*sin(base.y*34.)),11.);
        float gleam = pow(skim,25.);
        vec3 violet = mix(vec3(.44,.28,.94),vec3(.54,.92,1.),edge+.28*daylight);
        rgb = violet + vec3(.37,.22,.35)*(spoke*.69 + pulse*.29) +
              vec3(.53,.62,.66)*(gleam+edge+caustic*.5);
        a *= min(.94,.40 + edge*.53 + spoke*.17 + gleam*.25);
      } else {
        rgb = surface * (.79+.23*pulse) + vec3(.25,.12,.36)*(daylight+edge);
        a *= material == 5 ? .76 : .78+.13*pulse;
      }
    } else {
      vec3 skin = surface;
      if (kind > 0) {
        vec2 sampleRG = texture(reflectance, uv).rg;
        float light = material == 1 ? sampleRG.g : sampleRG.r;
        if (kind == 2) {
          skin = mix(vec3(.17,.064,.022),vec3(.92,.48,.075),smoothstep(.14,.74,light));
          skin = mix(skin, vec3(1.,.966,.65), smoothstep(.65,1.,light));
        } else {
          skin = mix(vec3(.034,.104,.182),vec3(.17,.425,.61),smoothstep(.10,.8,light));
          skin = mix(skin, vec3(.67,.896,.945),smoothstep(.68,1.,light));
        }
      }
      vec3 rim = kind == 2 ? vec3(1.,.69,.26) : vec3(.26,.82,.97);
      vec3 light = mix(vec3(.57,.71,.82),vec3(1.22,1.21,1.15),daylight);
      rgb = skin*light + rim*(edge*.27 + pow(skim,38.)*.20 + caustic*.184);
      rgb += skin*caustic*.13;
    }
    pixel = vec4(mix(rgb,tint,clamp(fog,0.,1.)),a);
  }`;

  function compile(gl,type,src) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) {
      const error = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw Error('Ocean visitors shader: '+error);
    }
    return shader;
  }

  window.OceanVisitors3D = async function OceanVisitors3D(gl) {
    const data = await Promise.all(models.map(packet));
    const program = gl.createProgram();
    for (const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader = compile(gl,type,src);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    const u = Object.fromEntries(['mvp','rotation','waves','highWave','reflectance','kind','time','opacity','fog','tint']
      .map(k=>[k,gl.getUniformLocation(program,k)]));
    const vaoMap = new Map();
    const texture = gl.createTexture();
    const buffers = [];
    for (let i=0; i<models.length; i++) {
      const bytes = data[i];
      const [magic,nv,ni,w,h,k,stride] = new Uint32Array(bytes,0,8);
      const vertexBytes = nv*stride;
      const pixels = 32 + vertexBytes + ni*2;
      if (magic!==0x3256534f || stride!==60 || pixels + w*h*2 !== bytes.byteLength)
        throw Error('Invalid ocean model: '+models[i]);
      const vao = gl.createVertexArray();
      const vertexBuffer = gl.createBuffer();
      const indexBuffer = gl.createBuffer();
      buffers.push(vertexBuffer,indexBuffer);
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,vertexBuffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(bytes,32,vertexBytes),gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexBuffer);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(bytes,32+vertexBytes,ni),gl.STATIC_DRAW);
      function attribute(id,size,type,offset) {
        gl.enableVertexAttribArray(id);
        gl.vertexAttribPointer(id,size,type,true,stride,offset);
      }
      for (let a=0;a<7;a++) attribute(a,3,gl.SHORT,a*6);
      for (let a=0;a<3;a++) attribute(7+a,3,gl.BYTE,42+a*3);
      attribute(10,4,gl.UNSIGNED_BYTE,51);
      attribute(11,2,gl.UNSIGNED_SHORT,56);
      vaoMap.set(models[i],{vao,ni,k});
      if (w && h) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D,texture);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,w,h,0,gl.RG,gl.UNSIGNED_BYTE,new Uint8Array(bytes,pixels));
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.bindTexture(gl.TEXTURE_2D,null);
      }
    }
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER,null);
    const identity = new Float32Array([1,0,0,0,1,0,0,0,1]);
    const defaultTint = new Float32Array([.04,.436,.646]);

    function draw(species,p) {
      const mesh=vaoMap.get(species==='gold'?'whale':species);
      if (!mesh || p.opacity<=0) return;
      gl.useProgram(program);
      gl.bindVertexArray(mesh.vao);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.uniform1i(u.reflectance,0);
      gl.uniform1i(u.kind,species==='whale'?1:species==='gold'?2:species==='jelly'?3:0);
      gl.uniformMatrix4fv(u.mvp,false,p.mvp);
      gl.uniformMatrix3fv(u.rotation,false,p.rotation || identity);
      const angle = (p.phase || 0)*Math.PI*2;
      gl.uniform4f(u.waves,Math.cos(angle),Math.sin(angle),Math.cos(angle*2),Math.sin(angle*2));
      gl.uniform2f(u.highWave,Math.cos(angle*mesh.k),Math.sin(angle*mesh.k));
      gl.uniform1f(u.time,p.time || 0);
      gl.uniform1f(u.opacity,p.opacity ?? 1);
      gl.uniform1f(u.fog,p.fog || 0);
      gl.uniform3fv(u.tint,p.tint || defaultTint);
      // During a fade, shade only the closest solid surface. Otherwise the
      // far flank and the roots of the flippers show through the near flank.
      // The shared context uses LESS and all colour channels on at entry.
      const nearest = species !== 'jelly' && p.opacity < .985;
      if (nearest) {
        gl.colorMask(false,false,false,false);
        gl.drawElements(gl.TRIANGLES,mesh.ni,gl.UNSIGNED_SHORT,0);
        gl.colorMask(true,true,true,true);
        gl.depthFunc(gl.EQUAL);
      }
      gl.drawElements(gl.TRIANGLES,mesh.ni,gl.UNSIGNED_SHORT,0);
      if (nearest) gl.depthFunc(gl.LESS);
      gl.bindVertexArray(null);
    }
    function dispose() {
      for (const mesh of vaoMap.values()) gl.deleteVertexArray(mesh.vao);
      for (const b of buffers) gl.deleteBuffer(b);
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
      vaoMap.clear();
    }
    return {draw,dispose};
  };
})();
