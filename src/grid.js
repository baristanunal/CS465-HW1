// CS465 Homework #01
// Mert Ünlü - 22003747
// Barış Tan Ünal - 22003617

var canvas;
var gl;
var index = 0;

window.onload = function init() {
  canvas = document.getElementById("canvas");
  gl = WebGLUtils.setupWebGL(canvas);

  if (!gl) {
    alert("WebGL isn't available");
  }

  var program = initShaders(gl, "vertex-shader", "fragment-shader");
  gl.useProgram(program);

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
      const x0 = ((i - 15) * 2.0) / 30;
      const y0 = ((j - 15) * 2.0) / 30;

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
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array(squarePositions),
    gl.STATIC_DRAW
  );

  console.log("SQUARE: " + squarePositionBuffer);

  // Set up vertex buffer for diagonals
  const diagonalPositions = [];
  for (let i = 0; i < 30; i++) {
    for (let j = 0; j < 30; j++) {
      // Calculate the positions of the four vertices of each square
      const x0 = ((i - 15) * 2.0) / 30;
      const y0 = ((j - 15) * 2.0) / 30;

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
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array(diagonalPositions),
    gl.STATIC_DRAW
  );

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
    .map(() => new Array(30).fill(null).map(() => new Array(4).fill(false)));

  const filledTrianglesVertices = [];
  const filledTrianglesColors = [];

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

    console.log(
      `Mouse is in the ${triangle} triangle of square [${row}, ${col}].`
    );

    // Toggle the state of the clicked cell
    cellState[row][col][triangle] = true;
    console.log(cellState);
    // Calculate the vertices for the filled triangle
    const x0 = col * cellSize;
    const y0 = row * cellSize;
    const x1 = x0 + cellSize;
    const y1 = y0;
    const x2 = x0;
    const y2 = y0 + cellSize;

    if (triangle === 0) {
      filledTrianglesVertices.push(x0, y0, x1, y1, x2, y2);
    } else if (triangle === 1) {
      filledTrianglesVertices.push(x0, y0, x1, y1, x2, y2);
    } else if (triangle === 2) {
      filledTrianglesVertices.push(x0, y0, x1, y1, x2, y2);
    } else if (triangle === 3) {
      filledTrianglesVertices.push(x0, y0, x1, y1, x2, y2);
    }

    const black = [0.0, 0.0, 0.0];

    // Add the color to the filled triangle colors array
    filledTrianglesColors.push(...black, ...black, ...black);

    // Clear the canvas to white
    clearCanvas();

    // Redraw the grid
    redrawGrid();

    // Redraw the cells based on the updated state
    //drawCells();

    // Draw the filled triangles
    drawFilledTriangles(filledTrianglesVertices, filledTrianglesColors);
  }

  function drawFilledTriangles(vertices, colors) {
    console.log("DRAWING FILLED TRIANGLES");

    const filledTriangleBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, filledTriangleBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);

    const colorBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(colors), gl.STATIC_DRAW);

    const positionLocation = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(positionLocation);

    const colorLocation = gl.getAttribLocation(program, "a_color");
    gl.enableVertexAttribArray(colorLocation);

    // Bind the position buffer
    gl.bindBuffer(gl.ARRAY_BUFFER, filledTriangleBuffer);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    // Bind the color buffer
    gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
    gl.vertexAttribPointer(colorLocation, 3, gl.FLOAT, false, 0, 0);

    // Draw the filled triangles
    gl.drawArrays(gl.TRIANGLES, 0, vertices.length / 2);

    console.log();
    index++;
  }

  function drawCells() {
    const cellSize = canvas.width / 30;
    gl.uniform4f(gl.getUniformLocation(program, "u_color"), 0.0, 0.0, 0.0, 1.0);

    for (let row = 0; row < 30; row++) {
      for (let col = 0; col < 30; col++) {
        for (let triangle = 0; triangle < 4; triangle++) {
          if (cellState[row][col][triangle]) {
            const cellCenterX = col * cellSize + cellSize / 2;
            const cellCenterY = row * cellSize + cellSize / 2;

            // Determine the vertices of the filled triangle
            const vertices = [];

            switch (triangle) {
              case 0: // left
                vertices.push(cellCenterX, cellCenterY);
                vertices.push(
                  cellCenterX - cellSize / 2,
                  cellCenterY - cellSize / 2
                );
                vertices.push(
                  cellCenterX - cellSize / 2,
                  cellCenterY + cellSize / 2
                );
                break;
              case 1: // top
                vertices.push(cellCenterX, cellCenterY);
                vertices.push(
                  cellCenterX - cellSize / 2,
                  cellCenterY + cellSize / 2
                );
                vertices.push(
                  cellCenterX + cellSize / 2,
                  cellCenterY + cellSize / 2
                );
                break;
              case 2: // bottom
                vertices.push(cellCenterX, cellCenterY);
                vertices.push(
                  cellCenterX - cellSize / 2,
                  cellCenterY - cellSize / 2
                );
                vertices.push(
                  cellCenterX + cellSize / 2,
                  cellCenterY - cellSize / 2
                );
                break;
              case 3: // right
                vertices.push(cellCenterX, cellCenterY);
                vertices.push(
                  cellCenterX + cellSize / 2,
                  cellCenterY - cellSize / 2
                );
                vertices.push(
                  cellCenterX + cellSize / 2,
                  cellCenterY + cellSize / 2
                );
                break;
            }

            gl.bufferData(
              gl.ARRAY_BUFFER,
              new Float32Array(vertices),
              gl.STATIC_DRAW
            );
            gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
          }
        }
      }
    }
  }

  function clearCanvas() {
    gl.clear(gl.COLOR_BUFFER_BIT);
  }

  function redrawGrid() {
    // Draw the squares
    gl.bindBuffer(gl.ARRAY_BUFFER, squarePositionBuffer);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.LINES, 0, squarePositions.length / 2);

    // Draw the diagonals
    gl.bindBuffer(gl.ARRAY_BUFFER, diagonalPositionBuffer);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.LINES, 0, diagonalPositions.length / 2);
  }
};

function render() {
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLES, 0, index);

  window.requestAnimFrame(render);
}
