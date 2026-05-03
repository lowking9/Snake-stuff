/*
const canvas = document.querySelector(`canvas`);
const webgl = canvas.getContext(`webgl`);

// Shaders
const vertexshader = webgl.createShader(webgl.VERTEX_SHADER);
const fragmentshader = webgl.createShader(webgl.FRAGMENT_SHADER);

webgl.shaderSource(vertexshader, `
    attribute vec3 pos;

    attribute vec3 col;
    varying vec3 color;  

    uniform vec2 shift;

    uniform mat4 umatrix;

    attributribute vec2 atexcoord;
    varying vec2 vtexcoorod;
    void main() {
        gl_Position = umatrix * vec4(pos, 1.0) + vec4(shift.x, shift.y, 0.0, 0.0);
        color = col;
        vtexcoord = atexcoord;
    }`);

webgl.shaderSource(fragmentshader, `
    precision mediump float;
    
    varying vec3 color;
    void main() {
        gl_FragColor = vec4(color, 1.0);
    }`);

webgl.compileShader(vertexshader);
webgl.compileShader(fragmentshader);

//program
const program = webgl.createProgram();
webgl.attachShader(program, vertexshader);
webgl.attachShader(program, fragmentshader);
webgl.linkProgram(program);
webgl.useProgram(program);



//buffer
const vertices = new Float32Array([
    // Front face (z = 0.5)
    -0.5, -0.5, 0.5,  0.0, 0.0, 0.0,  // bottom-left
     0.5, -0.5, 0.5,  0.0, 0.0, 0.0,  // bottom-right
     0.5,  0.5, 0.5,  0.0, 1.0, 0.0,  // top-right
    -0.5,  0.5, 0.5,  0.0, 1.0, 1.0,  // top-left

    // Back face (z = -0.5)
    -0.5, -0.5, -0.5, 0.0, 1.0, 1.0,  // bottom-left
     0.5, -0.5, -0.5, 0.0, 0.0, 1.0,  // bottom-right
     0.5,  0.5, -0.5, 1.0, 0.0, 1.0,  // top-right
    -0.5,  0.5, -0.5, 1.0, 1.0, 1.0   // top-left
]);

// Indices for two quads (front and back), each made of 2 triangles
const indices = new Uint16Array([
    0,1,2,
    0,2,3,
    4,5,6,
    4,6,7,
    0,4,3,
    4,3,7,
    1,5,2,
    2,5,6

]);

// Create vertex buffer
const vbuffer = webgl.createBuffer();
webgl.bindBuffer(webgl.ARRAY_BUFFER, vbuffer);
webgl.bufferData(webgl.ARRAY_BUFFER, vertices, webgl.STATIC_DRAW);

// Create index buffer
const ibuffer = webgl.createBuffer();
webgl.bindBuffer(webgl.ELEMENT_ARRAY_BUFFER, ibuffer);
webgl.bufferData(webgl.ELEMENT_ARRAY_BUFFER, indices, webgl.STATIC_DRAW);

// Matrix
const matloc = webgl.getUniformLocation(program, `umatrix`);
let theta = 1.0
function identity() { 
    return new Float32Array([
        1,0,0,0,
        0,1,0,0,
        0,0,1,0,
        0,0,0,1
    ]);
}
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

// Attributes
const stride = (3+3)*Float32Array.BYTES_PER_ELEMENT;
const posloc = webgl.getAttribLocation(program, `pos`);
const colloc = webgl.getAttribLocation(program, `col`);
webgl.enableVertexAttribArray(posloc);
webgl.enableVertexAttribArray(colloc);
webgl.vertexAttribPointer(posloc, 3, webgl.FLOAT, false, stride, 0);
webgl.vertexAttribPointer(colloc, 3, webgl.FLOAT, false, stride, 3 * Float32Array.BYTES_PER_ELEMENT);
const shiftloc = webgl.getUniformLocation(program, "shift");
webgl.uniform2f(shiftloc, 0.0, 0.0);

function draw(){
    webgl.uniformMatrix4fv(matloc,false,identity());
    webgl.enable(webgl.DEPTH_TEST); // enable depth testing
theta += 0.02;
    webgl.clearColor(0.0,0.4,0.0,1.0)
    webgl.clear(webgl.COLOR_BUFFER_BIT)
    webgl.drawElements(webgl.TRIANGLES, indices.length, webgl.UNSIGNED_SHORT, 0);

    requestAnimationFrame(draw);
}

draw()*/

/*
const canvas = document.querySelector("canvas");
const webgl = canvas.getContext("webgl");

// --- Shaders ---
const vertexshader = webgl.createShader(webgl.VERTEX_SHADER);
const fragmentshader = webgl.createShader(webgl.FRAGMENT_SHADER);

webgl.shaderSource(vertexshader, `
  uniform vec2 shift;
  attribute vec3 pos;
  attribute vec3 color;
  varying vec3 vColor;
  uniform mat4 umatrix;
  void main() {
    gl_Position = umatrix * vec4(pos, 1.0) + vec4(shift.x, shift.y, 0.0, 0.0);
    gl_PointSize = 20.0;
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

webgl.compileShader(fragmentshader);
webgl.compileShader(vertexshader);

// --- Program ---
const program = webgl.createProgram();
webgl.attachShader(program, vertexshader);
webgl.attachShader(program, fragmentshader);
webgl.linkProgram(program);
webgl.useProgram(program);

const posloc = webgl.getAttribLocation(program, "pos");
const colorloc = webgl.getAttribLocation(program, "color");
const shiftloc = webgl.getUniformLocation(program, "shift");
const matloc = webgl.getUniformLocation(program,"umatrix");

// --- Matrix stuff ---
let theta = 0;
function rotY(theta) {
  const c = Math.cos(theta), s = Math.sin(theta);
  return new Float32Array([
    c, 0, s, 0,
    0, 1, 0, 0,
   -s, 0, c, 0,
    0, 0, 0, 1
  ]);
}
function identity(){
  return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
}

// --- Grid with colors ---
function grid() {
  const verts = [];
  for (let i = -1.0; i <= 1.0; i += 0.1) {
    verts.push(i, 1.0, 1.0, 0.0, 0.0);
    verts.push(i,-1.0, 0.0, 0.0, 1.0);
  }
  for (let j = -1.0; j <= 1.0; j += 0.1) {
    verts.push(-1.0, j, 0.0, 1.0, 0.0);
    verts.push( 1.0, j, 1.0, 1.0, 0.0);
  }

  const vert = new Float32Array(verts);
  const buffer = webgl.createBuffer();
  webgl.bindBuffer(webgl.ARRAY_BUFFER, buffer);
  webgl.bufferData(webgl.ARRAY_BUFFER, vert, webgl.STATIC_DRAW);

  const stride = 5 * Float32Array.BYTES_PER_ELEMENT;
  webgl.enableVertexAttribArray(posloc);
  webgl.vertexAttribPointer(posloc, 2, webgl.FLOAT, false, stride, 0);
  webgl.enableVertexAttribArray(colorloc);
  webgl.vertexAttribPointer(colorloc, 3, webgl.FLOAT, false, stride, 2 * Float32Array.BYTES_PER_ELEMENT);

  webgl.uniform2f(shiftloc, 0.0, 0.0);
  webgl.uniformMatrix4fv(matloc,false,identity());
  webgl.drawArrays(webgl.LINES, 0, vert.length / 5);
}

// --- Snake movement ---
let x = 0.0, y = 0.0;
let speedx = 0.0, speedy = 0.0;
webgl.uniform2f(shiftloc, x, y);

document.onkeydown = function(event){
  switch(event.key){
    case `w`:speedx = 0.0; speedy = 0.009; break;
    case `s`:speedx = 0.0; speedy = -0.009; break;
    case `d`:speedx = 0.009; speedy = 0.0; break;
    case `a`:speedx = -0.009; speedy = 0.0; break;
    case `p`:speedx = 0.0; speedy = 0.0; break;
    case " ":speedx = 0.0; speedy = 0.0; break;
    case `ArrowUp`:speedx = 0.0; speedy = 0.009; break;
    case `ArrowDown`:speedx = 0.0; speedy = -0.009; break;
    case `ArrowRight`:speedx = 0.009; speedy = 0.0; break;
    case `ArrowLeft`:speedx = -0.009; speedy = 0.0; break;
  }
};

function bounce(){
  if(x >= 1 || x<= -1){ speedx = -speedx; }
  if(y >= 1 || y <= -1){ speedy = -speedy; }
}


//dandom occurance of the ball
let cubePos = [Math.random()*2-1, Math.random()*2-1];

// --- Rotating cube ---
function wonderball(){
  const vertb = new Float32Array([
    // Front 
    -0.05,-0.05, 0.05, 1.0,0.0,0.0,
     0.05,-0.05, 0.05, 0.0,1.0,0.0,
     0.05, 0.05, 0.05, 0.0,0.0,1.0,
    -0.05,-0.05, 0.05, 0.6,0.0,0.0,
     0.05, 0.05, 0.05, 1.0,0.7,0.0,
    -0.05, 0.05, 0.05, 0.0,0.0,0.0,

    // Back 
    -0.05,-0.05,-0.05, 0.0,1.0,0.0,
     0.05, 0.05,-0.05, 0.0,1.0,0.0,
     0.05,-0.05,-0.05, 0.0,1.0,0.0,
    -0.05,-0.05,-0.05, 0.0,1.0,0.0,
    -0.05, 0.05,-0.05, 0.0,1.0,0.0,
     0.05, 0.05,-0.05, 0.0,1.0,0.0,

    // Left 
    -0.05,-0.05,-0.05, 0.0,0.0,1.0,
    -0.05,-0.05, 0.05, 0.0,0.0,1.0,
    -0.05, 0.05, 0.05, 0.0,0.0,1.0,
    -0.05,-0.05,-0.05, 0.0,0.0,1.0,
    -0.05, 0.05, 0.05, 0.0,0.0,1.0,
    -0.05, 0.05,-0.05, 0.0,0.0,1.0,

    // Right 
     0.05,-0.05,-0.05, 1.0,1.0,0.0,
     0.05, 0.05, 0.05, 1.0,1.0,0.0,
     0.05,-0.05, 0.05, 1.0,1.0,0.0,
     0.05,-0.05,-0.05, 1.0,1.0,0.0,
     0.05, 0.05,-0.05, 1.0,1.0,0.0,
     0.05, 0.05, 0.05, 1.0,1.0,0.0,

    // Top 
    -0.05, 0.05,-0.05, 0.0,1.0,1.0,
     0.05, 0.05, 0.05, 0.0,1.0,1.0,
     0.05, 0.05,-0.05, 0.0,1.0,1.0,
    -0.05, 0.05,-0.05, 0.0,1.0,1.0,
    -0.05, 0.05, 0.05, 0.0,1.0,1.0,
     0.05, 0.05, 0.05, 0.0,1.0,1.0,

    // Bottom
    -0.05,-0.05,-0.05, 1.0,0.0,1.0,
     0.05,-0.05,-0.05, 1.0,0.0,1.0,
     0.05,-0.05, 0.05, 1.0,0.0,1.0,
    -0.05,-0.05,-0.05, 1.0,0.0,1.0,
     0.05,-0.05, 0.05, 1.0,0.0,1.0,
    -0.05,-0.05, 0.05, 1.0,0.0,1.0
  ]);

  const buffer = webgl.createBuffer();
  webgl.bindBuffer(webgl.ARRAY_BUFFER, buffer);
  webgl.bufferData(webgl.ARRAY_BUFFER, vertb, webgl.STATIC_DRAW);

  const stride = 6 * Float32Array.BYTES_PER_ELEMENT;
  webgl.enableVertexAttribArray(posloc);
  webgl.vertexAttribPointer(posloc, 3, webgl.FLOAT, false, stride, 0);

  webgl.enableVertexAttribArray(colorloc);
  webgl.vertexAttribPointer(colorloc, 3, webgl.FLOAT, false, stride, 3 * Float32Array.BYTES_PER_ELEMENT);

  theta += 0.02;
  webgl.uniformMatrix4fv(matloc, false, rotY(theta));
  webgl.uniform2f(shiftloc, cubePos[0], cubePos[1]);

  webgl.drawArrays(webgl.TRIANGLES, 0, vertb.length / 6);
}

// --- Collision with cube ---
function Collision() {
  let dx = x - cubePos[0];
  let dy = y - cubePos[1];
  if (Math.sqrt(dx*dx + dy*dy) < 0.1) {
    snakeLength += 5;
    cubePos = [Math.random()*2-1, Math.random()*2-1];
  }
}

// --- Snake path ---
let path = [0.0, 0.0, 0.0, 0.0, 1.0];
let snakeLength = 10;

function drawPoint() {
  x += speedx; y += speedy;
  path.push(x, y, 0.0, 0.0, 0.0);

  if (path.length > snakeLength * 5) { path.splice(0, 5); }

  const vert = new Float32Array(path);
  const buffer = webgl.createBuffer();
  webgl.bindBuffer(webgl.ARRAY_BUFFER, buffer);
  webgl.bufferData(webgl.ARRAY_BUFFER, vert, webgl.STATIC_DRAW);

  const stride = 5 * Float32Array.BYTES_PER_ELEMENT;
  webgl.enableVertexAttribArray(posloc);
  webgl.vertexAttribPointer(posloc, 2, webgl.FLOAT, false, stride, 0);
  webgl.enableVertexAttribArray(colorloc);
  webgl.vertexAttribPointer(colorloc, 3, webgl.FLOAT, false, stride, 2 * Float32Array.BYTES_PER_ELEMENT);

  webgl.uniform2f(shiftloc, 0,0);
  webgl.uniformMatrix4fv(matloc,false,identity());
  webgl.drawArrays(webgl.LINE_STRIP, 0, vert.length/5);
}
let zzz = 0.0;
// --- Main loop ---
function draw(){
  webgl.clearColor(0.5, 0.5, 0.5, 1);
  webgl.clear(webgl.COLOR_BUFFER_BIT | webgl.DEPTH_BUFFER_BIT);
  webgl.enable(webgl.DEPTH_TEST);

  webgl.disable(webgl.DEPTH_TEST);
  grid(); //this gives me wied colors if ion do this
  webgl.enable(webgl.DEPTH_TEST);
  drawPoint();
  bounce();
  wonderball();
  Collision();

  if(zzz <= 0.0){
    alert("this is simple juss, and it all start on ur move use the arrowws or w,a,s,d and \n go for the cube")
  }
  zzz++;
  requestAnimationFrame(draw);
}

draw();
*/

/*const canvas = document.querySelector("canvas");
const webgl = canvas.getContext("webgl");

// --- Shaders ---
const vertexshader = webgl.createShader(webgl.VERTEX_SHADER);
const fragmentshader = webgl.createShader(webgl.FRAGMENT_SHADER);

webgl.shaderSource(vertexshader, `
  attribute vec3 pos;
  uniform mat4 uMatrix;
  void main() {
    gl_Position = uMatrix * vec4(pos, 1.0);
  }
`);

webgl.shaderSource(fragmentshader, `
  void main() {
    gl_FragColor = vec4(0.0, 0.0, 1.0, 1.0);
  }
`);

webgl.compileShader(fragmentshader);
webgl.compileShader(vertexshader);

// --- Program ---
const program = webgl.createProgram();
webgl.attachShader(program, vertexshader);
webgl.attachShader(program, fragmentshader);
webgl.linkProgram(program);
webgl.useProgram(program);

const posloc = webgl.getAttribLocation(program, "pos");
const uMatrixLoc = webgl.getUniformLocation(program, "uMatrix");

// --- Cube Vertices ---
const cubeVertices = new Float32Array([
  // Front
  -0.05,-0.05, 0.05,   0.05,-0.05, 0.05,   0.05, 0.05, 0.05,
  -0.05,-0.05, 0.05,   0.05, 0.05, 0.05,  -0.05, 0.05, 0.05,
  // Back
  -0.05,-0.05,-0.05,  -0.05, 0.05,-0.05,   0.05, 0.05,-0.05,
  -0.05,-0.05,-0.05,   0.05, 0.05,-0.05,   0.05,-0.05,-0.05,
  // Left
  -0.05,-0.05,-0.05,  -0.05,-0.05, 0.05,  -0.05, 0.05, 0.05,
  -0.05,-0.05,-0.05,  -0.05, 0.05, 0.05,  -0.05, 0.05,-0.05,
  // Right
   0.05,-0.05,-0.05,   0.05, 0.05,-0.05,   0.05, 0.05, 0.05,
   0.05,-0.05,-0.05,   0.05, 0.05, 0.05,   0.05,-0.05, 0.05,
  // Top
  -0.05, 0.05,-0.05,  -0.05, 0.05, 0.05,   0.05, 0.05, 0.05,
  -0.05, 0.05,-0.05,   0.05, 0.05, 0.05,   0.05, 0.05,-0.05,
  // Bottom
  -0.05,-0.05,-0.05,   0.05,-0.05,-0.05,   0.05,-0.05, 0.05,
  -0.05,-0.05,-0.05,   0.05,-0.05, 0.05,  -0.05,-0.05, 0.05
]);

const cubeBuffer = webgl.createBuffer();
webgl.bindBuffer(webgl.ARRAY_BUFFER, cubeBuffer);
webgl.bufferData(webgl.ARRAY_BUFFER, cubeVertices, webgl.STATIC_DRAW);

// --- Snake Logic ---
let x = 0.0, y = 0.0;
let speedx = 0.0, speedy = 0.0;
let path = [0.0, 0.0];
let snakeLength = 10;

document.onkeydown = function(event){
  switch(event.key){
    case `w`:speedx = 0.0; speedy = 0.009; break;
    case `s`:speedx = 0.0; speedy = -0.009; break;
    case `d`:speedx = 0.009; speedy = 0.0; break;
    case `a`:speedx = -0.009; speedy = 0.0; break;
    case `p`:speedx = 0.0; speedy = 0.0; break;
  }
};

// --- Cube Spawn ---
let cubePos = [Math.random()*2-1, Math.random()*2-1];
let angle = 0;

function respawnCube() {
  cubePos = [Math.random()*2-1, Math.random()*2-1];
}

// --- Collision ---
function Collision() {
  let dx = x - cubePos[0];
  let dy = y - cubePos[1];
  if (Math.sqrt(dx*dx + dy*dy) < 0.05) {
    snakeLength += 5;
    respawnCube();
  }
}

// --- Manual Matrix Builder (rotation Y + translation only) ---
function makeMatrix(tx, ty, tz, angleY) {
  const c = Math.cos(angleY);
  const s = Math.sin(angleY);
  return new Float32Array([
    c, 0, s, 0,
    0, 1, 0, 0,
   -s, 0, c, 0,
    tx, ty, tz, 1
  ]);
}

// --- Draw Cube ---
function drawCube(){
  angle += 0.02;
  const mvp = makeMatrix(cubePos[0], cubePos[1], 0.0, angle);

  webgl.bindBuffer(webgl.ARRAY_BUFFER, cubeBuffer);
  webgl.enableVertexAttribArray(posloc);
  webgl.vertexAttribPointer(posloc, 3, webgl.FLOAT, false, 0, 0);

  webgl.uniformMatrix4fv(uMatrixLoc, false, mvp);
  webgl.drawArrays(webgl.TRIANGLES, 0, cubeVertices.length/3);
}

// --- Snake Path ---
function drawPoint() {
  x += speedx; y += speedy;
  path.push(x, y);
  if (path.length > snakeLength * 2) path.splice(0, 2);

  const vert = new Float32Array(path);
  const buffer = webgl.createBuffer();
  webgl.bindBuffer(webgl.ARRAY_BUFFER, buffer);
  webgl.bufferData(webgl.ARRAY_BUFFER, vert, webgl.STATIC_DRAW);

  webgl.enableVertexAttribArray(posloc);
  webgl.vertexAttribPointer(posloc, 2, webgl.FLOAT, false, 0, 0);

  const identity = new Float32Array([
    1,0,0,0,
    0,1,0,0,
    0,0,1,0,
    0,0,0,1
  ]);
  webgl.uniformMatrix4fv(uMatrixLoc, false, identity);
  webgl.drawArrays(webgl.LINE_STRIP, 0, path.length/2);
}

// --- Main Loop ---
function draw(){
  webgl.clearColor(0.5, 0.5, 0.5, 1);
  webgl.clear(webgl.COLOR_BUFFER_BIT | webgl.DEPTH_BUFFER_BIT);
  webgl.enable(webgl.DEPTH_TEST);

  drawPoint();
  drawCube();
  Collision();

  requestAnimationFrame(draw);
}

draw();*/


/*const canvas = document.querySelector(`canvas`);
const webgl = canvas.getContext(`webgl`);

let x = -1;
let y = -1;
while (y <= 1.1) {
  console.log(x.toFixed(1) + "," + y.toFixed(1)+ ","  + -x.toFixed(1) + "," + y.toFixed(1));
  y += 0.1;
}

webgl.clearColor(0.5,0.5,0.5,1);
webgl.clear(webgl.COLOR_BUFFER_BIT); */


/*const canvas = document.querySelector("canvas");
const webgl = canvas.getContext("webgl");

// --- Shaders ---
const vertexshader = webgl.createShader(webgl.VERTEX_SHADER);
webgl.shaderSource(vertexshader, `
  uniform vec2 shift;
  attribute vec2 pos;
  void main() {
    gl_Position = vec4(pos, 0.0, 1.0) +  vec4(shift.x,shift.y,0.0, 0.0);
    gl_PointSize = 10.0;
  }
`);
webgl.compileShader(vertexshader);

const fragmentshader = webgl.createShader(webgl.FRAGMENT_SHADER);
webgl.shaderSource(fragmentshader, `
  void main() {
    gl_FragColor = vec4(0.0, 0.0, 1.0, 1.0);
  }
`);
webgl.compileShader(fragmentshader);

// --- Program ---
const program = webgl.createProgram();
webgl.attachShader(program, vertexshader);
webgl.attachShader(program, fragmentshader);
webgl.linkProgram(program);
webgl.useProgram(program);

// location of ma pieces
const posloc = webgl.getAttribLocation(program, "pos");
const shiftloc = webgl.getUniformLocation(program,`shift`)

//Line
function grid() {
  const vert = new Float32Array([
    //vertical
-1.0,1.0,-1.0,-1
,-0.9,1.0,-0.9,-1
,-0.8,1.0,-0.8,-1
,-0.7,1.0,-0.7,-1
,-0.6,1.0,-0.6,-1
,-0.5,1.0,-0.5,-1
,-0.4,1.0,-0.4,-1
,-0.3,1.0,-0.3,-1
,-0.2,1.0,-0.2,-1
,-0.1,1.0,-0.1,-1
,-0.0,1.0,-0.0,-1
,0.1,1.0,0.1,-1
,0.2,1.0,0.2,-1
,0.3,1.0,0.3,-1
,0.4,1.0,0.4,-1
,0.5,1.0,0.5,-1
,0.6,1.0,0.6,-1
,0.7,1.0,0.7,-1
,0.8,1.0,0.8,-1
,0.9,1.0,0.9,-1
,1.0,1.0,1.0,-1

//horizontal
,-1.0,-1.0,1,-1.0
,-1.0,-0.9,1,-0.9
,-1.0,-0.8,1,-0.8
,-1.0,-0.7,1,-0.7
,-1.0,-0.6,1,-0.6
,-1.0,-0.5,1,-0.5
,-1.0,-0.4,1,-0.4
,-1.0,-0.3,1,-0.3
,-1.0,-0.2,1,-0.2
,-1.0,-0.1,1,-0.1
,-1.0,-0.0,1,-0.0
,-1.0,0.1,1,0.1
,-1.0,0.2,1,0.2
,-1.0,0.3,1,0.3
,-1.0,0.4,1,0.4
,-1.0,0.5,1,0.5
,-1.0,0.6,1,0.6
,-1.0,0.7,1,0.7
,-1.0,0.8,1,0.8
,-1.0,0.9,1,0.9
,-1.0,1.0,1,1.0

  ]);
  const buffer = webgl.createBuffer();
  webgl.bindBuffer(webgl.ARRAY_BUFFER, buffer);
  webgl.bufferData(webgl.ARRAY_BUFFER, vert, webgl.STATIC_DRAW);

  webgl.enableVertexAttribArray(posloc);
  webgl.vertexAttribPointer(posloc, 2, webgl.FLOAT, false, 0, 0);
webgl.uniform2f(shiftloc, 0.0, 0.0);

  webgl.drawArrays(webgl.LINES, 0, 88);
   
}

//movement stufff
let x = 0.0;
let y = 0.0;
let speedx = 0.0;
let speedy = 0.0;
webgl.uniform2f(shiftloc, x, y);

//buttons
document.onkeydown = function(event){
    switch(event.key){
        case `w`:speedx = 0.0; speedy = 0.009;
            break;
        case `s`:speedx = 0.0; speedy = -0.009;
            break;
        case `d`:speedx = 0.009; speedy = 0.0;
            break;
        case `a`:speedx = -0.009; speedy = 0.0;
            break; 
        case `p`:speedx = 0.0; speedy = 0.0;
            break; 
    }
   

}


 
//Point
function drawPoint() {
   x += speedx;
   y += speedy;


//point
  const vert = new Float32Array([0.0, 0.0, 0.5,0.5]);
  const buffer = webgl.createBuffer();
  webgl.bindBuffer(webgl.ARRAY_BUFFER, buffer);
  webgl.bufferData(webgl.ARRAY_BUFFER, vert, webgl.STATIC_DRAW);

  webgl.enableVertexAttribArray(posloc);
  webgl.vertexAttribPointer(posloc, 2, webgl.FLOAT, false, 0, 0);


//shift
webgl.uniform2f(shiftloc, x, y);
webgl.drawArrays(webgl.LINES, 0, 2);

}

// --- Draw everything ---
function draw(){
webgl.clearColor(0.5, 0.5, 0.5, 1);
webgl.clear(webgl.COLOR_BUFFER_BIT);
grid();
drawPoint();


requestAnimationFrame(draw)

}

draw()

 */

//2

/*
const canvas = document.querySelector("canvas");
const webgl = canvas.getContext("webgl");

// --- Shaders ---
const vertexshader = webgl.createShader(webgl.VERTEX_SHADER);
webgl.shaderSource(vertexshader, `
  uniform vec2 shift;
  attribute vec2 pos;
  void main() {
    gl_Position = vec4(pos, 0.0, 1.0) +  vec4(shift.x,shift.y,0.0, 0.0);
    gl_PointSize = 20.0;
  }
`);
webgl.compileShader(vertexshader);

const fragmentshader = webgl.createShader(webgl.FRAGMENT_SHADER);
webgl.shaderSource(fragmentshader, `
  void main() {
    gl_FragColor = vec4(0.0, 0.0, 1.0, 1.0);
  }
`);
webgl.compileShader(fragmentshader);

// --- Program ---
const program = webgl.createProgram();
webgl.attachShader(program, vertexshader);
webgl.attachShader(program, fragmentshader);
webgl.linkProgram(program);
webgl.useProgram(program);

// location of ma pieces
const posloc = webgl.getAttribLocation(program, "pos");
const shiftloc = webgl.getUniformLocation(program,`shift`)

//Line
function grid() {
  const vert = new Float32Array([
    //vertical
-1.0,1.0,-1.0,-1
,-0.9,1.0,-0.9,-1
,-0.8,1.0,-0.8,-1
,-0.7,1.0,-0.7,-1
,-0.6,1.0,-0.6,-1
,-0.5,1.0,-0.5,-1
,-0.4,1.0,-0.4,-1
,-0.3,1.0,-0.3,-1
,-0.2,1.0,-0.2,-1
,-0.1,1.0,-0.1,-1
,-0.0,1.0,-0.0,-1
,0.1,1.0,0.1,-1
,0.2,1.0,0.2,-1
,0.3,1.0,0.3,-1
,0.4,1.0,0.4,-1
,0.5,1.0,0.5,-1
,0.6,1.0,0.6,-1
,0.7,1.0,0.7,-1
,0.8,1.0,0.8,-1
,0.9,1.0,0.9,-1
,1.0,1.0,1.0,-1

//horizontal
,-1.0,-1.0,1,-1.0
,-1.0,-0.9,1,-0.9
,-1.0,-0.8,1,-0.8
,-1.0,-0.7,1,-0.7
,-1.0,-0.6,1,-0.6
,-1.0,-0.5,1,-0.5
,-1.0,-0.4,1,-0.4
,-1.0,-0.3,1,-0.3
,-1.0,-0.2,1,-0.2
,-1.0,-0.1,1,-0.1
,-1.0,-0.0,1,-0.0
,-1.0,0.1,1,0.1
,-1.0,0.2,1,0.2
,-1.0,0.3,1,0.3
,-1.0,0.4,1,0.4
,-1.0,0.5,1,0.5
,-1.0,0.6,1,0.6
,-1.0,0.7,1,0.7
,-1.0,0.8,1,0.8
,-1.0,0.9,1,0.9
,-1.0,1.0,1,1.0

  ]);
  const buffer = webgl.createBuffer();
  webgl.bindBuffer(webgl.ARRAY_BUFFER, buffer);
  webgl.bufferData(webgl.ARRAY_BUFFER, vert, webgl.STATIC_DRAW);

  webgl.enableVertexAttribArray(posloc);
  webgl.vertexAttribPointer(posloc, 2, webgl.FLOAT, false, 0, 0);
webgl.uniform2f(shiftloc, 0.0, 0.0);

  webgl.drawArrays(webgl.LINES, 0, 88);
   
}

//movement stufff
let x = 0.0;
let y = 0.0;
let speedx = 0.0;
let speedy = 0.0;
webgl.uniform2f(shiftloc, x, y);

//buttons
document.onkeydown = function(event){
    switch(event.key){
        case `w`:speedx = 0.0; speedy = 0.009;
            break;
        case `s`:speedx = 0.0; speedy = -0.009;
            break;
        case `d`:speedx = 0.009; speedy = 0.0;
            break;
        case `a`:speedx = -0.009; speedy = 0.0;
            break; 
        case `p`:speedx = 0.0; speedy = 0.0;
            break; 
    }
   

}

function bounce(){
    if(x >= 1 || x<= -1){
      speedx = -speedx;
    }
    if(y >= 1 || y <= -1){
      speedy = -speedy;
    }

}



let path = [0.0, 0.0]; // starting point
 
//Point
function drawPoint() {
   x += speedx;
   y += speedy;

path.push(x, y);

//point
  const vert = new Float32Array(path);
  const buffer = webgl.createBuffer();
  webgl.bindBuffer(webgl.ARRAY_BUFFER, buffer);
  webgl.bufferData(webgl.ARRAY_BUFFER, vert, webgl.STATIC_DRAW);

  webgl.enableVertexAttribArray(posloc);
  webgl.vertexAttribPointer(posloc, 2, webgl.FLOAT, false, 0, 0);


//shift
webgl.uniform2f(shiftloc, 0,0);
webgl.drawArrays(webgl.LINE_STRIP, 0,path.length/ 2);

}

let z = 0.0;
// --- Draw everything ---
function draw(){
  
  
webgl.clearColor(0.5, 0.5, 0.5, 1);
webgl.clear(webgl.COLOR_BUFFER_BIT);
if(z <= 0.0){
    alert("this is simple juss play and enjoy")
  }
//grid();
drawPoint();
bounce();
z++;
requestAnimationFrame(draw)

}

draw()

*/