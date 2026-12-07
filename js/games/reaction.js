// reaction cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["reaction"] = function () {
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
  function createReaction() {
    let wait = 1 + Arcade.rng() * 1.6;
    let live = 0;
    let score = 0;
    let rounds = 0;
    let state = "wait";
    let saved = { done: false };
    const GOAL = { easy: 5, medium: 8, hard: 12 }[Arcade.difficulty] || 8;
    function next() {
      rounds += 1;
      if (rounds > GOAL) {
        state = "win";
        endRun("reaction", score, saved);
        return;
      }
      wait = 0.8 + Arcade.rng() * 1.8;
      live = 0;
      state = "wait";
    }
    function update(dt) {
      rejectMove();
      if ((state === "win" || state === "dead") && input.pressed.has("Space")) {
        score = 0; rounds = 0; saved = { done: false };
        hudScore.textContent = "0";
        next();
        return;
      }
      if (state === "wait") {
        wait -= dt;
        if (input.pressed.has("Space")) {
          state = "foul";
          wait = 0.7;
          sfx("hit");
        } else if (wait <= 0) {
          state = "go";
          live = 0;
        }
      } else if (state === "foul") {
        wait -= dt;
        if (wait <= 0) next();
      } else if (state === "go") {
        live += dt;
        if (input.pressed.has("Space")) {
          score += 1;
          hudScore.textContent = String(score);
          sfx("score");
          next();
        } else if (live > 1.4) next();
      }
    }
    function draw() {
      ctx.fillStyle = state === "go" ? "#1f8a4c" : state === "foul" ? "#8a2348" : "#142018";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#fff8ea";
      ctx.font = "700 36px 'Avenir Next', sans-serif";
      ctx.textAlign = "center";
      const label = state === "go" ? "SPACE" : state === "foul" ? "Too soon" : state === "win" ? "Sharp" : "Wait";
      ctx.fillText(label, W / 2, H / 2);
      ctx.font = "18px 'Avenir Next', sans-serif";
      ctx.fillText(score + " / " + GOAL, W / 2, H / 2 + 40);
    }
    return { name: "Reaction", update, draw };
  }
  return createReaction();
};
