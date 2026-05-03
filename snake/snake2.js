const canvas = document.querySelector(`canvas`);
const webgl = canvas.getContext(`webgl`);

// Shaders
const vertexshader = webgl.createShader(webgl.VERTEX_SHADER);
const fragmentshader = webgl.createShader(webgl.FRAGMENT_SHADER);

webgl.shaderSource(vertexshader, `
    attribute vec3 pos;

    attribute vec2 atex;
    varying vec2 vtex;  

    uniform vec2 shift;

    uniform mat4 umatrix;

    void main() {
        gl_Position = umatrix * vec4(pos, 1.0) + vec4(shift.x, shift.y, 0.0, 0.0);
        vtex = atex;
    }`);

webgl.shaderSource(fragmentshader, `
    precision mediump float;
    
    varying vec2 vtex;
    uniform sampler2D utexture;
    void main() {
        gl_FragColor = texture2D(utexture,vtex);
    }`);

webgl.compileShader(vertexshader);
webgl.compileShader(fragmentshader);

//program
const program = webgl.createProgram();
webgl.attachShader(program, vertexshader);
webgl.attachShader(program, fragmentshader);
webgl.linkProgram(program);
webgl.useProgram(program);


let isLoopRunning = false; // Add this at the top

function textures(img){
const texture = webgl.createTexture();
const image = new Image();
image.src = img
image.onload = function(){
 webgl.activeTexture(webgl.TEXTURE0);
 webgl.bindTexture(webgl.TEXTURE_2D,texture);
 webgl.pixelStorei(webgl.UNPACK_FLIP_Y_WEBGL,true);
 webgl.texImage2D(webgl.TEXTURE_2D,0,webgl.RGBA,webgl.RGBA,webgl.UNSIGNED_BYTE,image)
  if(ispowerof2(image.width) && ispowerof2(image.height)){
    webgl.generateMipmap(webgl.TEXTURE_2D);
  }else{
    webgl.texParameteri(webgl.TEXTURE_2D,webgl.TEXTURE_WRAP_S,webgl.CLAMP_TO_EDGE);
    webgl.texParameteri(webgl.TEXTURE_2D,webgl.TEXTURE_WRAP_T,webgl.CLAMP_TO_EDGE);
    webgl.texParameteri(webgl.TEXTURE_2D,webgl.TEXTURE_MIN_FILTER,webgl.LINEAR);
  }
 const utexture = webgl.getUniformLocation(program, 'utexture')
 webgl.uniform1i(utexture,0);
      
    if (!isLoopRunning) {
            isLoopRunning = true;
            draw();
        }

}
return texture;
}
//im drawing cubes so i need only 2 x and y values with the same z
function drawstuff(x1,y1,x2,y2,z,texture,shiftx,shifty,bake,zone = "center"){
const vertices = new Float32Array([
    // Front face
    x1, y1, z,   0.0, 0.0,  // bottom-left
    x2, y1, z,   1.0, 0.0,  // bottom-right
    x2, y2, z,   1.0, 1.0,  // top-right
    x1, y2, z,   0.0, 1.0   // top-left
]);
const indices = new Uint16Array([0,1,2,0,2,3]);

//buffer for the square
const vbuffer = webgl.createBuffer();
webgl.bindBuffer(webgl.ARRAY_BUFFER, vbuffer);
webgl.bufferData(webgl.ARRAY_BUFFER, vertices, webgl.STATIC_DRAW);
//buffer forr indess
const ibuffer = webgl.createBuffer();
webgl.bindBuffer(webgl.ELEMENT_ARRAY_BUFFER, ibuffer);
webgl.bufferData(webgl.ELEMENT_ARRAY_BUFFER, indices, webgl.STATIC_DRAW)

const stride = 5 * Float32Array.BYTES_PER_ELEMENT;
webgl.vertexAttribPointer(posloc, 3, webgl.FLOAT, false, stride, 0);
webgl.enableVertexAttribArray(posloc);

webgl.bindTexture(webgl.TEXTURE_2D, texture);

webgl.vertexAttribPointer(atexloc, 2, webgl.FLOAT, false, stride, 3 * Float32Array.BYTES_PER_ELEMENT);
webgl.enableVertexAttribArray(atexloc);
webgl.uniform2f(shiftloc,shiftx,shifty);


webgl.drawElements(webgl.TRIANGLES, indices.length, webgl.UNSIGNED_SHORT, 0);  

const hheight = (y2 - y1); //the full highty
    let box = y1 + shifty; //box of y...strting position
    let boxh = hheight * bake; //height * our percentage thingie

    if(zone === "top"){
        box = y1 + shifty + hheight * (1 - bake);
    }
    else if(zone === "bottom"){
        box = y1 + shifty;
    }
    else if(zone === "center"){
        box = y1 + shifty + (hheight - boxh)/2;
    }


return {
        x: x1 + shiftx,
        y: box,
        width: (x2 - x1),
        height: boxh
    };
}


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

// Attributes

const posloc = webgl.getAttribLocation(program, `pos`);
const atexloc = webgl.getAttribLocation(program, `atex`);
const shiftloc = webgl.getUniformLocation(program, "shift");



function mainsnake(){
    
}

let speedx = 0.009;
let xx = 0.0


//i wwanna check if the key is pressed or not
let keys={};
document.addEventListener("keydown",(e)=>{keys[e.key]=true;});
document.addEventListener("keyup",(e)=>{keys[e.key]=false;});
document.addEventListener("s",(e)=>{keys[e.key]=false;});

//check collition of two things ab and b
function isColliding(a, b){
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y;
}

/*function getSafeX(otherObjects) {
    let candidateX;
    let isOverlapping;
    
    // We keep picking a new number until we find one that doesn't overlap
    do {
        isOverlapping = false;
        candidateX = Math.random() * 1.6 - 0.8; // Generate a new random X
        
        for (let otherX of otherObjects) {
            // If the distance between the new X and any existing X is less than 0.3
            if (Math.abs(candidateX - otherX) < 0.3) { 
                isOverlapping = true; 
            }
        }
    } while (isOverlapping);

    return candidateX;
} */
// We add 'previousX' as a new parameter
/*
function getSafeX(otherObjects, previousX) {
    let candidateX;
    let isOverlapping;
    let isTooCloseToPrevious;
    
    do {
        isOverlapping = false;
        // 1. Pick a new random X
        candidateX = Math.random() * 1.6 - 0.8; 
        
        // 2. Check: Is it too close to the PREVIOUS position?
        // 0.4 ensures it jumps at least a decent distance away
        isTooCloseToPrevious = Math.abs(candidateX - previousX) < 0.4;

        // 3. Check: Is it overlapping other falling objects?
        for (let otherX of otherObjects) {
            if (Math.abs(candidateX - otherX) < 0.3) { 
                isOverlapping = true; 
            }
        }

    // Keep looping if it overlaps OR if it's too close to the old spot
    } while (isOverlapping || isTooCloseToPrevious);

    return candidateX;
}*/
function getSafeX(otherObjects, previousX) {
    let candidateX = Math.random() * 1.6 - 0.8; 
    let attempts = 0;

    // Keep it simple: if it's too hard to find a spot, just return the first random pick
    while (attempts < 10) {
        let isOverlapping = false;
        let tooCloseToPrev = Math.abs(candidateX - previousX) < 0.4;

        for (let otherX of otherObjects) {
            if (Math.abs(candidateX - otherX) < 0.3) {
                isOverlapping = true;
                break;
            }
        }

        if (!isOverlapping && !tooCloseToPrev) return candidateX;

        candidateX = Math.random() * 1.6 - 0.8;
        attempts++;
    }
    
    return candidateX; // Return whatever we have after 10 tries
}



let mx =  Math.random()*1.8 - 0.9;
let mxx =  mx + 0.2

let newH = Math.random()*1.8 - 0.9;
let hx = newH
let hxx =  hx + 0.2

let newB = Math.random()*1.8 - 0.9;
let bx = newB
let bxx =  bx + 0.2; 

let newC = Math.random()*1.8 - 0.9;
let cx = newC
let cxx =  cx + 0.2

let  ax = yy = 0.0;
let ay = yh =yb= yc =0.13
let speedy = 0.001;
let maxSpeed = 0.05
let speed = speedm = speedh = speedb = speedc = 0.04
let brake = 0.0001

let my= by = hy = cy = 0.8;
let myy = byy = cyy = hyy= 1.0


const snake1 = textures("snake1.jpeg");
const mouse1 = textures("mouse.png");
const hamster1=textures("hamster.png");
const bomb1 =  textures("bomb.png");
const blue1 =  textures("blue.png");
//const red1 =   textures("red.png");
 

let firstT = performance.now();

let lives = 10


let isPaused = false;
document.addEventListener("keydown", (event) => {
    keys[event.key] = true;

    // Toggle pause when 'p' or Space is pressed
    if (event.key === "p" || event.key === " ") {
        isPaused = !isPaused; 
        
        // If we just unpaused, we need to restart the loop
        if (!isPaused) {
            draw();
        }
    }
});


function draw(){

if (isPaused) return;

let count = performance.now() - firstT;
let time = Math.round(count/1000);

    webgl.viewport(0,0,canvas.width,canvas.height)
    webgl.uniformMatrix4fv(matloc,false,identity());

ay = -speedm
yh = -speedh
yb = -speedb
yc = -speedc


    //actual keys
     if(keys["ArrowRight"]) { xx+=0.04;}
    else if(keys["ArrowLeft"]) { xx-=0.04; }
    
    webgl.clearColor(0.0,0.0,0.0,1.0)
    webgl.clear(webgl.COLOR_BUFFER_BIT)

  const mouse = drawstuff( mx, my,  mxx, myy,0.0,mouse1,  ax,ay,0.2, "bottom")
  const hamster=drawstuff( hx, hy,  hxx, hyy,0.0,hamster1,ax,yh,0.2, "bottom")
  const bomb =  drawstuff( bx, by,  bxx, byy,0.0,bomb1,   ax,yb,0.2, "bottom")
  const blue =  drawstuff( cx, cy,  cxx, cyy,0.0,blue1,   ax,yc,0.2, "bottom")
 // const red =   drawstuff( rx, ry,  rxx, ryy,0.0,red1,    ar,cr,0.2, "bottom")

console.log("you have " + lives + " lives")
 

  const snake = drawstuff(-0.2,-1.0,  0.2,-0.5,0.0,snake1,  xx,yy,0.12,"top")
// prevent snake from going beyond -1 or 1
if(xx < -0.9){
    xx = -0.9;
}
else if(xx > 0.9){
    xx = 0.9;
}

  if(isColliding(mouse, snake)){
    speedm = -speedm;

    // new random X
    mx =  getSafeX([bx, hx, cx],mx);
    mxx = mx + 0.2;

    // reset Y values
    my = 0.8;
    myy = 1.0;
   lives += 0.1;
}
 else if(isColliding(hamster, snake)){
        speedh = -speedh;
       // new random X
    hx =  getSafeX([mx, bx, cx],hx);
    hxx = hx + 0.2;

    // reset Y values
    hy = 0.8;
    hyy = 1.0;
     lives += 0.1;
    }else if(isColliding(bomb, snake)){
        speedb = -speedb;
      bx =  getSafeX([mx, hx, cx],bx);;
     bxx = bx + 0.2;
    // reset Y values
    by = 0.8;
    byy = 1.0;
      lives -= 1.5;
    }else if(isColliding(blue, snake)){
        speedc = -speedc;
     // new random X
    cx =  getSafeX([mx, hx, bx],cx);
    cxx = cx + 0.2;

    // reset Y values
    cy = 0.8;
    cyy = 1.0;
      lives += 0.3;
    }
if(my + ay <= -1.0){  speedm = -speedm;
    mx = getSafeX([hx, bx, cx],mx);
    mxx = mx + 0.2;
    my = 0.8;
    myy = 1.0;
    ay = 0.13; // reset vertical shift so it starts falling again
      lives -= 1;
}
if(hy + yh <= -1.0){  speedh = -speedh;
    hx = getSafeX([mx, bx, cx],hx);
    hxx = hx + 0.2;
    hy = 0.8;
    hyy = 1.0;
    ay = 0.13; // reset vertical shift so it starts falling again
      lives -= 1;
}
if(by + yb <= -1.0){  speedb = -speedb;
    bx = getSafeX([mx, hx, cx],bx);
    bxx = bx + 0.2;
    by = 0.8;
    byy = 1.0;
    ay = 0.13; // reset vertical shift so it starts falling again
}if(cy + yc <= -1.0){  
    speedc = -speedc;
    cx = getSafeX([mx, bx, hx],cx);
    cxx = cx + 0.2;
    cy = 0.8;
    cyy = 1.0;
    yc = 0.13; // reset vertical shift so it starts falling again
}
  if(keys["s"]) { 
     speedh +=0.01
     speedm +=0.01
     speedb +=0.01
     speedc +=0.01
     console.log("cheats enabled")
    } else{
speedh +=0.02
speedm +=0.022
speedb +=0.035
speedc +=0.025
console.log("cheats disabled")
}
if(lives <= 1){
    alert("you dead,snake got starved and blown up \n the game will restart after u hit OK")
    lives = 10
   
}

    requestAnimationFrame(draw);
}

function ispowerof2(value){
    return(value & (value - 1)) === 0;
}

