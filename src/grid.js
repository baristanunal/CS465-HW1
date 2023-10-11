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

// Set the canvas size and clear it
canvas.width = 900;
canvas.height = 900;

gl.viewport(0, 0, canvas.width, canvas.height);
gl.clearColor(1.0, 1.0, 1.0, 1.0);
gl.clear(gl.COLOR_BUFFER_BIT);

// Set up vertex buffer for squares
const squarePositions = [];
for (let i = 0; i < 30; i++) {
    for (let j = 0; j < 30; j++) {

        // Calculate the positions of the four vertices of each square
        const x0 = (i - 15) * 2.0 / 30;
        const y0 = (j - 15) * 2.0 / 30;

        const x1 = x0 + 2.0 / 30;
        const y1 = y0 + 2.0 / 30;

        // Add vertices to create the edges

        //bottom edge
        squarePositions.push(x0, y0);
        squarePositions.push(x1, y0);

        //left edge
        squarePositions.push(x0, y0);
        squarePositions.push(x0, y1);

        //right edge
        squarePositions.push(x1, y0);
        squarePositions.push(x1, y1);

        //top edge
        squarePositions.push(x0, y1);
        squarePositions.push(x1, y1);
    }
}

const squarePositionBuffer = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, squarePositionBuffer);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(squarePositions), gl.STATIC_DRAW);

console.log( "SQUARE: " + squarePositionBuffer);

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



// Draw the squares
gl.bindBuffer(gl.ARRAY_BUFFER, squarePositionBuffer);
gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
gl.drawArrays(gl.LINES, 0, squarePositions.length / 2);

// Draw the diagonals
gl.bindBuffer(gl.ARRAY_BUFFER, diagonalPositionBuffer);
gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
gl.drawArrays(gl.LINES, 0, diagonalPositions.length / 2);

// ... (previous code)

isMouseDown = false;

var cellState = new Array(30)
  .fill(null)
  .map(() =>
    new Array(30)
      .fill(null)
      .map(() => new Array(4).fill(false))
  );

canvas.addEventListener("mousedown", onMouseDown);
canvas.addEventListener("mouseup", onMouseUp);
canvas.addEventListener("mousemove", onMouseMove);

function onMouseDown(event) {
    isMouseDown = true;
}

function onMouseUp(event) {
    isMouseDown = false;
}

function onMouseMove(event) {

    if (!isMouseDown) {
        return;
    }

    const rect = canvas.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;
    
    const cellSize = canvas.width / 30;
    
    const col = Math.floor(mouseX / cellSize);
    const row = Math.floor(mouseY / cellSize);

    // Calculate the relative position within the square (values between 0 and 1)
    const relativeX = (mouseX - col * cellSize) / cellSize;
    const relativeY = (mouseY - row * cellSize) / cellSize;

    let triangle = 0; // 0: left, 1: top, 2: bottom, 3: right

    // Determine the triangle based on relative position
    if (relativeY < relativeX) {
        if (relativeX + relativeY < 1) {
            triangle = 1; // top
        } else {
            triangle = 3; // right
        }
    } else {
        if (relativeX + relativeY < 1) {
            triangle = 0; // left
        } else {
            triangle = 2; // bottom
        }
    }

    console.log(`Mouse is in the ${triangle} triangle of square [${row}, ${col}].`);

    // Toggle the state of the clicked cell
    cellState[row][col][triangle] = !cellState[row][col][triangle];
    console.log(cellState);

    //Clear the canvas to white
    //gl.clear(gl.COLOR_BUFFER_BIT);

    //Redraw the cells based on the updated state
    //drawCells();
}

function drawCells() {
    const cellSize = canvas.width / 30;
    gl.uniform4f(gl.getUniformLocation(program, "u_color"), 0.0, 0.0, 0.0, 1.0);

    for (let row = 0; row < 30; row++) {
        for (let col = 0; col < 30; col++) {
            if (cellState[row][col]) {

                const cellCenterX = col * cellSize + cellSize / 2;
                const cellCenterY = row * cellSize + cellSize / 2;

                gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
                    cellCenterX - cellSize / 4, cellCenterY - cellSize / 4,
                    cellCenterX + cellSize / 4, cellCenterY - cellSize / 4,
                    cellCenterX - cellSize / 4, cellCenterY + cellSize / 4,
                    cellCenterX + cellSize / 4, cellCenterY + cellSize / 4
                ]), gl.STATIC_DRAW);
                gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
                gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
            }
        }
    }
}

