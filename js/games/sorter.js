// sorter cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["sorter"] = function () {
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
  function createSorter() {
    let item = null;
    let score = 0;
    let lives = Arcade.mods.lives;
    let state = "ready";
    let saved = { done: false };
    function spawn() {
      item = { shape: Arcade.rng() < 0.5 ? "square" : "circle", y: 80, choice: 0 };
    }
    function update(dt) {
      rejectSpace();
      if (state === "dead" && input.pressed.has("Enter")) {
        score = 0; lives = Arcade.mods.lives; item = null; state = "ready"; saved = { done: false };
        hudScore.textContent = "0";
        return;
      }
      const left = input.pressed.has("KeyA") || input.pressed.has("ArrowLeft");
      const right = input.pressed.has("KeyD") || input.pressed.has("ArrowRight");
      if (state === "ready" && (left || right)) { state = "play"; spawn(); }
      if (state !== "play" || !item) return;
      if (left) item.choice = -1;
      if (right) item.choice = 1;
      item.y += 150 * dt;
      if (item.y > 520) {
        const want = item.shape === "square" ? -1 : 1;
        if (item.choice === want) {
          score += 1;
          hudScore.textContent = String(score);
          sfx("score");
        } else {
          lives -= 1;
          sfx("hit");
        }
        if (lives <= 0) { state = "dead"; endRun("sorter", score, saved); item = null; }
        else spawn();
      }
    }
    function draw() {
      ctx.fillStyle = "#1c1018";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#2a1b3d";
      roundRect(30, 500, 160, 70, 12);
      ctx.fill();
      roundRect(W - 190, 500, 160, 70, 12);
      ctx.fill();
      ctx.fillStyle = "#f6f0e6";
      ctx.font = "16px 'Avenir Next', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("squares", 110, 542);
      ctx.fillText("circles", W - 110, 542);
      if (item) {
        const x = W / 2 + item.choice * 120;
        ctx.fillStyle = item.shape === "square" ? "#ffc857" : "#67f6ff";
        if (item.shape === "square") ctx.fillRect(x - 18, item.y - 18, 36, 36);
        else { ctx.beginPath(); ctx.arc(x, item.y, 18, 0, Math.PI * 2); ctx.fill(); }
      }
      if (state === "ready") banner("Sorter", "A left · D right");
      if (state === "dead") banner("Mixed up", "Enter to retry");
    }
    return { name: "Sorter", update, draw };
  }
  return createSorter();
};
