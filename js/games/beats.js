// beats cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["beats"] = function () {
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
  function createBeats() {
    const lanes = [78, 168, 258, 348];
    const keys = [
      ["KeyA", "ArrowLeft"],
      ["KeyW", "ArrowUp"],
      ["KeyS", "ArrowDown"],
      ["KeyD", "ArrowRight"]
    ];
    let notes = [];
    let spawn = 0.4;
    let speed = 220;
    let score = 0;
    let lives = Arcade.mods.lives;
    let state = "ready";
    let saved = { done: false };
    const LINE = 520;
    function update(dt) {
      rejectSpace();
      if (state === "dead" && input.pressed.has("Enter")) {
        notes = []; score = 0; lives = Arcade.mods.lives; speed = 220; state = "ready"; saved = { done: false };
        hudScore.textContent = "0";
        return;
      }
      const hit = keys.findIndex((pair) => pair.some((code) => input.pressed.has(code)));
      if (state === "ready" && hit >= 0) state = "play";
      if (state !== "play") return;
      spawn -= dt;
      speed = Math.min(420, (220 + score * 4) * Arcade.mods.speed);
      if (spawn <= 0) {
        notes.push({ lane: Math.floor(Math.random() * 4), y: -20, judged: false });
        spawn = Math.max(0.38, (0.95 - score * 0.02) * Arcade.mods.spawn);
      }
      if (hit >= 0) {
        const note = notes.find((item) => !item.judged && item.lane === hit && Math.abs(item.y - LINE) < 46);
        if (note) {
          note.judged = true;
          score += 1;
          hudScore.textContent = String(score);
          sfx("score");
        } else {
          lives -= 1;
          sfx("hit");
        }
      }
      notes.forEach((note) => {
        note.y += speed * dt;
        if (!note.judged && note.y > LINE + 50) {
          note.judged = true;
          lives -= 1;
        }
      });
      notes = notes.filter((note) => note.y < H + 20 && !note.judged);
      if (lives <= 0) { state = "dead"; endRun("beats", score, saved); }
    }
    function draw() {
      ctx.fillStyle = "#140818";
      ctx.fillRect(0, 0, W, H);
      lanes.forEach((x) => {
        ctx.fillStyle = "#241428";
        roundRect(x, 24, 54, H - 48, 10);
        ctx.fill();
      });
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.fillRect(70, LINE, 340, 4);
      notes.forEach((note) => {
        ctx.fillStyle = "#ff4dcd";
        roundRect(lanes[note.lane] + 10, note.y, 34, 18, 4);
        ctx.fill();
      });
      if (state === "ready") banner("Beats", "A W S D");
      if (state === "dead") banner("Off beat", "Enter to retry");
    }
    return { name: "Beats", update, draw };
  }
  return createBeats();
};
