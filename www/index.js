import init, { Universe, Rule, PositionSet } from "wasm-game-of-life";

async function main() {
  const { memory } = await init();

  const CELL_SIZE = 4; // px
  const GRID_COLOR = "#CCCCCC";
  const DEAD_COLOR = "#FFFFFF";
  const ALIVE_COLOR = "#000000";

  // Construct the universe, and get its width and height.
  let universe = Universe.new(PositionSet.empty(), Rule.life());
  const width = universe.width();
  const height = universe.height();

  // Give the canvas room for all of our cells and a 1px border
  // around each of them.
  const canvas = document.getElementById("game-of-life-canvas");
  canvas.height = (CELL_SIZE + 1) * height + 1;
  canvas.width = (CELL_SIZE + 1) * width + 1;

  const ctx = canvas.getContext("2d");

  let animationId = null;

  const universeTick = () => {
    universe.tick();

    drawBoard();
  };

  const renderLoop = () => {
    universeTick();

    animationId = requestAnimationFrame(renderLoop);
  };

  const drawGrid = () => {
    ctx.beginPath();
    ctx.strokeStyle = GRID_COLOR;

    // Vertical lines.
    for (let i = 0; i < width; i++) {
      ctx.moveTo(i * (CELL_SIZE + 1) + 1, 0);
      ctx.lineTo(i * (CELL_SIZE + 1) + 1, (CELL_SIZE + 1) * height + 1);
    }

    // Horizontal lines.
    for (let j = 0; j < height; j++) {
      ctx.moveTo(0, j * (CELL_SIZE + 1) + 1);
      ctx.lineTo((CELL_SIZE + 1) * width + 1, j * (CELL_SIZE + 1) + 1);
    }

    ctx.stroke();
  };

  const getIndex = (row, column) => {
    return row * width + column;
  };

  const bitIsSet = (n, arr) => {
    const byte = Math.floor(n / 8);
    const mask = 1 << (n % 8);
    return (arr[byte] & mask) === mask;
  };

  const drawCells = () => {
    const cellsPtr = universe.cells();
    const cells = new Uint8Array(memory.buffer, cellsPtr, (width * height) / 8);

    ctx.beginPath();

    for (let row = 0; row < height; row++) {
      for (let col = 0; col < width; col++) {
        const idx = getIndex(row, col);

        ctx.fillStyle = bitIsSet(idx, cells) ? ALIVE_COLOR : DEAD_COLOR;

        ctx.fillRect(
          col * (CELL_SIZE + 1) + 1,
          row * (CELL_SIZE + 1) + 1,
          CELL_SIZE,
          CELL_SIZE,
        );
      }
    }

    ctx.stroke();
  };

  const drawBoard = () => {
    drawGrid();
    drawCells();
  };

  const playPauseButton = document.getElementById("play-pause");

  const isPaused = () => animationId === null;

  const play = () => {
    playPauseButton.textContent = "⏸";
    renderLoop();
  };

  const pause = () => {
    playPauseButton.textContent = "▶";
    cancelAnimationFrame(animationId);
    animationId = null;
  };

  playPauseButton.addEventListener("click", (event) => {
    isPaused() ? play() : pause();
  });

  const stepButton = document.getElementById("step");

  stepButton.addEventListener("click", (event) => {
    universeTick();
  });

  canvas.addEventListener("click", (event) => {
    const boundingRect = canvas.getBoundingClientRect();

    const scaleX = canvas.width / boundingRect.width;
    const scaleY = canvas.height / boundingRect.height;

    const canvasLeft = (event.clientX - boundingRect.left) * scaleX;
    const canvasTop = (event.clientY - boundingRect.top) * scaleY;

    const row = Math.min(Math.floor(canvasTop / (CELL_SIZE + 1)), height - 1);
    const col = Math.min(Math.floor(canvasLeft / (CELL_SIZE + 1)), width - 1);

    universe.toggle_cell(row, col);

    drawBoard();
  });

  const starts = {
    empty: () => PositionSet.empty(),
    glider: () => PositionSet.glider(),
    lwss: () => PositionSet.lwss(),
    two_lwss_accident: () => PositionSet.two_lwss_accident(),
    row: () => PositionSet.row(10),
    column: () => PositionSet.column(10),
    monster_without_death: () => PositionSet.monster_without_death(),
    random: () => PositionSet.random(0.2),
  };

  const ruleSets = {
    life: () => Rule.life(),
    freeze: () => Rule.freeze(),
    life_without_death: () => Rule.life_without_death(),
    modified_life_without_death: () => Rule.modified_life_without_death(),
    maze: () => Rule.maze(),
    morley: () => Rule.morley(),
  };

  const startSelect = document.getElementById("start");
  const ruleSelect = document.getElementById("rule-set");

  startSelect.addEventListener("change", (event) => {
    pause();
    const selectedStart = event.currentTarget.value;
    const selectedRule = ruleSelect.value;
    const nextUniverse = Universe.new(
      starts[selectedStart](),
      ruleSets[selectedRule](),
    );
    universe.free();
    universe = nextUniverse;
    drawBoard();
  });

  ruleSelect.addEventListener("change", (event) => {
    pause();
    const selectedStart = startSelect.value;
    const selectedRule = event.currentTarget.value;
    const nextUniverse = Universe.new(
      starts[selectedStart](),
      ruleSets[selectedRule](),
    );
    universe.free();
    universe = nextUniverse;
    drawBoard();
  });

  drawBoard();

  // Start with the game paused
  pause();
}

main().catch(console.error);
