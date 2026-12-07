// wall cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["wall"] = function () {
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
  function createWall() {
    let side = -1;
    let y = 420;
    let vy = 0;
    let jumping = false;
    let gaps = [{ y: 180, side: 1 }];
    let score = 0;
    let state = "ready";
    let saved = { done: false };
    function update(dt) {
      rejectSpace();
      if (state === "dead" && input.pressed.has("Enter")) {
        side = -1; y = 420; vy = 0; jumping = false; gaps = [{ y: 180, side: 1 }];
        score = 0; state = "ready"; saved = { done: false };
        hudScore.textContent = "0";
        return;
      }
      const left = input.pressed.has("KeyA") || input.pressed.has("ArrowLeft");
      const right = input.pressed.has("KeyD") || input.pressed.has("ArrowRight");
      if (state === "ready" && (left || right)) state = "play";
      if (state !== "play") return;
      if (!jumping && (left || right)) {
        jumping = true;
        vy = -360;
        side = left ? -1 : 1;
        sfx("hit");
      }
      if (jumping) {
        vy += 760 * Arcade.mods.speed * dt;
        y += vy * dt;
        if (vy > 0 && y >= 420) {
          jumping = false;
          y = 420;
          vy = 0;
        }
      }
      gaps.forEach((g) => { g.y += 90 * dt; });
      if (gaps[gaps.length - 1].y > 160) gaps.push({ y: -40, side: Arcade.rng() < 0.5 ? -1 : 1 });
      gaps.forEach((g) => {
        if (!g.scored && g.y > y) {
          g.scored = true;
          if (g.side === side) {
            score += 1;
            hudScore.textContent = String(score);
          } else {
            state = "dead";
            endRun("wall", score, saved);
          }
        }
      });
      gaps = gaps.filter((g) => g.y < H + 40);
      if (y < 20) { state = "dead"; endRun("wall", score, saved); }
    }
    function draw() {
      ctx.fillStyle = "#16101e";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#3a2458";
      ctx.fillRect(0, 0, 70, H);
      ctx.fillRect(W - 70, 0, 70, H);
      gaps.forEach((g) => {
        ctx.fillStyle = "#16101e";
        ctx.fillRect(g.side < 0 ? 0 : W - 70, g.y, 70, 54);
        ctx.strokeStyle = "#ff4dcd";
        ctx.strokeRect(g.side < 0 ? 8 : W - 62, g.y + 8, 54, 38);
      });
      const px = side < 0 ? 78 : W - 96;
      ctx.fillStyle = "#ffc857";
      roundRect(px, y, 22, 22, 5);
      ctx.fill();
      if (state === "ready") banner("Wall Jump", "A/D or ← →");
      if (state === "dead") banner("Spiked", "Enter to retry");
    }
    return { name: "Wall Jump", update, draw };
  }
  return createWall();
};
