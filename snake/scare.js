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



//buffer
const vertices = new Float32Array([
    // Front face
    -1, -1.0, 0.0,   0.0, 0.0,  // bottom-left
     1, -1.0, 0.0,   1.0, 0.0,  // bottom-right
     1, 1, 0.0,   1.0, 1.0,  // top-right
    -1, 1, 0.0,   0.0, 1.0   // top-left

    /* Back face 
    -0.5, -0.5, -0.5, 0.0, 0.0,      // bottom-left
     0.5, -0.5, -0.5, 0.0, 0.0,,    // bottom-right
     0.5,  0.5, -0.5, 0.0, 0.0,    // top-right
    -0.5,  0.5, -0.5, 0.0, 0.0,   // top-left */
]);
const indices = new Uint16Array([
    0,1,2,
    0,2,3
]);

// Create vertex buffer
const vbuffer = webgl.createBuffer();
webgl.bindBuffer(webgl.ARRAY_BUFFER, vbuffer);
webgl.bufferData(webgl.ARRAY_BUFFER, vertices, webgl.STATIC_DRAW);

const ibuffer = webgl.createBuffer();
webgl.bindBuffer(webgl.ELEMENT_ARRAY_BUFFER, ibuffer);
webgl.bufferData(webgl.ELEMENT_ARRAY_BUFFER, indices, webgl.STATIC_DRAW)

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
//const stride = (2+3)*Float32Array.BYTES_PER_ELEMENT;
const posloc = webgl.getAttribLocation(program, `pos`);
const atexloc = webgl.getAttribLocation(program, `atex`);

webgl.enableVertexAttribArray(posloc);
webgl.enableVertexAttribArray(atexloc);

webgl.vertexAttribPointer(posloc, 3, webgl.FLOAT, false, 20, 0 );
webgl.vertexAttribPointer(atexloc, 2, webgl.FLOAT, false, 20,3 * Float32Array.BYTES_PER_ELEMENT);

const shiftloc = webgl.getUniformLocation(program, "shift");
webgl.uniform2f(shiftloc, 0.0, 0.0);

//texture setup
const texture = webgl.createTexture();
const image = new Image();
image.src = "snake2.jpg"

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
 draw()

}


function draw(){
    webgl.viewport(0,0,canvas.width,canvas.height)
    webgl.uniformMatrix4fv(matloc,false,identity());
    webgl.enable(webgl.DEPTH_TEST); // enable depth testing
  
    webgl.clearColor(0.0,0.0,0.4,1.0)
    webgl.clear(webgl.COLOR_BUFFER_BIT)
    webgl.drawElements(webgl.TRIANGLES, indices.length, webgl.UNSIGNED_SHORT, 0);

    requestAnimationFrame(draw);
}

function ispowerof2(value){
    return(value & (value - 1)) === 0;
}


