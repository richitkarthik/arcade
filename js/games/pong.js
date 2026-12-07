// pong cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["pong"] = function () {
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
  function createPong() {
    const TARGET = { easy: 5, medium: 7, hard: 9 }[Arcade.difficulty] || 7;
    const player = { y: 260, h: 84 };
    const cpu = { y: 260, h: 84 };
    const ball = { x: W / 2, y: H / 2, vx: 0, vy: 0, r: 8 };
    let you = 0;
    let them = 0;
    let state = "ready";
    let saved = { done: false };
    let score = 0;
  
    function serve(dir) {
      ball.x = W / 2;
      ball.y = H / 2;
      ball.vx = 280 * dir;
      ball.vy = (Math.random() * 2 - 1) * 160;
      state = "play";
    }
    function update(dt) {
      if (input.pressed.has("Space")) noteWrong("Pong slides on W/S or the up and down arrows.");
      if ((state === "dead" || state === "win") && input.pressed.has("Enter")) {
        you = 0; them = 0; score = 0; saved = { done: false }; state = "ready";
        hudScore.textContent = "0";
        return;
      }
      const slide = axisY();
      if (state === "ready" && slide) serve(1);
      if (state !== "play") return;
      player.y = Math.max(20, Math.min(H - player.h - 20, player.y + slide * 420 * dt));
      const aim = ball.y - (cpu.y + cpu.h / 2);
      cpu.y = Math.max(20, Math.min(H - cpu.h - 20, cpu.y + Math.sign(aim) * 250 * Arcade.mods.cpu * dt));
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      if (ball.y < 20 || ball.y > H - 20) ball.vy *= -1;
      if (ball.vx < 0 && ball.x < 36 && ball.y > player.y && ball.y < player.y + player.h) {
        ball.vx = Math.abs(ball.vx) * 1.05;
        ball.vy += (ball.y - (player.y + player.h / 2)) * 3;
        sfx("hit");
      }
      if (ball.vx > 0 && ball.x > W - 36 && ball.y > cpu.y && ball.y < cpu.y + cpu.h) {
        ball.vx = -Math.abs(ball.vx) * 1.04;
        sfx("hit");
      }
      if (ball.x < 0) { them += 1; state = "ready"; }
      if (ball.x > W) {
        you += 1;
        score = you;
        hudScore.textContent = String(score);
        sfx("score");
        state = "ready";
      }
      if (you >= TARGET) { state = "win"; endRun("pong", score, saved); }
      if (them >= TARGET) { state = "dead"; endRun("pong", score, saved); }
    }
    function draw() {
      ctx.fillStyle = "#102018";
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "#2a6a48";
      ctx.setLineDash([8, 10]);
      ctx.beginPath();
      ctx.moveTo(W / 2, 20);
      ctx.lineTo(W / 2, H - 20);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#f6f0e6";
      roundRect(18, player.y, 12, player.h, 6);
      ctx.fill();
      ctx.fillStyle = "#67f6ff";
      roundRect(W - 30, cpu.y, 12, cpu.h, 6);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
      ctx.fillStyle = "#ffc857";
      ctx.fill();
      ctx.font = "700 28px 'Avenir Next', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#f6f0e6";
      ctx.fillText(you + "  " + them, W / 2, 48);
      if (state === "ready") banner("Pong", "W/S or ↑↓ to serve");
      if (state === "win") banner("Match", "Enter to play again");
      if (state === "dead") banner("They took it", "Enter to retry");
    }
    return { name: "Pong", update, draw };
  }
  return createPong();
};
