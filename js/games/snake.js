// snake cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["snake"] = function () {
  const { ctx, W, H, roundRect, banner, beep, sfx, circleHits, axisX, axisY } = Arcade.api;
  const noteWrong = Arcade.api.noteWrong;
  const rejectSpace = Arcade.api.rejectSpace;
  const rejectMove = Arcade.api.rejectMove;
  const input = Arcade.input;
  const hudScore = Arcade.api.hudScore;
  const hudBest = Arcade.api.hudBest;
  const endRun = Arcade.api.endRun;
  const saveScore = Arcade.api.saveScore;
  const scores = Arcade.api.scores;
  const MOVE4 = Arcade.MOVE4;
  const HORIZ = Arcade.HORIZ;
  function createSnake() {
    const COLS = 20;
    const ROWS = 26;
    const CELL = 22;
    const OX = (W - COLS * CELL) / 2;
    const OY = 28;
    let snake, dir, nextDir, food, score, state, acc, tick, t, saved;
  
    function placeFood() {
      for (let n = 0; n < 200; n++) {
        const x = Math.floor(Arcade.rng() * COLS);
        const y = Math.floor(Arcade.rng() * ROWS);
        if (!snake.some((s) => s.x === x && s.y === y)) return { x: x, y: y };
      }
      return { x: 0, y: 0 };
    }
  
    function reset() {
      snake = [{ x: 8, y: 13 }, { x: 7, y: 13 }, { x: 6, y: 13 }, { x: 5, y: 13 }];
      dir = [1, 0];
      nextDir = null;
      score = 0;
      state = "ready";
      acc = 0;
      tick = 0.14;
      saved = false;
      food = placeFood();
      hudScore.textContent = "0";
    }
  
    reset();
  
    function die() {
      state = "dead";
      sfx("die");
      if (!saved) {
        saved = true;
        if (saveScore("snake", score)) hudBest.textContent = String(scores.snake);
      }
    }
  
    function queue(nx, ny) {
      const ref = nextDir || dir;
      if (nx === -ref[0] && ny === -ref[1]) return;
      nextDir = [nx, ny];
      if (state === "ready") state = "play";
    }
  
    function update(dt) {
      t = (t || 0) + dt;
      if (input.pressed.has("Space")) {
        noteWrong("Space is the Flappy Bird button. Snake turns with WASD or the arrows.");
      }
      const map = {
        KeyW: [0, -1], ArrowUp: [0, -1],
        KeyS: [0, 1], ArrowDown: [0, 1],
        KeyA: [-1, 0], ArrowLeft: [-1, 0],
        KeyD: [1, 0], ArrowRight: [1, 0]
      };
      Object.keys(map).forEach((code) => {
        if (input.pressed.has(code)) queue(map[code][0], map[code][1]);
      });
      if ((state === "dead" || state === "win") && input.pressed.has("Enter")) {
        reset();
        return;
      }
      if (state !== "play") return;
      acc += dt;
      // Consume at most one grid step per frame. A background tab or a slow
      // frame can leave acc far ahead of tick; draining it all at once used
      // to teleport the snake through its own body and call it a tangle.
      let steps = 0;
      while (acc >= tick && steps < 1) {
        acc -= tick;
        steps += 1;
        step();
        if (state !== "play") { acc = 0; return; }
      }
    }

    function step() {
      if (nextDir) {
        dir = nextDir;
        nextDir = null;
      }
      const head = { x: snake[0].x + dir[0], y: snake[0].y + dir[1] };
      if (head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= ROWS) {
        die();
        return;
      }
      const eating = head.x === food.x && head.y === food.y;
      const body = eating ? snake : snake.slice(0, -1);
      if (body.some((s) => s.x === head.x && s.y === head.y)) {
        die();
        return;
      }
      snake.unshift(head);
      if (eating) {
        score += 1;
        hudScore.textContent = String(score);
        sfx("eat");
        food = placeFood();
        tick = Math.max(0.06, (0.14 - score * 0.004) * Arcade.mods.speed);
      } else {
        snake.pop();
      }
    }
  
    function draw() {
      ctx.fillStyle = "#07140c";
      ctx.fillRect(0, 0, W, H);
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          ctx.fillStyle = (x + y) % 2 === 0 ? "#0c1c12" : "#0a1810";
          ctx.fillRect(OX + x * CELL, OY + y * CELL, CELL, CELL);
        }
      }
      ctx.strokeStyle = "#1e4a30";
      ctx.strokeRect(OX + 0.5, OY + 0.5, COLS * CELL - 1, ROWS * CELL - 1);
      const pulse = 0.75 + Math.sin((t || 0) * 6) * 0.25;
      ctx.fillStyle = `rgba(255, 77, 205, ${pulse})`;
      roundRect(OX + food.x * CELL + 4, OY + food.y * CELL + 4, CELL - 8, CELL - 8, 4);
      ctx.fill();
      snake.forEach((s, i) => {
        const shade = i === 0 ? "#d6ffe8" : "#5dff9a";
        ctx.fillStyle = shade;
        roundRect(OX + s.x * CELL + 2, OY + s.y * CELL + 2, CELL - 4, CELL - 4, 4);
        ctx.fill();
      });
      const head = snake[0];
      ctx.fillStyle = "#102016";
      const ex = dir[0] * 4;
      const ey = dir[1] * 4;
      ctx.beginPath();
      ctx.arc(OX + head.x * CELL + 8 + ex, OY + head.y * CELL + 7 + ey, 1.7, 0, Math.PI * 2);
      ctx.arc(OX + head.x * CELL + 14 + ex, OY + head.y * CELL + 7 + ey, 1.7, 0, Math.PI * 2);
      ctx.fill();
      if (state === "ready") banner("Snake", "WASD or arrow keys");
      if (state === "dead") banner("Tangled", "Enter to retry");
    }
  
    return {
      name: "Snake",
      update: update,
      draw: draw
    };
  }
  return createSnake();
};
