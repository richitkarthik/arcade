// memory cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["memory"] = function () {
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
  function createMemory() {
    const cols = 4;
    const rows = 4;
    const icons = ["★", "◆", "●", "▲", "♥", "✦", "▣", "☾"];
    let cards = [];
    let cursor = 0;
    let open = [];
    let lock = 0;
    let score = 0;
    let state = "play";
    let saved = { done: false };
    function shuffle() {
      const deck = icons.concat(icons);
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = deck[i];
        deck[i] = deck[j];
        deck[j] = tmp;
      }
      cards = deck.map((icon) => ({ icon, up: false, matched: false }));
    }
    shuffle();
    function flip(i) {
      const card = cards[i];
      if (card.matched || card.up || lock > 0) return;
      card.up = true;
      open.push(i);
      sfx("hit");
      if (open.length === 2) {
        const [a, b] = open;
        if (cards[a].icon === cards[b].icon) {
          cards[a].matched = true;
          cards[b].matched = true;
          score += 1;
          hudScore.textContent = String(score);
          open = [];
          sfx("score");
          if (cards.every((c) => c.matched)) {
            state = "win";
            endRun("memory", score, saved);
          }
        } else {
          lock = 0.7;
        }
      }
    }
    function update(dt) {
      if (state === "win" && (input.pressed.has("Enter") || input.pressed.has("Space"))) {
        score = 0; cursor = 0; open = []; lock = 0; state = "play"; saved = { done: false };
        hudScore.textContent = "0";
        shuffle();
        return;
      }
      if (lock > 0) {
        lock -= dt;
        if (lock <= 0) {
          open.forEach((i) => { cards[i].up = false; });
          open = [];
        }
      }
      const map = { KeyW: -cols, ArrowUp: -cols, KeyS: cols, ArrowDown: cols, KeyA: -1, ArrowLeft: -1, KeyD: 1, ArrowRight: 1 };
      Object.keys(map).forEach((code) => {
        if (!input.pressed.has(code)) return;
        const next = cursor + map[code];
        const sameRow = Math.floor(cursor / cols) === Math.floor(next / cols);
        if (map[code] === 1 || map[code] === -1) {
          if (sameRow && next >= 0) cursor = next;
        } else if (next >= 0 && next < cards.length) cursor = next;
      });
      const tap = Arcade.pointer;
      if (tap) {
        const size = 86;
        const gap = 12;
        const ox = (W - cols * size - (cols - 1) * gap) / 2;
        const oy = 70;
        const col = Math.floor((tap.x - ox) / (size + gap));
        const row = Math.floor((tap.y - oy) / (size + gap));
        if (col >= 0 && col < cols && row >= 0 && row < rows) {
          const i = row * cols + col;
          const localX = tap.x - (ox + col * (size + gap));
          const localY = tap.y - (oy + row * (size + gap));
          if (localX <= size && localY <= size) {
            cursor = i;
            flip(i);
          }
        }
      }
      if (!tap && (input.pressed.has("Enter") || input.pressed.has("Space"))) flip(cursor);
    }
    function draw() {
      ctx.fillStyle = "#1a1028";
      ctx.fillRect(0, 0, W, H);
      const size = 86;
      const gap = 12;
      const ox = (W - cols * size - (cols - 1) * gap) / 2;
      const oy = 70;
      cards.forEach((card, i) => {
        const x = ox + (i % cols) * (size + gap);
        const y = oy + Math.floor(i / cols) * (size + gap);
        ctx.fillStyle = card.matched ? "#245c38" : card.up ? "#3a2458" : "#2a1b3d";
        roundRect(x, y, size, size, 10);
        ctx.fill();
        if (i === cursor) {
          ctx.strokeStyle = "#ffc857";
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.lineWidth = 1;
        }
        if (card.up || card.matched) {
          ctx.fillStyle = "#fff8ea";
          ctx.font = "32px 'Avenir Next', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(card.icon, x + size / 2, y + 54);
        }
      });
      if (state === "win") banner("Cleared", "Enter to shuffle");
    }
    return { name: "Memory", update, draw };
  }
  return createMemory();
};
