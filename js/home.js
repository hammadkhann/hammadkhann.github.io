(function () {
  var canvas = document.getElementById("mesh");
  var title = document.getElementById("kinetic");
  if (!canvas || !title) return;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var gl = canvas.getContext("webgl", { antialias: false, alpha: false });
  var pointer = { x: 0.5, y: 0.4 };
  var visible = true;
  var start = performance.now();

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.floor(canvas.clientWidth * dpr);
    canvas.height = Math.floor(canvas.clientHeight * dpr);
    if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
  }

  var frag = [
    "precision mediump float;",
    "uniform vec2 u_res;",
    "uniform float u_time;",
    "uniform vec2 u_ptr;",
    "float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}",
    "float noise(vec2 p){",
    "  vec2 i=floor(p); vec2 f=fract(p);",
    "  float a=hash(i); float b=hash(i+vec2(1.0,0.0));",
    "  float c=hash(i+vec2(0.0,1.0)); float d=hash(i+vec2(1.0,1.0));",
    "  vec2 u=f*f*(3.0-2.0*f);",
    "  return mix(a,b,u.x)+(c-a)*u.y*(1.0-u.x)+(d-b)*u.x*u.y;",
    "}",
    "void main(){",
    "  vec2 uv=gl_FragCoord.xy/u_res;",
    "  vec2 p=uv*3.0;",
    "  float n=noise(p+u_time*0.05);",
    "  float m=noise(p*1.7-u_time*0.03+u_ptr);",
    "  vec3 c1=vec3(0.62,0.28,0.10);",
    "  vec3 c2=vec3(0.22,0.34,0.16);",
    "  vec3 c3=vec3(0.86,0.58,0.22);",
    "  vec3 col=mix(c1,c2,n);",
    "  col=mix(col,c3,m*0.75);",
    "  float g=hash(gl_FragCoord.xy+u_time)*0.12;",
    "  col+=g;",
    "  float vig=smoothstep(1.15,0.15,length(uv-0.5));",
    "  col*=0.78+0.22*vig;",
    "  gl_FragColor=vec4(col,1.0);",
    "}"
  ].join("\n");

  function compile(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }

  var prog = null;
  if (gl) {
    prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.0,1.0);}"));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, frag));
    gl.linkProgram(prog);
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  }

  function draw(now) {
    if (!gl || !prog) return;
    gl.useProgram(prog);
    gl.uniform2f(gl.getUniformLocation(prog, "u_res"), canvas.width, canvas.height);
    gl.uniform1f(gl.getUniformLocation(prog, "u_time"), reduced ? 0 : (now - start) / 1000);
    gl.uniform2f(gl.getUniformLocation(prog, "u_ptr"), pointer.x, pointer.y);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function tick(now) {
    if (!visible) return;
    draw(now || performance.now());
    if (!reduced) requestAnimationFrame(tick);
  }

  function move(x, y) {
    var r = canvas.getBoundingClientRect();
    pointer.x = (x - r.left) / r.width;
    pointer.y = 1 - (y - r.top) / r.height;
    if (!reduced) {
      var dx = (pointer.x - 0.5) * 18;
      var dy = (0.5 - pointer.y) * 10;
      var stretch = 110 + pointer.x * 30;
      title.style.transform = "translate(" + dx + "px," + dy + "px)";
      title.style.fontStretch = stretch + "%";
    }
  }

  window.addEventListener("pointermove", function (e) { move(e.clientX, e.clientY); });
  window.addEventListener("scroll", function () {
    if (reduced) return;
    var y = Math.min(window.scrollY / 400, 1);
    title.style.letterSpacing = (-0.04 + y * 0.02) + "em";
  }, { passive: true });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = !!(entries[0] && entries[0].isIntersecting);
      if (visible) tick(performance.now());
    }).observe(canvas);
  }
  window.addEventListener("resize", function () { resize(); draw(performance.now()); });
  resize();
  draw(performance.now());
  if (!reduced) requestAnimationFrame(tick);
})();
