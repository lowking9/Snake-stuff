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
    // front
    -0.05,-0.05, 0.05, 1.0,0.0,0.0,   // bottom-left
     0.05,-0.05, 0.05, 0.0,1.0,0.0,   // -bottom-right
     0.05, 0.05, 0.05, 0.0,0.0,1.0,   // -top-right
    -0.05, 0.05, 0.05, 0.0,1.0,0.0,   //top-left
    //back
    -0.05,-0.05,-0.05, 1.0,0.0,0.0,   // bottom-left
     0.05,-0.05,-0.05, 0.0,1.0,0.0,   // bottom-right
     0.05, 0.05,-0.05, 0.0,0.0,1.0,   // top-right
    -0.05, 0.05,-0.05, 0.0,1.0,0.0    // top-left
  ]);

  const indices = new Uint16Array([
    0,1,2, 0,2,3, // front
    4,6,5, 4,7,6, // back
    4,0,3, 4,3,7, // left
    1,5,6, 1,6,2, // right
    3,2,6, 3,6,7, // top
    4,5,1, 4,1,0  // bottom
  ]);

  const buffer = webgl.createBuffer();
  webgl.bindBuffer(webgl.ARRAY_BUFFER, buffer);
  webgl.bufferData(webgl.ARRAY_BUFFER, vertb, webgl.STATIC_DRAW);

  const ibuffer = webgl.createBuffer();
  webgl.bindBuffer(webgl.ELEMENT_ARRAY_BUFFER, ibuffer);
  webgl.bufferData(webgl.ELEMENT_ARRAY_BUFFER, indices, webgl.STATIC_DRAW);

  const stride = 6 * Float32Array.BYTES_PER_ELEMENT;
  webgl.enableVertexAttribArray(posloc);
  webgl.vertexAttribPointer(posloc, 3, webgl.FLOAT, false, stride, 0);

  webgl.enableVertexAttribArray(colorloc);
  webgl.vertexAttribPointer(colorloc, 3, webgl.FLOAT, false, stride, 3 * Float32Array.BYTES_PER_ELEMENT);

  theta += 0.02;
  webgl.uniformMatrix4fv(matloc, false, rotY(theta));
  webgl.uniform2f(shiftloc, cubePos[0], cubePos[1]);

  webgl.drawElements(webgl.TRIANGLES, indices.length, webgl.UNSIGNED_SHORT, 0);
  
}
let po= 0.0;
// --- Collision with cube ---
function Collision() {
  let dx = x - cubePos[0];
  let dy = y - cubePos[1];
  
  if (Math.sqrt(dx*dx + dy*dy) < 0.1) {
    snakeLength += 5;
    cubePos = [Math.random()*2-1, Math.random()*2-1];
    po ++;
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
/*
  if(zzz <= 0.0){
    alert(po + "this is simple juss, and it all start on ur move use the arrowws or w,a,s,d and \n go for the cube")
  }*/
  //counting variable = po
  zzz++;
  requestAnimationFrame(draw);
}

draw();