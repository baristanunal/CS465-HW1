// CS465 Homework #01
// Mert Ünlü - 22003747
// Barış Tan Ünal - 22003617


const canvas = document.getElementById("canvas");
const gl = canvas.getContext("webgl");

window.onload = function init(){
    var canvas = document.getElementById( "gl-canvas" );
     gl = WebGLUtils.setupWebGL( canvas );    
     if ( !gl ) { alert( "WebGL isn't available" ); }  
}


var program = initShaders( gl, "vertex-shader", "fragment-shader" );
gl.useProgram( program ); 

// Set up vertex buffer for squares
const positions = [];
for (let i = 0; i < 30; i++) {
    for (let j = 0; j < 30; j++) {

        // Calculate the positions of the four vertices of each square
        const x0 = (i - 15) * 2.0 / 30;
        const y0 = (j - 15) * 2.0 / 30;

        const x1 = x0 + 2.0 / 30;
        const y1 = y0 + 2.0 / 30;

        // Add vertices to create the edges

        //bottom edge
        positions.push(x0, y0);
        positions.push(x1, y0);

        //left edge
        positions.push(x0, y0);
        positions.push(x0, y1);

        //right edge
        positions.push(x1, y0);
        positions.push(x1, y1);

        //top edge
        positions.push(x0, y1);
        positions.push(x1, y1);
    }
}

const squarePositionBuffer = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, squarePositionBuffer);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);

// Set up vertex buffer for diagonals
const diagonalPositions = [];
for (let i = 0; i < 30; i++) {
    for (let j = 0; j < 30; j++) {
        // Calculate the positions of the four vertices of each square
        const x0 = (i - 15) * 2.0 / 30;
        const y0 = (j - 15) * 2.0 / 30;

        const x1 = x0 + 2.0 / 30;
        const y1 = y0 + 2.0 / 30;

        // Add vertices to create the diagonals
        diagonalPositions.push(x0, y0);
        diagonalPositions.push(x1, y1);

        diagonalPositions.push(x0, y1);
        diagonalPositions.push(x1, y0);
    }
}

const diagonalPositionBuffer = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, diagonalPositionBuffer);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(diagonalPositions), gl.STATIC_DRAW);

// Get the attribute location and enable it
const positionLocation = gl.getAttribLocation(program, "a_position");
gl.enableVertexAttribArray(positionLocation);

// Set the canvas size and clear it
canvas.width = 1024;
canvas.height = 1024;

gl.viewport(0, 0, canvas.width, canvas.height);
gl.clearColor(1.0, 1.0, 1.0, 1.0);
gl.clear(gl.COLOR_BUFFER_BIT);

// Draw the squares
gl.bindBuffer(gl.ARRAY_BUFFER, squarePositionBuffer);
gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
gl.drawArrays(gl.LINES, 0, positions.length / 2);

// Draw the diagonals
gl.bindBuffer(gl.ARRAY_BUFFER, diagonalPositionBuffer);
gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
gl.drawArrays(gl.LINES, 0, diagonalPositions.length / 2);

