// drop cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["drop"] = function () {
  const { ctx, W, H, roundRect, banner, beep, sfx, circleHits, axisX, axisY } = Arcade.api;
  const noteWrong = Arcade.api.noteWrong;
  const rejectSpace = Arcade.api.rejectSpace;
  const rejectMove = Arcade.api.rejectMove;
  const input = Arcade.input;
  const hudScore = Arcade.api.hudScore;
  const hudBest = Arcade.api.hudBest;
  const endRun = Arcade.api.endRun;
  const MOVE4 = Arcade.MOVE4;
  const HORIZ = Arcade.HORIZ;
  function createDrop() {
    const COLS = 10;
    const ROWS = 16;
    const CELL = 28;
    const OX = (W - COLS * CELL) / 2;
    const OY = 48;
    const SHAPES = [
      [[0, 0], [1, 0], [0, 1], [1, 1]],
      [[0, 0], [1, 0], [2, 0], [3, 0]],
      [[0, 0], [1, 0], [2, 0], [1, 1]],
      [[0, 0], [0, 1], [0, 2], [1, 2]],
      [[1, 0], [1, 1], [1, 2], [0, 2]]
    ];
    const COLORS = ["#67f6ff", "#ffc857", "#ff5d8f", "#5dff9a", "#b388ff"];
    let grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    let piece = null;
    let dropIn = 0.55;
    let score = 0;
    let state = "ready";
    let saved = { done: false };
    function fits(cells, ox, oy) {
      return cells.every(([x, y]) => {
        const cx = ox + x;
        const cy = oy + y;
        return cx >= 0 && cx < COLS && cy < ROWS && (cy < 0 || !grid[cy][cx]);
      });
    }
    let nextKind = Math.floor(Arcade.rng() * SHAPES.length);
    function spawn() {
      const kind = nextKind;
      nextKind = Math.floor(Arcade.rng() * SHAPES.length);
      piece = { cells: SHAPES[kind].map((p) => p.slice()), x: 3, y: -1, color: COLORS[kind] };
      if (!fits(piece.cells, piece.x, piece.y + 1)) {
        state = "dead";
        endRun("drop", score, saved);
      }
    }
    function lock() {
      piece.cells.forEach(([x, y]) => {
        const cy = piece.y + y;
        if (cy >= 0) grid[cy][piece.x + x] = piece.color;
      });
      let cleared = 0;
      grid = grid.filter((row) => {
        if (row.every(Boolean)) { cleared += 1; return false; }
        return true;
      });
      while (grid.length < ROWS) grid.unshift(Array(COLS).fill(0));
      if (cleared) {
        score += cleared * 10;
        hudScore.textContent = String(score);
        sfx("score");
      }
      spawn();
    }
    function rotate() {
      const next = piece.cells.map(([x, y]) => [y, -x]);
      const minX = Math.min(...next.map((p) => p[0]));
      const minY = Math.min(...next.map((p) => p[1]));
      const shifted = next.map(([x, y]) => [x - minX, y - minY]);
      if (fits(shifted, piece.x, piece.y)) piece.cells = shifted;
    }
    function update(dt) {
      rejectSpace();
      if (state === "dead" && input.pressed.has("Enter")) {
        grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
        piece = null; score = 0; state = "ready"; saved = { done: false };
        hudScore.textContent = "0";
        return;
      }
      const left = input.pressed.has("KeyA") || input.pressed.has("ArrowLeft");
      const right = input.pressed.has("KeyD") || input.pressed.has("ArrowRight");
      const turn = input.pressed.has("KeyW") || input.pressed.has("ArrowUp");
      const soft = input.down.has("KeyS") || input.down.has("ArrowDown");
      if (state === "ready" && (left || right || turn)) { state = "play"; spawn(); }
      if (state !== "play" || !piece) return;
      if (left && fits(piece.cells, piece.x - 1, piece.y)) piece.x -= 1;
      if (right && fits(piece.cells, piece.x + 1, piece.y)) piece.x += 1;
      if (turn) rotate();
      dropIn -= dt * (soft ? 8 : 1);
      if (dropIn <= 0) {
        dropIn = Math.max(0.18, (0.55 - score * 0.004) * Arcade.mods.speed);
        if (fits(piece.cells, piece.x, piece.y + 1)) piece.y += 1;
        else lock();
      }
    }
    function draw() {
      ctx.fillStyle = "#10141c";
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "#2a3148";
      ctx.strokeRect(OX, OY, COLS * CELL, ROWS * CELL);
      function cell(c, r, color) {
        if (r < 0) return;
        ctx.fillStyle = color;
        ctx.fillRect(OX + c * CELL + 1, OY + r * CELL + 1, CELL - 2, CELL - 2);
      }
      grid.forEach((row, r) => row.forEach((color, c) => { if (color) cell(c, r, color); }));
      if (piece) piece.cells.forEach(([x, y]) => cell(piece.x + x, piece.y + y, piece.color));
      ctx.fillStyle = "#8a7ba8";
      ctx.font = "12px 'Avenir Next', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("next", W - 40, 24);
      SHAPES[nextKind].forEach(([x, y]) => {
        ctx.fillStyle = COLORS[nextKind];
        ctx.fillRect(W - 56 + x * 12, 30 + y * 12, 10, 10);
      });
      if (state === "ready") banner("Drop", "A/D move · W rotate");
      if (state === "dead") banner("Stacked out", "Enter to retry");
    }
    return { name: "Drop", update, draw };
  }
  return createDrop();
};
