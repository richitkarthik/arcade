// frog cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["frog"] = function () {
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
  function createFrog() {
    const COLS = 8;
    const ROWS = 9;
    const CELL = 52;
    const OX = (W - COLS * CELL) / 2;
    const OY = 36;
    let frog = { c: 3, r: 8 };
    let cars = [];
    let score = 0;
    let speed = 90;
    let state = "ready";
    let saved = { done: false };
    function fill() {
      cars = [];
      for (let r = 1; r <= 6; r++) {
        const dir = r % 2 ? 1 : -1;
        const phase = (r * 97) % 210;
        for (let i = 0; i < 2; i++) cars.push({ r: r, x: (i * 210 + phase) % 420, dir: dir, w: 62 });
      }
    }
    fill();
    function hop(dc, dr) {
      if (state === "ready") state = "play";
      if (state !== "play") return;
      frog.c = Math.max(0, Math.min(COLS - 1, frog.c + dc));
      frog.r = Math.max(0, Math.min(ROWS - 1, frog.r + dr));
      if (frog.r === 0) {
        score += 1;
        hudScore.textContent = String(score);
        speed = Math.min(220, (speed + 12) * Arcade.mods.speed);
        frog = { c: 3, r: 8 };
        sfx("score");
      }
    }
    function update(dt) {
      rejectSpace();
      if (state === "dead" && input.pressed.has("Enter")) {
        frog = { c: 3, r: 8 }; score = 0; speed = 90; state = "ready"; saved = { done: false };
        hudScore.textContent = "0";
        fill();
        return;
      }
      if (input.pressed.has("KeyA") || input.pressed.has("ArrowLeft")) hop(-1, 0);
      if (input.pressed.has("KeyD") || input.pressed.has("ArrowRight")) hop(1, 0);
      if (input.pressed.has("KeyW") || input.pressed.has("ArrowUp")) hop(0, -1);
      if (input.pressed.has("KeyS") || input.pressed.has("ArrowDown")) hop(0, 1);
      if (state !== "play") return;
      cars.forEach((car) => {
        car.x += car.dir * speed * dt;
        if (car.x > COLS * CELL) car.x = -car.w;
        if (car.x < -car.w) car.x = COLS * CELL;
        const fx = frog.c * CELL;
        if (car.r === frog.r && fx < car.x + car.w - 12 && fx + CELL - 12 > car.x + 12) {
          state = "dead";
          endRun("frog", score, saved);
        }
      });
    }
    function draw() {
      ctx.fillStyle = "#102018";
      ctx.fillRect(0, 0, W, H);
      for (let r = 0; r < ROWS; r++) {
        ctx.fillStyle = r === 0 || r === 8 ? "#245c38" : r % 2 ? "#1a1a22" : "#22222c";
        ctx.fillRect(OX, OY + r * CELL, COLS * CELL, CELL - 2);
      }
      cars.forEach((car) => {
        ctx.fillStyle = car.dir > 0 ? "#ff5d8f" : "#67f6ff";
        roundRect(OX + car.x, OY + car.r * CELL + 12, car.w, 26, 6);
        ctx.fill();
      });
      ctx.fillStyle = "#5dff9a";
      roundRect(OX + frog.c * CELL + 12, OY + frog.r * CELL + 12, 28, 28, 6);
      ctx.fill();
      if (state === "ready") banner("Frogger", "WASD or arrows");
      if (state === "dead") banner("Squish", "Enter to retry");
    }
    return { name: "Frogger", update, draw };
  }
  return createFrog();
};
