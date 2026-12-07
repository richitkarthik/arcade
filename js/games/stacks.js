// stacks cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["stacks"] = function () {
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
  function createStacks() {
    let tower = [{ x: 90, w: 220, y: 560 }];
    let mover = { x: 40, w: 220, dir: 1, y: 520 };
    let speed = 180;
    let score = 0;
    let state = "ready";
    let saved = { done: false };
    function drop() {
      const top = tower[tower.length - 1];
      const left = Math.max(mover.x, top.x);
      const right = Math.min(mover.x + mover.w, top.x + top.w);
      const w = right - left;
      if (w < 8) {
        state = "dead";
        endRun("stacks", score, saved);
        return;
      }
      tower.push({ x: left, w: w, y: mover.y });
      score += 1;
      hudScore.textContent = String(score);
      sfx("score");
      speed = Math.min(420, (speed + 14) * Arcade.mods.speed);
      mover = { x: 20, w: w, dir: score % 2 ? 1 : -1, y: mover.y - 28 };
      if (mover.y < 80) tower.forEach((b) => { b.y += 28; });
      if (mover.y < 80) mover.y += 28;
    }
    function update(dt) {
      rejectMove();
      if (state === "dead" && input.pressed.has("Space")) {
        tower = [{ x: 90, w: 220, y: 560 }];
        mover = { x: 40, w: 220, dir: 1, y: 520 };
        speed = 180; score = 0; state = "ready"; saved = { done: false };
        hudScore.textContent = "0";
        return;
      }
      if (state === "ready") state = "play";
      if (state !== "play") return;
      mover.x += mover.dir * speed * dt;
      if (mover.x < 16 || mover.x + mover.w > W - 16) mover.dir *= -1;
      if (input.pressed.has("Space")) drop();
    }
    function draw() {
      ctx.fillStyle = "#101828";
      ctx.fillRect(0, 0, W, H);
      const colors = ["#67f6ff", "#ffc857", "#ff5d8f", "#5dff9a", "#b388ff"];
      tower.forEach((b, i) => {
        ctx.fillStyle = colors[i % colors.length];
        ctx.fillRect(b.x, b.y, b.w, 24);
      });
      if (state === "play") {
        ctx.fillStyle = "#fff";
        ctx.fillRect(mover.x, mover.y, mover.w, 24);
      }
      if (state === "dead") banner("Missed", "Space to stack again");
    }
    return { name: "Stacks", update, draw };
  }
  return createStacks();
};
