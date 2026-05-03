const canvas = document.querySelector("canvas");
const webgl = canvas.getContext("webgl");

// --- Shaders ---
const vertexshader = webgl.createShader(webgl.VERTEX_SHADER);
const fragmentshader = webgl.createShader(webgl.FRAGMENT_SHADER);













webgl.shaderSource(vertexshader, `
  attribute vec3 pos;
  attribute vec3 color;
  varying vec3 vColor;
  uniform mat4 umatrix;
  void main() {
    gl_Position = umatrix * vec4(pos, 1.0);
    vColor = color;
  }
`);

webgl.shaderSource(fragmentshader, `
  precision mediump float;
  varying vec3 vColor;
  void main() {
    gl_FragColor = vec4(vColor, 1.0);
  }
`);

webgl.compileShader(vertexshader);
webgl.compileShader(fragmentshader);

// --- Program ---
const program = webgl.createProgram();
webgl.attachShader(program, vertexshader);
webgl.attachShader(program, fragmentshader);
webgl.linkProgram(program);
webgl.useProgram(program);

const posloc = webgl.getAttribLocation(program, "pos");
const colorloc = webgl.getAttribLocation(program, "color");
const matloc = webgl.getUniformLocation(program,"umatrix");

// Cube vertices
const vertices = new Float32Array([
  -0.5,-0.5, 0.5, 1,0,0,
   0.5,-0.5, 0.5, 0,1,0,
   0.5, 0.5, 0.5, 0,0,1,
  -0.5, 0.5, 0.5, 1,1,0,
  -0.5,-0.5,-0.5, 0,1,1,
   0.5,-0.5,-0.5, 1,0,1,
   0.5, 0.5,-0.5, 0.5,0.5,0.5,
  -0.5, 0.5,-0.5, 0.2,0.8,0.2
]);

// Indices
const indices = new Uint16Array([
  0,1,2, 0,2,3,
  4,6,5, 4,7,6,
  4,0,3, 4,3,7,
  1,5,6, 1,6,2,
  3,2,6, 3,6,7,
  4,5,1, 4,1,0
]);

// Buffers
const vbuffer = webgl.createBuffer();
webgl.bindBuffer(webgl.ARRAY_BUFFER, vbuffer);
webgl.bufferData(webgl.ARRAY_BUFFER, vertices, webgl.STATIC_DRAW);

const stride = 6 * Float32Array.BYTES_PER_ELEMENT;
webgl.vertexAttribPointer(posloc, 3, webgl.FLOAT, false, stride, 0);
webgl.enableVertexAttribArray(posloc);
webgl.vertexAttribPointer(colorloc, 3, webgl.FLOAT, false, stride, 3 * Float32Array.BYTES_PER_ELEMENT);
webgl.enableVertexAttribArray(colorloc);

const ibuffer = webgl.createBuffer();
webgl.bindBuffer(webgl.ELEMENT_ARRAY_BUFFER, ibuffer);
webgl.bufferData(webgl.ELEMENT_ARRAY_BUFFER, indices, webgl.STATIC_DRAW);

// Matrix helpers
function rotX(theta) {
  const c = Math.cos(theta), s = Math.sin(theta);
  return new Float32Array([
    1,0,0,0,
    0,c,-s,0,
    0,s,c,0,
    0,0,0,1
  ]);
}
function rotY(theta) {
  const c = Math.cos(theta), s = Math.sin(theta);
  return new Float32Array([
    c,0,s,0,
    0,1,0,0,
   -s,0,c,0,
    0,0,0,1
  ]);
}
function rotZ(theta) {
  const c = Math.cos(theta), s = Math.sin(theta);
  return new Float32Array([
    c,-s,0,0,
    s,c,0,0,
    0,0,1,0,
    0,0,0,1
  ]);
}
function perspective(fov, aspect, near, far) {
  const f = 1.0 / Math.tan(fov/2);
  const nf = 1/(near-far);
  return new Float32Array([
    f/aspect,0,0,0,
    0,f,0,0,
    0,0,(far+near)*nf,-1,
    0,0,(2*far*near)*nf,0
  ]);
}
function translate(z) {
  return new Float32Array([
    1,0,0,0,
    0,1,0,0,
    0,0,1,0,
    0,0,z,1
  ]);
}
function multiply(a,b) {
  const out = new Float32Array(16);
  for(let i=0;i<4;i++){
    for(let j=0;j<4;j++){
      out[i*4+j] = a[i*4+0]*b[0*4+j] + a[i*4+1]*b[1*4+j] + a[i*4+2]*b[2*4+j] + a[i*4+3]*b[3*4+j];
    }
  }
  return out;
}

// Render loop
let theta = 0;
function render() {
  theta += 0.01;
  let mat = rotX(theta);
  mat = multiply(rotY(theta), mat);
  mat = multiply(rotZ(theta), mat);

  // Move cube backwards so it's inside the frustum
  mat = multiply(translate(-2.5), mat);

  // Apply perspective
  const proj = perspective(Math.PI/4, canvas.width/canvas.height, 0.1, 10);
  mat = multiply(proj, mat);

  webgl.uniformMatrix4fv(matloc, false, mat);

  webgl.clearColor(0.9,0.9,0.9,1.0);
  webgl.clear(webgl.COLOR_BUFFER_BIT | webgl.DEPTH_BUFFER_BIT);
  webgl.enable(webgl.DEPTH_TEST);
  webgl.drawElements(webgl.TRIANGLES, indices.length, webgl.UNSIGNED_SHORT, 0);

  requestAnimationFrame(render);
}
render();
