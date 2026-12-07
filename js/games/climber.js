// climber cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["climber"] = function () {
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
  function createClimber() {
    let ledges = [];
    let y = 460;
    let x = W / 2;
    let vy = 0;
    let hopping = false;
    let score = 0;
    let state = "ready";
    let saved = { done: false };
    function seed() {
      ledges = [];
      let py = 500;
      for (let i = 0; i < 6; i++) {
        ledges.push({ x: 60 + Arcade.rng() * 280, y: py, w: 110 });
        py -= 110;
      }
      x = ledges[0].x + 40;
    }
    seed();
    function update(dt) {
      rejectSpace();
      if (state === "dead" && input.pressed.has("Enter")) {
        score = 0; y = 460; vy = 0; hopping = false; state = "ready"; saved = { done: false };
        hudScore.textContent = "0";
        seed();
        return;
      }
      const left = input.pressed.has("KeyA") || input.pressed.has("ArrowLeft");
      const right = input.pressed.has("KeyD") || input.pressed.has("ArrowRight");
      if (state === "ready" && (left || right)) state = "play";
      if (state !== "play") return;
      if (!hopping && (left || right)) {
        hopping = true;
        vy = -340;
        x += right ? 70 : left ? -70 : 0;
        sfx("hit");
      }
      ledges.forEach((l) => { l.y += 46 * dt; });
      if (ledges[ledges.length - 1].y > 80) {
        ledges.push({ x: 40 + Arcade.rng() * 300, y: ledges[ledges.length - 1].y - 110, w: 110 });
      }
      if (hopping) {
        vy += 820 * dt;
        y += vy * dt;
        if (vy > 0) {
          const hit = ledges.find((l) => y > l.y - 8 && y < l.y + 16 && x > l.x && x < l.x + l.w);
          if (hit) {
            hopping = false;
            y = hit.y - 8;
            score += 1;
            hudScore.textContent = String(score);
          }
        }
      } else {
        y += 46 * dt;
      }
      ledges = ledges.filter((l) => l.y < H + 30);
      if (y > H - 20) { state = "dead"; endRun("climber", score, saved); }
    }
    function draw() {
      ctx.fillStyle = "#101820";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#67f6ff";
      ledges.forEach((l) => {
        roundRect(l.x, l.y, l.w, 12, 4);
        ctx.fill();
      });
      ctx.fillStyle = "#ffc857";
      roundRect(x - 10, y - 28, 20, 28, 4);
      ctx.fill();
      if (state === "ready") banner("Climber", "A/D or ← → to hop");
      if (state === "dead") banner("Fell", "Enter to retry");
    }
    return { name: "Climber", update, draw };
  }
  return createClimber();
};
