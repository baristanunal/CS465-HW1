// CS465 Homework #01
// Mert Ünlü - 22003747
// Barış Tan Ünal - 22003617

var canvas;
var gl;
var index = 0;


var stateIndex = -1;

var cellState;
var gridStates = [];

var filledTrianglesVertices = [];
var filledTrianglesColors = [];

const pushedTriangles = [];

var triangleColors = [];
var triangleVertices = [];

var triangleColorBuffer;
var trianglePositionBuffer;

var triPositions;
var triColors;

var program;

var currentColor = 0;

var drawing = false;
var erasing = false;

var colors = [
    vec4(0.0, 0.0, 0.0, 1.0), // black
    vec4(1.0, 0.0, 1.0, 1.0), // magenta
    vec4(0.0, 1.0, 1.0, 1.0), // cyan
    vec4(1.0, 1.0, 0.0, 1.0), // yellow
    vec4(1.0, 0.0, 0.0, 1.0), // red
    vec4(0.0, 1.0, 0.0, 1.0), // green
    vec4(0.0, 0.0, 1.0, 1.0), // blue
    vec4(1.0, 1.0, 1.0, 1.0), // white
];

window.onload = function init() {
    canvas = document.getElementById("canvas");
    gl = WebGLUtils.setupWebGL(canvas);

    if (!gl) {
        alert("WebGL isn't available");
    }

    program = initShaders(gl, "vertex-shader", "fragment-shader");
    gl.useProgram(program);

    //handle the buttons
    const undoButton = document.getElementById("button-undo");
    undoButton.addEventListener("click", undo);

    const redoButton = document.getElementById("button-redo");
    redoButton.addEventListener("click", redo);

    const drawButton = document.getElementById("button-draw");
    drawButton.addEventListener("click", function () {
        drawing = true;
        erasing = false;
        updateCurrentActionAndColor();
    });

    const eraseButton = document.getElementById("button-erase");
    eraseButton.addEventListener("click", function () {
        erasing = true;
        drawing = false;
        updateCurrentActionAndColor();
    });

    //handle the color buttons.
    const blackButton = document.getElementById("button-black");
    blackButton.addEventListener("click", function () {
        colorButtonOnClick(0);
    })

    const magentaButton = document.getElementById("button-magenta");
    magentaButton.addEventListener("click", function () {
        colorButtonOnClick(1);
    })

    const cyanButton = document.getElementById("button-cyan");
    cyanButton.addEventListener("click", function () {
        colorButtonOnClick(2);
    })

    const yellowButton = document.getElementById("button-yellow");
    yellowButton.addEventListener("click", function () {
        colorButtonOnClick(3);
    })

    const redButton = document.getElementById("button-red");
    redButton.addEventListener("click", function () {
        colorButtonOnClick(4);
    })

    const greenButton = document.getElementById("button-green");
    greenButton.addEventListener("click", function () {
        colorButtonOnClick(5);
    })

    const blueButton = document.getElementById("button-blue");
    blueButton.addEventListener("click", function () {
        colorButtonOnClick(6);
    })

    const whiteButton = document.getElementById("button-white");
    whiteButton.addEventListener("click", function () {
        colorButtonOnClick(7);
    })

    const saveButton = document.getElementById("button-save");
    saveButton.addEventListener("click", saveCurrentCanvasAsJSON);

    const loadButton = document.getElementById("button-load");
    loadButton.addEventListener("click", loadCanvasFromJSON);

    // JavaScript

    const colorButtons = document.querySelectorAll('.neat-button');
    const selectedColorSquare = document.querySelector('.selected-color');

    colorButtons.forEach(button => {
        button.addEventListener('click', () => {
            const colorStyle = getComputedStyle(button).backgroundColor;
            //selectedColorSquare.style.backgroundColor = colorStyle;
        });
    });



    // Set the canvas size and clear it
    canvas.width = 900;
    canvas.height = 900;

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(1.0, 1.0, 1.0, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    // for (let i = 0; i < 30; i++) {
    //     // for every row
    //     for (let j = 0; j < 30; j++) {
    //         // for every column

    //         // Calculate the positions of the four vertices of each square
    //         const x0 = ((i - 15) * 2.0) / 30;
    //         const y0 = ((j - 15) * 2.0) / 30;

    //         const x1 = x0 + 2.0 / 30;
    //         const y1 = y0 + 2.0 / 30;

    //         const x2 = (x0 + x1) / 2;
    //         const y2 = (y0 + y1) / 2;

    //         triangleVertices.push(x0, y0, 0.0, x2, y2, 0.0, x0, y1, 0.0); // left triangle
    //         triangleVertices.push(x0, y1, 0.0, x2, y2, 0.0, x1, y1, 0.0); // top triangle
    //         triangleVertices.push(x0, y0, 0.0, x2, y2, 0.0, x1, y0, 0.0); // bottom triangle
    //         triangleVertices.push(x1, y0, 0.0, x2, y2, 0.0, x1, y1, 0.0); // right triangle
    //     }
    // }

    // triangleColors = [];
    // for (let i = 0; i < 900; i++) {
    //     // for every square
    //     for (let l = 0; l < 4; l++) {
    //         // for every triangle
    //         for (let k = 0; k < 3; k++) {
    //             // for every vertex

    //                 const color = colors[7]; //white
    //                 triangleColors.push(color);

    //         }
    //     }
    // }
    // Get the attribute location and enable it
    // push the initial state to the gridStates array
    const state = {
        colors: triangleColors.slice(),
        positions: triangleVertices.slice(),
        cellState: pushedTriangles.slice()
    };

    gridStates.push(state);
    stateIndex++;
    console.log("INITIAL Grid States: ", gridStates);
    console.log("INITIAL State Index: ", stateIndex);
    console.log("INITIAL Grid States Length: ", gridStates.length);

    trianglePositionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, trianglePositionBuffer);
    gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array(triangleVertices),
        gl.STATIC_DRAW
    );

    triPositions = gl.getAttribLocation(program, "v_position");
    gl.vertexAttribPointer(triPositions, 3, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(triPositions);

    triangleColorBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, triangleColorBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(triangleColors), gl.STATIC_DRAW);

    triColors = gl.getAttribLocation(program, "v_color");
    gl.vertexAttribPointer(triColors, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(triColors);

    gl.drawArrays(gl.TRIANGLES, 0, triangleVertices.length / 3);

    isMouseDown = false;

    cellState = new Array(30)
        .fill(null)
        .map(() => new Array(30).fill(null).map(() => new Array(4).fill(false)));

    updateCurrentActionAndColor();

    canvas.addEventListener("mousedown", onMouseDown);
    canvas.addEventListener("mouseup", onMouseUp);
    canvas.addEventListener("mousemove", onMouseMove);
};

function onMouseDown(event) {
    isMouseDown = true;
}

function onMouseUp(event) {
    isMouseDown = false;

    // Push the copied arrays into the gridStates array
    const state = {
        colors: triangleColors.slice(),
        positions: triangleVertices.slice(),
        cellState: pushedTriangles.slice()
    };

    // get rid of the forward history of strokes by shortening the array
    gridStates.length = stateIndex + 1;

    stateIndex++;
    gridStates.push(state);

    console.log("Grid States: ", gridStates);
    console.log("State Index: ", stateIndex);
    console.log("Grid States Length: ", gridStates.length);

}

function findTriangle(event) {
    const rect = canvas.getBoundingClientRect();

    console.log("Client X: ", event.clientX);
    console.log("Client Y: ", event.clientY);
    console.log("Rect Left: ", rect.left);
    console.log("Rect Bottom: ", rect.bottom);

    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top + 30;

    console.log("Mouse X: ", mouseX);
    console.log("Mouse Y: ", mouseY);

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

    return { triangle, row, col };
}
function onMouseMove(event) {
    if (!isMouseDown) {
        return;
    }

    const { triangle, row, col } = findTriangle(event);
    const cellSize = canvas.width / 30;

    const cellKey = `${row}-${col}-${triangle}`;

    // Check if the triangle already exists in the pushedTriangles map
    if (!pushedTriangles.includes(cellKey)) {
        // This triangle hasn't been pushed yet, so we push it now
        pushedTriangles.push(cellKey);
        console.log("PUSHED TRIANGLES: ", pushedTriangles);

        const x0 = ((col - 15) * 2.0) / 30;
        const y0 = ((15 - row) * 2.0) / 30;

        const x1 = x0 + 2.0 / 30;
        const y1 = y0 + 2.0 / 30;

        const x2 = (x0 + x1) / 2;
        const y2 = (y0 + y1) / 2;

        if (drawing) {
            // Push the position vertices
            if (triangle == 0) {
                triangleVertices.push(x0, y0, 0.0, x2, y2, 0.0, x0, y1, 0.0); // left triangle
            } else if (triangle == 1) {
                triangleVertices.push(x0, y1, 0.0, x2, y2, 0.0, x1, y1, 0.0); // top triangle
            } else if (triangle == 2) {
                triangleVertices.push(x0, y0, 0.0, x2, y2, 0.0, x1, y0, 0.0); // bottom triangle
            } else if (triangle == 3) {
                triangleVertices.push(x1, y0, 0.0, x2, y2, 0.0, x1, y1, 0.0); // right triangle
            }

            // Push the color for the triangle
            for (let i = 0; i < 3; i++) {
                triangleColors.push(colors[currentColor]);
            }
        }



    } else {
        //get the triangle index from the pushed triangles
        
        
        const triangleIndex = pushedTriangles.indexOf(cellKey) * 3;
        console.log("Triangle Index: ", triangleIndex);
        if (drawing) {
            //Get the index of triangle by its cell key
            
            //change the color from the color array by the index
            triangleColors[triangleIndex] = colors[currentColor];
            triangleColors[triangleIndex + 1] = colors[currentColor];
            triangleColors[triangleIndex + 2] = colors[currentColor];

            console.log("Triangle Colors: ", triangleColors);

        } else if (erasing) {
            //Get the index of triangle by its cell key  

            if (pushedTriangles.includes(cellKey)) {
            //remove the corresponding position vertices with splice
            triangleVertices.splice(triangleIndex * 3, 9);

            //remove the corresponding color with splice
            triangleColors.splice(triangleIndex, 3);
            }

            //remove the cell key from the pushedTriangles
            pushedTriangles.splice(triangleIndex / 3, 1);

        }


    }

    console.log(
        `Mouse is in the ${triangle} triangle of square [${row}, ${col}].`
    );

    redrawGrid(true);
}

function clearCanvas() {
    console.log("CLEARING CANVAS");
    gl.clear(gl.COLOR_BUFFER_BIT);
}

function render() {
    //console.log("RENDERING");

    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, triangleVertices.length / 3);

    window.requestAnimFrame(render);
}

function redrawGrid(isNewState) {
    console.log("REDRAWING GRID");

    gl.bindBuffer(gl.ARRAY_BUFFER, trianglePositionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(triangleVertices), gl.STATIC_DRAW);

    triPositions = gl.getAttribLocation(program, "v_position");
    gl.vertexAttribPointer(triPositions, 3, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(triPositions);


    gl.bindBuffer(gl.ARRAY_BUFFER, triangleColorBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(triangleColors), gl.STATIC_DRAW);

    triColors = gl.getAttribLocation(program, "v_color");
    gl.vertexAttribPointer(triColors, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(triColors);

    render();
}

//saves the current position and color arrays to an external file.
function saveCurrentCanvasAsJSON() {
    console.log("SAVING CANVAS as JSON");

    const currentState = {
        colors: triangleColors.slice(),
        positions: triangleVertices.slice(),
        cellState: pushedTriangles.slice()
    };

    const json = JSON.stringify(currentState);
    const blob = new Blob([json], { type: "application/json" });

    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "canvas.json";
    a.click();

    console.log("JSON: ", json);
}

//loads the saved position and color arrays from an external file.
function loadCanvasFromJSON() {
    console.log("LOADING CANVAS from JSON");
    const input = document.createElement("input");
    input.type = "file";
    input.onchange = (event) => {
        const file = event.target.files[0];
        const reader = new FileReader();
        reader.onload = (event) => {
            const json = event.target.result;
            const state = JSON.parse(json);

            triangleColors = state.colors;
            triangleVertices = state.positions;

            gl.bindBuffer(gl.ARRAY_BUFFER, trianglePositionBuffer);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(triangleVertices), gl.STATIC_DRAW);

            triPositions = gl.getAttribLocation(program, "v_position");
            gl.vertexAttribPointer(triPositions, 3, gl.FLOAT, false, 0, 0);
            gl.enableVertexAttribArray(triPositions);

            gl.bindBuffer(gl.ARRAY_BUFFER, triangleColorBuffer);
            gl.bufferData(gl.ARRAY_BUFFER, flatten(triangleColors), gl.STATIC_DRAW);

            var newTriColors = gl.getAttribLocation(program, "v_color");
            gl.vertexAttribPointer(newTriColors, 4, gl.FLOAT, false, 0, 0);
            gl.enableVertexAttribArray(newTriColors);

            render();
        };
        reader.readAsText(file);
    };
    input.click();
}

function undo() {
    console.log("UNDOING");
    if (stateIndex > 0) {
        stateIndex--;
        console.log("New State Index: ", stateIndex);

        // Copy the colors and positions from gridStates[stateIndex]
        var newState = gridStates[stateIndex];

        triangleColors = newState.colors.slice();
        triangleVertices = newState.positions.slice();
        pushedTriangles = newState.cellState.slice();

        gl.bindBuffer(gl.ARRAY_BUFFER, triangleColorBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, flatten(triangleColors), gl.STATIC_DRAW);

        gl.bindBuffer(gl.ARRAY_BUFFER, trianglePositionBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(triangleVertices), gl.STATIC_DRAW);

        console.log("Grid States: ", gridStates);
        console.log("State Index: ", stateIndex);
        console.log("Grid States Length: ", gridStates.length);

        render();
    } else {
        alert("NO STATES TO UNDO!");
    }
}



function redo() {
    console.log("REDOING");
    if (stateIndex < gridStates.length - 1) {
        stateIndex++;
        console.log("New State Index: ", stateIndex);

        // Copy the colors and positions from gridStates[stateIndex]
        var newState = gridStates[stateIndex];
        
        triangleColors = newState.colors.slice();
        triangleVertices = newState.positions.slice();
        pushedTriangles = newState.cellState.slice();

        console.log("Triangle Colors: ", triangleColors);

        gl.bindBuffer(gl.ARRAY_BUFFER, trianglePositionBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(triangleVertices), gl.STATIC_DRAW);

        gl.bindBuffer(gl.ARRAY_BUFFER, triangleColorBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, flatten(triangleColors), gl.STATIC_DRAW);

        var newTriColors = gl.getAttribLocation(program, "v_color");
        gl.vertexAttribPointer(newTriColors, 4, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(newTriColors);

        console.log("Grid States: ", gridStates);
        console.log("State Index: ", stateIndex);
        console.log("Grid States Length: ", gridStates.length);

        render();
    } else {
        alert("NO STATES TO REDO!");
    }
}

function updateCurrentActionAndColor() {
    const actionElement = document.getElementById("action");
    const colorNameElement = document.getElementById("color-name");

    if (drawing) {
        actionElement.textContent = "Drawing";
    } else if (erasing) {
        actionElement.textContent = "Erasing";
        colorNameElement.textContent = "Eraser";

    }
    colorNameElement.textContent = getColorName(currentColor);
}

// Function to get the color name based on the color index
function getColorName(index) {
    const colorNames = [
        "Black",
        "Magenta",
        "Cyan",
        "Yellow",
        "Red",
        "Green",
        "Blue",
        "White",
    ];
    return colorNames[index];
}

function colorButtonOnClick(index) {
    currentColor = index;
    updateCurrentActionAndColor();
    drawing = true;
    erasing = false;
}