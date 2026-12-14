// slide cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["slide"] = function () {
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
  function createSlide() {
    let board = [];
    let score = 0;
    let state = "play";
    let saved = { done: false };
    function empty() { return Array.from({ length: 16 }, () => 0); }
    function spawn(into) {
      const open = into.map((n, i) => n ? -1 : i).filter((i) => i >= 0);
      if (!open.length) return into;
      into[open[Math.floor(Arcade.rng() * open.length)]] = Arcade.rng() < 0.9 ? 2 : 4;
      return into;
    }
    function reset() {
      board = spawn(spawn(empty()));
      score = 0;
      state = "play";
      saved = { done: false };
      hudScore.textContent = "0";
    }
    reset();
    function line(values) {
      const nums = values.filter(Boolean);
      const out = [];
      let gained = 0;
      for (let i = 0; i < nums.length; i++) {
        if (nums[i] === nums[i + 1]) {
          out.push(nums[i] * 2);
          gained += nums[i] * 2;
          i += 1;
        } else out.push(nums[i]);
      }
      while (out.length < 4) out.push(0);
      return { out: out, gained: gained };
    }
    function rows() {
      return [0, 1, 2, 3].map((r) => board.slice(r * 4, r * 4 + 4));
    }
    function write(nextRows) {
      board = nextRows.flat();
    }
    function stuck() {
      if (board.some((n) => n === 0)) return false;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const v = board[r * 4 + c];
          if (c < 3 && v === board[r * 4 + c + 1]) return false;
          if (r < 3 && v === board[(r + 1) * 4 + c]) return false;
        }
      }
      return true;
    }
    function move(dir) {
      const before = board.join(",");
      let gained = 0;
      if (dir === "left" || dir === "right") {
        const next = rows().map((row) => {
          const src = dir === "right" ? row.slice().reverse() : row;
          const slid = line(src);
          gained += slid.gained;
          return dir === "right" ? slid.out.reverse() : slid.out;
        });
        write(next);
      } else {
        const cols = [0, 1, 2, 3].map((c) => [0, 1, 2, 3].map((r) => board[r * 4 + c]));
        const next = cols.map((col) => {
          const src = dir === "down" ? col.slice().reverse() : col;
          const slid = line(src);
          gained += slid.gained;
          return dir === "down" ? slid.out.reverse() : slid.out;
        });
        board = empty();
        next.forEach((col, c) => col.forEach((v, r) => { board[r * 4 + c] = v; }));
      }
      if (board.join(",") === before) return;
      score += gained;
      hudScore.textContent = String(score);
      if (gained) sfx("score");
      spawn(board);
      if (stuck()) { state = "dead"; endRun("slide", score, saved); }
    }
    function update() {
      if (state === "dead" && (input.pressed.has("Enter") || input.pressed.has("Space"))) { reset(); return; }
      if (state !== "play") return;
      const tap = Arcade.pointer;
      if (tap) {
        const size = 92;
        const gap = 10;
        const ox = (W - 4 * size - 3 * gap) / 2;
        const oy = 90;
        const col = Math.floor((tap.x - ox) / (size + gap));
        const row = Math.floor((tap.y - oy) / (size + gap));
        if (col >= 0 && col < 4 && row >= 0 && row < 4 && board[row * 4 + col]) {
          const emptyAt = board.indexOf(0);
          const ec = emptyAt % 4;
          const er = Math.floor(emptyAt / 4);
          if (row === er && col < ec) move("right");
          else if (row === er && col > ec) move("left");
          else if (col === ec && row < er) move("down");
          else if (col === ec && row > er) move("up");
        }
      }
      if (input.pressed.has("KeyA") || input.pressed.has("ArrowLeft")) move("left");
      if (input.pressed.has("KeyD") || input.pressed.has("ArrowRight")) move("right");
      if (input.pressed.has("KeyW") || input.pressed.has("ArrowUp")) move("up");
      if (input.pressed.has("KeyS") || input.pressed.has("ArrowDown")) move("down");
    }
    function draw() {
      ctx.fillStyle = "#1a1428";
      ctx.fillRect(0, 0, W, H);
      const size = 92;
      const gap = 10;
      const ox = (W - 4 * size - 3 * gap) / 2;
      const oy = 90;
      const colors = { 0: "#2a2140", 2: "#67f6ff", 4: "#5dff9a", 8: "#ffc857", 16: "#ff8c42", 32: "#ff5d8f", 64: "#b388ff" };
      board.forEach((n, i) => {
        const x = ox + (i % 4) * (size + gap);
        const y = oy + Math.floor(i / 4) * (size + gap);
        ctx.fillStyle = colors[n] || "#fff";
        roundRect(x, y, size, size, 10);
        ctx.fill();
        if (n) {
          ctx.fillStyle = "#1a1020";
          ctx.font = "700 28px 'Avenir Next', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(String(n), x + size / 2, y + 56);
        }
      });
      if (state === "dead") banner("No moves", "Enter to retry");
    }
    return { name: "Slide", update, draw };
  }
  return createSlide();
};
