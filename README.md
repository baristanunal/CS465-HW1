# WebGL grid painter

A browser drawing tool built on raw **WebGL**. The canvas is a grid of squares, each split along its diagonals into triangles, and the user paints triangles with the mouse.

Homework 1 for **CS 465 Computer Graphics**, Bilkent University, Fall 2023.

## Features

- Square grid split into triangles ("squares and diagonals"); clicks and drags paint the triangle under the cursor
- Colour palette: black, white, red, green, blue, yellow, cyan, magenta
- **Undo / redo** of whole strokes, kept as a history of grid states
- **Save / load** a drawing to and from a file

## Running

Open `src/grid-tri.html` in a browser (or serve the folder with any static server, e.g. `python3 -m http.server`). The shared WebGL helpers (`initShaders`, `MV.js`, `webgl-utils`) are in `common/`.

## Team

Barış Tan Ünal, Mert Ünlü
