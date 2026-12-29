// Revolve a glazed ceramic profile around the vertical axis. Only the empty
// plate is modeled. The actual food is always the current restaurant image.
export function createPlate(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
  if (!gl) return;
  const program = gl.createProgram();
  const shaders = [];
  const buffer = gl.createBuffer();
  const dispose = () => {
    gl.deleteBuffer(buffer);
    shaders.forEach(s => gl.deleteShader(s));
    gl.deleteProgram(program);
  };
  function compile(type, body) {
    const shader = gl.createShader(type);
    shaders.push(shader);
    gl.shaderSource(shader, '#version 300 es\n' + body);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  compile(gl.VERTEX_SHADER, `
    layout(location=0) in vec3 point;
    layout(location=1) in vec3 normal;
    layout(location=2) in float trim;
    uniform float progress;
    out vec3 N;
    out float gold;
    void main(){
      float pitch = .35 + progress * .38;
      float c=cos(pitch), s=sin(pitch);
      mat3 camera=mat3(1,0,0, 0,c,s, 0,-s,c);
      vec3 view=camera*point;
      float depth=3.7-view.z;
      float zoom=2.3+.48*progress;
      gl_Position=vec4(view.x*zoom, view.y*zoom*1.5 - depth*(.54-.28*progress), -view.z, depth);
      N=camera*normal;
      gold=trim;
    }`);
  compile(gl.FRAGMENT_SHADER, `
    precision mediump float;
    in vec3 N;
    in float gold;
    out vec4 color;
    void main(){
      vec3 L=normalize(vec3(-.48,.73,.55));
      vec3 n=normalize(N);
      float gloss=pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),32.);
      vec3 albedo=mix(vec3(1.,.935,.835),vec3(.91,.54,.16),gold);
      color=vec4(albedo*(.43+.58*max(dot(n,L),0.))+.47*gloss,1.);
    }`);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { dispose(); return; }
  gl.useProgram(program);
  const uniform = gl.getUniformLocation(program, 'progress');
  const profile = [[0,0],[.54,0],[.66,.012],[.81,.07],[.93,.104],[.95,.11],[.99,.11],[1,.096],[.99,.069],[.65,-.07],[.53,-.1],[0,-.1]];
  const vertices = [];
  const segments = 96;
  for (let j=1; j<profile.length; j++) {
    const [r,h] = profile[j-1], [r2,h2] = profile[j];
    for (let i=0; i<segments; i++) {
      for (const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]) {
        const theta = (i+a)*Math.PI*2/segments;
        const x = Math.cos(theta), z = Math.sin(theta);
        vertices.push(x*(b?r2:r), b?h2:h, z*(b?r2:r), x*(h-h2), r2-r, z*(h-h2), j===5 || j===7 ? 1 : 0);
      }
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  [3,3,1].forEach((size,i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,size,gl.FLOAT,false,28,i*12);
  });
  gl.enable(gl.DEPTH_TEST);
  return {
    draw(progress) {
      const width = Math.min(1050, Math.round(canvas.clientWidth * Math.min(1.5, devicePixelRatio)));
      if (width !== canvas.width) {
        canvas.width = width;
        canvas.height = Math.round(width/1.5);
        gl.viewport(0,0,width,canvas.height);
      }
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(uniform,progress);
      gl.drawArrays(gl.TRIANGLES,0,vertices.length/7);
    },
    dispose,
  };
}
