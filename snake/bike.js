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
    void main() {
        gl_Position = umatrix * vec4(pos, 1.0) + vec4(shift.x, shift.y, 0.0, 0.0);
        color = col;
    }`);

webgl.shaderSource(fragmentshader, `
    precision mediump float;
    varying vec3 color;
    void main() {
        gl_FragColor = vec4(color, 1.0);
    }`);

webgl.compileShader(vertexshader);
webgl.compileShader(fragmentshader);

const program = webgl.createProgram();
webgl.attachShader(program, vertexshader);
webgl.attachShader(program, fragmentshader);
webgl.linkProgram(program);
webgl.useProgram(program);

// Matrix
const matloc = webgl.getUniformLocation(program, `umatrix`);
function identity() { 
    return new Float32Array([
        1,0,0,0,
        0,1,0,0,
        0,0,1,0,
        0,0,0,1
    ]);
}
function rotationZ(angle){
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return new Float32Array([
        c,-s,0,0,
        s, c,0,0,
        0, 0,1,0,
        0, 0,0,1
    ]);
}

// Attributes
const stride = (3+3)*Float32Array.BYTES_PER_ELEMENT;
const posloc = webgl.getAttribLocation(program, `pos`);
const colloc = webgl.getAttribLocation(program, `col`);
webgl.enableVertexAttribArray(posloc);
webgl.enableVertexAttribArray(colloc);

webgl.enable(webgl.DEPTH_TEST);
webgl.depthFunc(webgl.LEQUAL);

// Shift uniform
const shiftloc = webgl.getUniformLocation(program, `shift`);
let bikeX = 0.0;
let tiltAngle = 0.0; // current tilt angle

// Road
function roadstuff(){
    const roadVertices = new Float32Array([
        -1.0,-1.0,0.0, 0.0,0.0,0.0,
         1.0,-1.0,0.0, 0.0,0.0,0.0,
         0.1, 0.8,0.0, 0.0,0.0,0.0,
        -0.1, 0.8,0.0, 0.0,0.0,0.0
    ]);
    const roadBuffer = webgl.createBuffer();
    webgl.bindBuffer(webgl.ARRAY_BUFFER, roadBuffer);
    webgl.bufferData(webgl.ARRAY_BUFFER, roadVertices, webgl.STATIC_DRAW);
    webgl.vertexAttribPointer(posloc,3,webgl.FLOAT,false,stride,0);
    webgl.vertexAttribPointer(colloc,3,webgl.FLOAT,false,stride,3*Float32Array.BYTES_PER_ELEMENT);
    webgl.uniform2f(shiftloc,0.0,0.0); 
    webgl.uniformMatrix4fv(matloc,false,identity());
    webgl.drawArrays(webgl.TRIANGLE_FAN,0,4);
    const line = new Float32Array([-0.05,0.8,0.0,  1.0,1.0,1.0,
                                   -0.9,-1.0,0.0,  1.0,1.0,1.0,
                                    0.05,0.8,0.0,  1.0,1.0,1.0,
                                    0.9,-1.0,0.0,  1.0,1.0,1.0,
    ])
const lineBuffer = webgl.createBuffer();
    webgl.bindBuffer(webgl.ARRAY_BUFFER, lineBuffer);
    webgl.bufferData(webgl.ARRAY_BUFFER, line, webgl.STATIC_DRAW);

    webgl.vertexAttribPointer(posloc, 3, webgl.FLOAT, false, stride, 0);
    webgl.vertexAttribPointer(colloc, 3, webgl.FLOAT, false, stride, 3 * Float32Array.BYTES_PER_ELEMENT);

    // Draw two line segments (4 vertices total)
    webgl.drawArrays(webgl.LINES, 0, 4);
}

// Bike
function bikestuff(){
    const bikeVertices = new Float32Array([
        -0.05,-0.5,0.0, 1.0,0.0,0.0,
         0.05,-0.5,0.0, 1.0,0.0,0.0,
         0.05,-0.3,0.0, 1.0,0.0,0.0,
        -0.05,-0.3,0.0, 1.0,0.0,0.0
    ]);
    const bikeBuffer = webgl.createBuffer();
    webgl.bindBuffer(webgl.ARRAY_BUFFER,bikeBuffer);
    webgl.bufferData(webgl.ARRAY_BUFFER,bikeVertices,webgl.STATIC_DRAW);
    webgl.vertexAttribPointer(posloc,3,webgl.FLOAT,false,stride,0);
    webgl.vertexAttribPointer(colloc,3,webgl.FLOAT,false,stride,3*Float32Array.BYTES_PER_ELEMENT);
    webgl.uniform2f(shiftloc,bikeX,0.0); 
    webgl.uniformMatrix4fv(matloc,false,rotationZ(tiltAngle));
    webgl.drawArrays(webgl.TRIANGLE_FAN,0,4);
}

// Multiple dotted line segments
let segments = [];
const numSegments = 10;
const segmentLength = 0.1;
const spacing = 0.2;
let lineSpeed = 0.01;
const minSpeed = 0.01;
const maxSpeed = 0.05;
const accel = 0.0001;
const brake = 0.00015;

for(let i=0;i<numSegments;i++){
    const yTop = 0.8 - i*(segmentLength+spacing);
    const yBottom = yTop - segmentLength;
    segments.push({y1:yTop,y2:yBottom});
}

function updateSegments(){
    for(let seg of segments){
        seg.y1 -= lineSpeed;
        seg.y2 -= lineSpeed;
        if(seg.y2 < -1.0){
            const offset = (segmentLength+spacing)*numSegments;
            seg.y1 += offset;
            seg.y2 += offset;
        }
    }
}

function drawSegments(){
    const verts=[];
    for(let seg of segments){
        verts.push(
            0.0,seg.y1,0.0, 1.0,1.0,1.0,
            0.0,seg.y2,0.0, 1.0,1.0,1.0
        );
    }
    const lineBuffer=webgl.createBuffer();
    webgl.bindBuffer(webgl.ARRAY_BUFFER,lineBuffer);
    webgl.bufferData(webgl.ARRAY_BUFFER,new Float32Array(verts),webgl.STATIC_DRAW);
    webgl.vertexAttribPointer(posloc,3,webgl.FLOAT,false,stride,0);
    webgl.vertexAttribPointer(colloc,3,webgl.FLOAT,false,stride,3*Float32Array.BYTES_PER_ELEMENT);
    webgl.uniform2f(shiftloc,0.0,0.0);
    webgl.uniformMatrix4fv(matloc,false,identity());
    webgl.drawArrays(webgl.LINES,0,verts.length/6);
}

// Grass
function greenland(){
    const verts = new Float32Array([
        -1.0,-1.0,0.0, 0.0,1.0,0.0,
        -1.0,0.8,0.0, 0.0,1.0,0.0,
        -0.1,0.8,0.0, 0.0,1.0,0.0,

         1.0,-1.0,0.0, 0.0,1.0,0.0,
         1.0,0.8,0.0, 0.0,1.0,0.0,
         0.1,0.8,0.0, 0.0,1.0,0.0,
    ]);
    const buf = webgl.createBuffer();
    webgl.bindBuffer(webgl.ARRAY_BUFFER,buf);
    webgl.bufferData(webgl.ARRAY_BUFFER,verts,webgl.STATIC_DRAW);
    webgl.vertexAttribPointer(posloc,3,webgl.FLOAT,false,stride,0);
    webgl.vertexAttribPointer(colloc,3,webgl.FLOAT,false,stride,3*Float32Array.BYTES_PER_ELEMENT);
    webgl.uniform2f(shiftloc,0.0,0.0);
    webgl.uniformMatrix4fv(matloc,false,identity());
    webgl.drawArrays(webgl.TRIANGLES,0,6);
}

// Sky
function sky(){
    const verts = new Float32Array([
        -1.0,1.0,0.0,  0.0,0.5,1.0,
        -1.0,0.8,0.0,  0.0,0.5,1.0,
         1.0,1.0,0.0,  0.0,0.5,1.0,

         1.0,1.0,0.0,  0.0,0.5,1.0,
        -1.0,0.8,0.0,  0.0,0.5,1.0,
         1.0,0.8,0.0,  0.0,0.5,1.0,
    ]);
    const buf = webgl.createBuffer();
    webgl.bindBuffer(webgl.ARRAY_BUFFER,buf);
    webgl.bufferData(webgl.ARRAY_BUFFER,verts,webgl.STATIC_DRAW);
    webgl.vertexAttribPointer(posloc,3,webgl.FLOAT,false,stride,0);
    webgl.uniform2f(shiftloc, 0.0, 0.0);
    webgl.vertexAttribPointer(colloc,3,webgl.FLOAT,false,stride,3*Float32Array.BYTES_PER_ELEMENT);
    webgl.drawArrays(webgl.TRIANGLES,0,6);
}

// Key state
let keys={};
document.addEventListener("keydown",(e)=>{keys[e.key]=true;});
document.addEventListener("keyup",(e)=>{keys[e.key]=false;});





// Car state
let cars = [];
const carSpawnInterval = 200; // frames between spawns
let frameCount = 0;

// Helper: interpolate road edge at given y
function roadEdgeX(y, left=true){
    // linear interpolation between top and bottom
    const t = (0.8 - y) / (0.8 - (-1.0)); // normalize y between top and bottom
    const leftTop = -0.1, leftBottom = -1.0;
    const rightTop = 0.1, rightBottom = 1.0;
    return left 
        ? leftTop + t * (leftBottom - leftTop)
        : rightTop + t * (rightBottom - rightTop);
}

// Function to spawn a new car
function spawnCar(){
    const laneLeft = Math.random() < 0.5; // choose left or right
    const yStart = 0.8;
    const edgeX = roadEdgeX(yStart, laneLeft);
    // place car slightly inside edge
    const laneOffset = laneLeft ? edgeX + 0.1 : edgeX - 0.1;
    cars.push({
        x: laneOffset,
        y: yStart,
        scale: 0.05
    });
}

// Update cars each frame
function updateCars(){
    for(let car of cars){
        car.y -= lineSpeed;          // move downward with road speed
        car.scale += 0.0005;         // gradually grow in size
        // update x position to follow trapezoid edges
        const edgeX = roadEdgeX(car.y, car.x < 0); 
        car.x = car.x < 0 ? edgeX + 0.1 : edgeX - 0.1;
    }
    cars = cars.filter(car => car.y > -1.2);
    frameCount++;
    if(frameCount % carSpawnInterval === 0){
        spawnCar();
    }
}

// Draw cars (simple cubes for now)
function drawcars(){
    for(let car of cars){
        const w = car.scale;
        const h = car.scale * 1.5;
        const verts = new Float32Array([
            car.x - w, car.y - h, 0.0, 0.0,0.0,1.0,
            car.x + w, car.y - h, 0.0, 0.0,0.0,1.0,
            car.x + w, car.y + h, 0.0, 0.0,0.0,1.0,
            car.x - w, car.y + h, 0.0, 0.0,0.0,1.0
        ]);
        const buf = webgl.createBuffer();
        webgl.bindBuffer(webgl.ARRAY_BUFFER, buf);
        webgl.bufferData(webgl.ARRAY_BUFFER, verts, webgl.STATIC_DRAW);
        webgl.vertexAttribPointer(posloc,3,webgl.FLOAT,false,stride,0);
        webgl.vertexAttribPointer(colloc,3,webgl.FLOAT,false,stride,3*Float32Array.BYTES_PER_ELEMENT);
        webgl.uniform2f(shiftloc,0.0,0.0);
        webgl.uniformMatrix4fv(matloc,false,identity());
        webgl.drawArrays(webgl.TRIANGLE_FAN,0,4);
    }
}




// Tree state
let trees = [];
const treeSpawnInterval = 150; // frames between spawns
let treeFrameCount = 0;

// Function to spawn a new tree
function spawnTree(){
    const sideLeft = Math.random() < 0.5; // left or right grass
    const yStart = 0.8;
    const xPos = sideLeft ? -0.8 : 0.8;   // place on grass
    trees.push({
        x: xPos,
        y: yStart,
        scale: 0.05
    });
}

// Update trees each frame
function updateTrees(){
    for(let tree of trees){
        tree.y -= lineSpeed;      // move downward with road speed
        tree.scale += 0.0005;     // grow as they approach
    }
    trees = trees.filter(tree => tree.y > -1.2);
    treeFrameCount++;
    if(treeFrameCount % treeSpawnInterval === 0){
        spawnTree();
    }
}

// Draw trees (simple rectangles for now)
function drawtrees(){
    for(let tree of trees){
        const w = tree.scale * 0.5;
        const h = tree.scale * 2.0;
        const verts = new Float32Array([
            tree.x - w, tree.y - h, 0.0, 4.0,1.0,0.5,
            tree.x + w, tree.y - h, 0.0, 4.0,1.0,0.5,
            tree.x + w, tree.y + h, 0.0, 4.0,1.0,0.5,
            tree.x - w, tree.y + h, 0.0, 4.0,1.0,0.5
        ]);
        const buf = webgl.createBuffer();
        webgl.bindBuffer(webgl.ARRAY_BUFFER, buf);
        webgl.bufferData(webgl.ARRAY_BUFFER, verts, webgl.STATIC_DRAW);
        webgl.vertexAttribPointer(posloc,3,webgl.FLOAT,false,stride,0);
        webgl.vertexAttribPointer(colloc,3,webgl.FLOAT,false,stride,3*Float32Array.BYTES_PER_ELEMENT);
        webgl.uniform2f(shiftloc,0.0,0.0);
        webgl.uniformMatrix4fv(matloc,false,identity());
        webgl.drawArrays(webgl.TRIANGLE_FAN,0,4);
    }
}





function draw(){
    webgl.clearColor(0.5,0.5,0.5,1.0);
    webgl.clear(webgl.COLOR_BUFFER_BIT|webgl.DEPTH_BUFFER_BIT);

    // Bike movement + tilt logic (unchanged)
    if(keys["ArrowRight"]) { bikeX+=0.01; tiltAngle = Math.min(tiltAngle+0.01, 0.2); }
    else if(keys["ArrowLeft"]) { bikeX-=0.01; tiltAngle = Math.max(tiltAngle-0.01, -0.2); }
    else {
        if(tiltAngle > 0) tiltAngle -= 0.01;
        if(tiltAngle < 0) tiltAngle += 0.01;
    }

    // Speed control (unchanged)
    if(keys["ArrowUp"]){
        lineSpeed+=accel;
        if(lineSpeed>maxSpeed) lineSpeed=maxSpeed;
    } else if(keys["ArrowDown"]){
        lineSpeed-=brake;
        if(lineSpeed<minSpeed) lineSpeed=minSpeed;
    } else {
        if(lineSpeed>minSpeed){
            lineSpeed-=accel;
            if(lineSpeed<minSpeed) lineSpeed=minSpeed;
        }
    }

    updateSegments();
    updateCars();
    updateTrees();

    webgl.uniformMatrix4fv(matloc,false,identity());

    
    greenland();  //add them side thingies on the side of the road
    roadstuff();      
    drawSegments();
    drawcars();       //design the real cars
    bikestuff();      //design real bike
    drawtrees();      // real trees(rectangle+ 2 triangles)
    sky(); //make greenland and sky the same..make the sky look pretty
    requestAnimationFrame(draw);
}

draw();