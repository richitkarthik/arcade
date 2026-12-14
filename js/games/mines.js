// mines cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["mines"] = function () {
  const { ctx, W, H, roundRect, banner, beep, circleHits, axisX, axisY } = Arcade.api;
  const noteWrong = Arcade.api.noteWrong;
  const rejectSpace = Arcade.api.rejectSpace;
  const rejectMove = Arcade.api.rejectMove;
  const input = Arcade.input;
  const hudScore = Arcade.api.hudScore;
  const hudBest = Arcade.api.hudBest;
  const endRun = Arcade.api.endRun;
  const MOVE4 = Arcade.MOVE4;
  const HORIZ = Arcade.HORIZ;
  function createMines() {
    const COLS = 6;
    const ROWS = 8;
    const CELL = 58;
    const OX = (W - COLS * CELL) / 2;
    const OY = 48;
    let grid = [];
    let cursor = 0;
    let planted = false;
    let score = 0;
    let state = "play";
    let saved = { done: false };
    function fresh() {
      grid = Array.from({ length: COLS * ROWS }, () => ({ mine: false, open: false, n: 0 }));
      planted = false;
      score = 0;
      cursor = COLS * (ROWS - 1) + 2;
    }
    fresh();
    function plant(safe) {
      const spots = grid.map((_, i) => i).filter((i) => i !== safe);
      for (let n = 0; n < 9; n++) {
        const pick = Math.floor(Math.random() * spots.length);
        grid[spots.splice(pick, 1)[0]].mine = true;
      }
      grid.forEach((cell, i) => {
        if (cell.mine) return;
        const c = i % COLS;
        const r = Math.floor(i / COLS);
        let count = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nc = c + dc;
            const nr = r + dr;
            if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS) continue;
            if (grid[nr * COLS + nc].mine) count += 1;
          }
        }
        cell.n = count;
      });
      planted = true;
    }
    function reveal(i) {
      const cell = grid[i];
      if (!cell || cell.open) return;
      if (!planted) plant(i);
      cell.open = true;
      if (cell.mine) {
        state = "dead";
        endRun("mines", score, saved);
        return;
      }
      score += 1;
      hudScore.textContent = String(score);
      if (cell.n === 0) {
        const c = i % COLS;
        const r = Math.floor(i / COLS);
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nc = c + dc;
            const nr = r + dr;
            if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS) continue;
            reveal(nr * COLS + nc);
          }
        }
      }
      if (grid.every((item) => item.mine || item.open)) {
        state = "win";
        endRun("mines", score, saved);
      }
    }
    function update() {
      if ((state === "dead" || state === "win") && (input.pressed.has("Enter") || input.pressed.has("Space"))) {
        state = "play";
        saved = { done: false };
        hudScore.textContent = "0";
        fresh();
        return;
      }
      if (state !== "play") return;
      const map = { KeyA: -1, ArrowLeft: -1, KeyD: 1, ArrowRight: 1, KeyW: -COLS, ArrowUp: -COLS, KeyS: COLS, ArrowDown: COLS };
      Object.keys(map).forEach((code) => {
        if (!input.pressed.has(code)) return;
        const next = cursor + map[code];
        const rowMove = Math.abs(map[code]) === 1;
        if (rowMove && Math.floor(next / COLS) !== Math.floor(cursor / COLS)) return;
        if (next >= 0 && next < grid.length) cursor = next;
      });
      const tap = Arcade.pointer;
      if (tap) {
        const col = Math.floor((tap.x - OX) / CELL);
        const row = Math.floor((tap.y - OY) / CELL);
        if (col >= 0 && col < COLS && row >= 0 && row < ROWS) {
          cursor = row * COLS + col;
          reveal(cursor);
        }
      }
      if (!tap && (input.pressed.has("Enter") || input.pressed.has("Space"))) reveal(cursor);
    }
    function draw() {
      ctx.fillStyle = "#10180e";
      ctx.fillRect(0, 0, W, H);
      grid.forEach((cell, i) => {
        const x = OX + (i % COLS) * CELL;
        const y = OY + Math.floor(i / COLS) * CELL;
        ctx.fillStyle = cell.open ? (cell.mine ? "#ff4d6a" : "#d5e2c4") : "#243024";
        roundRect(x + 3, y + 3, CELL - 6, CELL - 6, 6);
        ctx.fill();
        if (i === cursor) {
          ctx.strokeStyle = "#ffc857";
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.lineWidth = 1;
        }
        if (cell.open && !cell.mine && cell.n) {
          ctx.fillStyle = "#1a2418";
          ctx.font = "700 20px 'Avenir Next', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(String(cell.n), x + CELL / 2, y + 36);
        }
      });
      if (state === "dead") banner("Boom", "Enter to retry");
      if (state === "win") banner("Cleared", "Enter to replay");
    }
    return { name: "Mines", update, draw };
  }
  return createMines();
};
