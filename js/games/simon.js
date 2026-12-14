// simon cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["simon"] = function () {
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
  function createSimon() {
    const pads = [
      { code: ["KeyW", "ArrowUp"], color: "#ff5d8f", x: 150, y: 150 },
      { code: ["KeyA", "ArrowLeft"], color: "#ffc857", x: 330, y: 150 },
      { code: ["KeyS", "ArrowDown"], color: "#67f6ff", x: 150, y: 330 },
      { code: ["KeyD", "ArrowRight"], color: "#5dff9a", x: 330, y: 330 }
    ];
    let seq = [];
    let step = 0;
    let phase = "show";
    let timer = 0.6;
    let lit = -1;
    let score = 0;
    let state = "play";
    let saved = { done: false };
    function add() {
      seq.push(Math.floor(Arcade.rng() * 4));
      step = 0;
      phase = "show";
      timer = 0.45;
    }
    add();
    function update(dt) {
      if (state === "dead" && (input.pressed.has("Enter") || input.pressed.has("Space"))) {
        seq = []; step = 0; score = 0; state = "play"; saved = { done: false };
        hudScore.textContent = "0";
        add();
        return;
      }
      if (state !== "play") return;
      if (phase === "show") {
        timer -= dt;
        lit = timer > 0.22 ? seq[step] : -1;
        if (timer <= 0) {
          step += 1;
          if (step >= seq.length) {
            phase = "input";
            step = 0;
            lit = -1;
          } else timer = 0.45;
        }
        return;
      }
      lit = -1;
      const tap = Arcade.pointer;
      pads.forEach((pad, i) => {
        const clicked = tap && tap.x >= pad.x - 70 && tap.x <= pad.x + 70 && tap.y >= pad.y - 70 && tap.y <= pad.y + 70;
        if (!clicked && !pad.code.some((code) => input.pressed.has(code))) return;
        lit = i;
        if (i === seq[step]) {
          beep(320 + i * 90, 0.08);
          step += 1;
          if (step >= seq.length) {
            score += 1;
            hudScore.textContent = String(score);
            add();
          }
        } else {
          state = "dead";
          endRun("simon", score, saved);
        }
      });
    }
    function draw() {
      ctx.fillStyle = "#1a0c14";
      ctx.fillRect(0, 0, W, H);
      pads.forEach((pad, i) => {
        ctx.globalAlpha = lit === i ? 1 : 0.45;
        ctx.fillStyle = pad.color;
        roundRect(pad.x - 70, pad.y - 70, 140, 140, 18);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#100818";
      ctx.beginPath();
      ctx.arc(W / 2, 250, 36, 0, Math.PI * 2);
      ctx.fill();
      if (state === "dead") banner("Off beat", "Enter to retry");
    }
    return { name: "Simon", update, draw };
  }
  return createSimon();
};
