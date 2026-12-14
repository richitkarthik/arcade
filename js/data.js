// Corner Arcade shared data: how-to guides, lobby previews, and the cabinet catalog.
(function () {
  Arcade.guides = {
    flappy: {
      title: "Flappy Bird",
      keys: ["Space"],
      steps: [
        "Press Space to flap. That is the only key this cabinet listens to.",
        "Thread the bird through each gap. Each pipe you pass is a point.",
        "Hitting a pipe, the ceiling, or the ground ends the run. Space starts another.",
        "WASD and the arrow keys do nothing here."
      ]
    },
    snake: {
      title: "Snake",
      keys: ["W", "A", "S", "D", "↑", "←", "↓", "→"],
      steps: [
        "Turn with WASD or the arrow keys. The first turn starts the snake.",
        "Eat the pink square to grow. The snake speeds up as the score climbs.",
        "A wall or your own tail ends the run. Enter starts another.",
        "Space does nothing here. Esc returns to the lobby."
      ]
    },
    bricks: {
      title: "Brick Break",
      keys: ["A", "D", "←", "→"],
      steps: [
        "Slide the paddle with A, D, or the left and right arrow keys.",
        "The first sideways press serves the ball. Keep it off the floor.",
        "Each brick is 10 points. Clearing the wall adds a bonus for lives left.",
        "You have three balls. Enter retries after a win or a loss. Space, W, and S do nothing."
      ]
    },
    pong: {
      title: "Pong",
      keys: ["W", "S", "↑", "↓"],
      steps: [
        "Move your paddle with W and S, or the up and down arrows.",
        "The first move serves. Return the ball past the computer.",
        "First side to trail by the ball leaving the screen loses a point. Play to 7.",
        "Space does nothing here. Enter retries."
      ]
    },
    dodge: {
      title: "Lane Dodge",
      keys: ["A", "D", "←", "→"],
      steps: [
        "You have three lanes. A or left steps left. D or right steps right.",
        "Falling blocks speed up. A clean dodge is a point.",
        "A hit ends the run. Enter retries.",
        "Space and the up and down keys do nothing."
      ]
    },
    catcher: {
      title: "Catch",
      keys: ["A", "D", "←", "→"],
      steps: [
        "Slide the basket with A, D, or the left and right arrows.",
        "Gold drops are worth a point. A purple drop costs a life.",
        "Three misses or three purple drops end the run.",
        "Space does nothing here."
      ]
    },
    stacks: {
      title: "Stacks",
      keys: ["Space"],
      steps: [
        "A block slides back and forth. Space drops it onto the tower.",
        "Only the overlapping part stays. A full miss ends the run.",
        "Each placed layer is a point. Space also retries.",
        "WASD and the arrow keys do nothing here."
      ]
    },
    memory: {
      title: "Memory",
      keys: ["W", "A", "S", "D", "Enter", "↑", "←", "↓", "→"],
      steps: [
        "Move the cursor with WASD or the arrow keys.",
        "Enter or Space flips the highlighted card. A click flips that card.",
        "A mismatch flips both cards back. Clear the board to win.",
        "Clear the board to win."
      ]
    },
    mole: {
      title: "Whack",
      keys: ["1", "2", "3", "4", "5", "6", "7", "8", "9"],
      steps: [
        "Moles pop up in a 3 by 3 grid. The number keys match the holes, left to right, top to bottom.",
        "Whack a mole for a point. Whack an empty hole and you lose a life.",
        "Three misses end the run. Moles get faster.",
        "A click on a hole whacks it too. WASD and the arrows do nothing here."
      ]
    },
    simon: {
      title: "Simon",
      keys: ["W", "A", "S", "D", "↑", "←", "↓", "→"],
      steps: [
        "Watch the flash, then repeat it. W or up is the top pad.",
        "A or left, S or down, and D or right are the other three pads.",
        "Each round adds one step. A wrong pad ends the run.",
        "A click on a pad counts as that pad."
      ]
    },
    reaction: {
      title: "Reaction",
      keys: ["Space"],
      steps: [
        "Wait for the screen to turn green, then press Space.",
        "Your score is how many clean hits you land in the round.",
        "Pressing early is a foul and costs the hit.",
        "WASD and the arrow keys do nothing here."
      ]
    },
    wall: {
      title: "Wall Jump",
      keys: ["A", "D", "←", "→"],
      steps: [
        "The runner sticks to a wall. A, D, or the side arrows jump to the other wall.",
        "Time the jump through each gap. A spike ends the run.",
        "Each gap you clear is a point.",
        "Space does nothing here. Enter retries."
      ]
    },
    orbit: {
      title: "Orbit",
      keys: ["Space"],
      steps: [
        "A ship circles a core. Space flips its direction.",
        "Slip through the opening in each ring. A hull hit ends the run.",
        "Each ring you pass is a point.",
        "WASD and the arrow keys do nothing here."
      ]
    },
    invader: {
      title: "Invaders",
      keys: ["A", "D", "Space", "←", "→"],
      steps: [
        "A, D, or the side arrows move the ship. Space fires.",
        "Clear the formation before it reaches you.",
        "Each invader is 10 points. Three hits and the run ends.",
        "W and S do nothing here. Enter retries."
      ]
    },
    racer: {
      title: "Racer",
      keys: ["A", "D", "←", "→"],
      steps: [
        "Steer with A, D, or the left and right arrows.",
        "Stay on the road. Grass slows you and costs a life if you linger.",
        "Distance is the score. Three offs end the run.",
        "Space does nothing here."
      ]
    },
    pong2: {
      title: "Keep Up",
      keys: ["A", "D", "←", "→"],
      steps: [
        "This is solo pong. Slide with A, D, or the side arrows.",
        "The first move serves. Every return is a point.",
        "A drop ends the run. The ball speeds up.",
        "Space does nothing here. Enter retries."
      ]
    },
    sorter: {
      title: "Sorter",
      keys: ["A", "D", "←", "→"],
      steps: [
        "A shape falls in the middle. Send squares left and circles right.",
        "A or left takes the left bin. D or right takes the right bin.",
        "A correct sort is a point. Three mistakes end the run.",
        "Space does nothing here."
      ]
    },
    climber: {
      title: "Climber",
      keys: ["A", "D", "←", "→"],
      steps: [
        "Ledges scroll down. A, D, or the side arrows hop to the next ledge.",
        "Land on a ledge to score. Miss and you fall.",
        "The hop has to match the ledge that is coming.",
        "Space does nothing here. Enter retries."
      ]
    },
    frog: {
      title: "Frogger",
      keys: ["W", "A", "S", "D", "↑", "←", "↓", "→"],
      steps: [
        "Hop with WASD or the arrow keys. Each hop is one lane.",
        "Cars own the middle lanes. A touch sends you back under.",
        "The far curb is a point, then the traffic speeds up.",
        "Space does nothing here. Enter retries."
      ]
    },
    mines: {
      title: "Mines",
      keys: ["W", "A", "S", "D", "Enter", "↑", "←", "↓", "→"],
      steps: [
        "Move the cursor with WASD or the arrow keys.",
        "Enter reveals the cell. A blank cell opens its neighbors.",
        "A mine ends the run. Clear every safe cell to win.",
        "Enter or Space reveals the cursor. A click reveals that cell. The first reveal is never a mine."
      ]
    },
    beats: {
      title: "Beats",
      keys: ["A", "W", "S", "D", "←", "↑", "↓", "→"],
      steps: [
        "Four lanes, left to right: A, W, S, D. Arrows match them: left, up, down, right.",
        "Press the lane key as the note crosses the line.",
        "A hit is a point. Three misses end the run.",
        "Space does nothing here."
      ]
    },
    slide: {
      title: "Slide",
      keys: ["W", "A", "S", "D", "↑", "←", "↓", "→"],
      steps: [
        "Slide every tile with WASD or the arrow keys.",
        "Two tiles of the same value merge and add that value to the score.",
        "A new tile appears after each move. No legal move ends the run.",
        "A click on a tile slides that row or column toward the gap."
      ]
    },
    ski: {
      title: "Ski",
      keys: ["A", "D", "←", "→"],
      steps: [
        "Steer with A, D, or the left and right arrows.",
        "Pass between each pair of flags. A miss costs a life.",
        "Gates come faster as the score climbs. Three misses end the run.",
        "Space does nothing here."
      ]
    },
    drop: {
      title: "Drop",
      keys: ["A", "D", "W", "S", "←", "→", "↑", "↓"],
      steps: [
        "A and D, or the side arrows, slide the piece.",
        "W or up rotates it. S or down drops it faster.",
        "Fill a row to clear it. Each cleared row is 10 points.",
        "Stack to the top and the run ends. Space does nothing here."
      ]
    },
    golf: {
      title: "Golf",
      keys: ["A", "D", "Space", "←", "→"],
      steps: [
        "Aim with A, D, or the side arrows. The bar is your power.",
        "Space putts. The ball slows on the green.",
        "Sink the cup to move to the next hole. Each hole is a point.",
        "Four putts without a sink, or a ball off the green, costs a life."
      ]
    },
    darts: {
      title: "Darts",
      keys: ["Space"],
      steps: [
        "The aim line sweeps on its own. Space throws.",
        "Hit the board for a point. The board shrinks as the score climbs.",
        "A miss costs a life. Three misses end the run.",
        "WASD and the arrow keys do nothing here. Enter retries."
      ]
    },
    balance: {
      title: "Balance",
      keys: ["A", "D", "←", "→"],
      steps: [
        "A ball sits on a beam. A, D, or the side arrows tip the beam.",
        "Keep the ball aboard. Time on the beam is the score.",
        "A gust shoves the beam. Let the ball fall and the run ends.",
        "Space does nothing here. Enter retries."
      ]
    },
    dash: {
      title: "Dash",
      keys: ["Space"],
      steps: [
        "You run one of two lanes. Space swaps lanes.",
        "Gates fall in a lane. Be in that lane as the gate passes to score.",
        "A gate in the other lane ends the run. Gates come faster.",
        "WASD and the arrow keys do nothing here. Space also retries."
      ]
    }
  }
  Arcade.previews = {
    flappy: `<div class="preview preview-flappy" aria-hidden="true"><div class="bird"></div><div class="mini-pipe top"></div><div class="mini-pipe bot"></div><div class="mini-ground"></div></div>`,
    snake: `<div class="preview preview-snake" aria-hidden="true"><div class="seg"></div><div class="dot"></div></div>`,
    bricks: `<div class="preview preview-bricks" aria-hidden="true"><div class="brick-row"><i style="background:#ff5d8f"></i><i style="background:#ffc857"></i><i style="background:#67f6ff"></i><i style="background:#5dff9a"></i></div><div class="brick-row"><i style="background:#b388ff"></i><i style="background:#ff5d8f"></i><i style="background:#ffc857"></i><i style="background:#67f6ff"></i></div><div class="ball"></div></div>`,
    pong: `<div class="preview" style="background:#102018" aria-hidden="true"><div class="pad left"></div><div class="pad right"></div><div class="pip"></div></div>`,
    dodge: `<div class="preview" style="background:#12081c" aria-hidden="true"><div class="lane a"></div><div class="lane b"></div><div class="lane c"></div><div class="block"></div><div class="runner"></div></div>`,
    catcher: `<div class="preview" style="background:#1a1208" aria-hidden="true"><div class="pip drop gold"></div><div class="pip drop bad"></div><div class="basket"></div></div>`,
    stacks: `<div class="preview" style="background:#101828" aria-hidden="true"><div class="slab a"></div><div class="slab b"></div><div class="slab c"></div></div>`,
    memory: `<div class="preview" style="background:#1a1028" aria-hidden="true"><div class="cards-mini"><i></i><i class="on"></i><i></i><i></i><i class="on"></i><i></i><i></i><i></i></div></div>`,
    mole: `<div class="preview" style="background:#142010" aria-hidden="true"><div class="holes"><i></i><i class="up"></i><i></i><i></i><i></i><i class="up"></i></div></div>`,
    simon: `<div class="preview" style="background:#1a0c14" aria-hidden="true"><div class="quad nw"></div><div class="quad ne"></div><div class="quad sw"></div><div class="quad se"></div></div>`,
    reaction: `<div class="preview" style="background:#142018" aria-hidden="true"><div class="flash"></div></div>`,
    wall: `<div class="preview" style="background:#16101e" aria-hidden="true"><div class="wall l"></div><div class="wall r"></div><div class="gap"></div><div class="jumper"></div></div>`,
    orbit: `<div class="preview" style="background:#0c1424" aria-hidden="true"><div class="ring"></div><div class="core"></div><div class="ship-dot"></div></div>`,
    invader: `<div class="preview" style="background:#071410" aria-hidden="true"><div class="alien-row"><i></i><i></i><i></i><i></i><i></i></div><div class="alien-row low"><b></b><b></b><b></b><b></b><b></b></div><div class="ship"></div></div>`,
    racer: `<div class="preview" style="background:#14301a" aria-hidden="true"><div class="road"></div><div class="car"></div></div>`,
    pong2: `<div class="preview" style="background:#10141e" aria-hidden="true"><div class="pip" style="top:42px"></div><div class="basket" style="left:50%;margin-left:-23px;background:#f6f0e6"></div></div>`,
    sorter: `<div class="preview" style="background:#1c1018" aria-hidden="true"><div class="bin l"></div><div class="bin r"></div><div class="shape sq"></div><div class="shape ci"></div></div>`,
    climber: `<div class="preview" style="background:#101820" aria-hidden="true"><div class="ledge a"></div><div class="ledge b"></div><div class="ledge c"></div><div class="climber"></div></div>`,
    frog: `<div class="preview" style="background:#102018" aria-hidden="true"><div class="traffic a"></div><div class="traffic b"></div><div class="traffic c"></div><div class="frog"></div></div>`,
    mines: `<div class="preview" style="background:#10180e" aria-hidden="true"><div class="mine-grid"><i class="open"></i><i></i><i class="open"></i><i></i><i></i><i class="hot"></i><i class="open"></i><i></i></div></div>`,
    beats: `<div class="preview" style="background:#140818" aria-hidden="true"><div class="beat-col a"></div><div class="beat-col b"></div><div class="beat-col c"></div><div class="beat-col d"></div><div class="beat-note"></div></div>`,
    slide: `<div class="preview" style="background:#1a1428" aria-hidden="true"><div class="merge a"></div><div class="merge b"></div><div class="merge c"></div></div>`,
    ski: `<div class="preview" style="background:#d7eef8" aria-hidden="true"><div class="flagpole l"></div><div class="flagpole r"></div><div class="skier"></div></div>`,
    drop: `<div class="preview" style="background:#10141c" aria-hidden="true"><div class="tet a"></div><div class="tet b"></div><div class="tet c"></div><div class="tet d"></div></div>`,
    golf: `<div class="preview" style="background:#0e2416" aria-hidden="true"><div class="green"></div><div class="cup"></div><div class="golf-ball"></div></div>`,
    darts: `<div class="preview" style="background:#1a1018" aria-hidden="true"><div class="board"></div><div class="aim-line"></div><div class="dart"></div></div>`,
    balance: `<div class="preview" style="background:#10141c" aria-hidden="true"><div class="beam"></div><div class="beam-ball"></div><div class="fulcrum"></div></div>`,
    dash: `<div class="preview" style="background:#12081c" aria-hidden="true"><div class="dash-lane a"></div><div class="dash-lane b"></div><div class="dash-gate"></div><div class="dash-runner"></div></div>`
  }
  Arcade.catalog = [
    { id: "flappy", name: "Flappy Bird", blurb: "One button. Flap the gap." },
    { id: "snake", name: "Snake", blurb: "Eat, grow, miss the walls." },
    { id: "bricks", name: "Brick Break", blurb: "Clear the wall." },
    { id: "pong", name: "Pong", blurb: "Return the serve." },
    { id: "dodge", name: "Lane Dodge", blurb: "Three lanes, no brakes." },
    { id: "catcher", name: "Catch", blurb: "Gold in, purple out." },
    { id: "stacks", name: "Stacks", blurb: "Drop the block on the tower." },
    { id: "memory", name: "Memory", blurb: "Flip and match the pairs." },
    { id: "mole", name: "Whack", blurb: "Numbers on the pad." },
    { id: "simon", name: "Simon", blurb: "Repeat the flash." },
    { id: "reaction", name: "Reaction", blurb: "Green means Space." },
    { id: "wall", name: "Wall Jump", blurb: "Hop wall to wall." },
    { id: "orbit", name: "Orbit", blurb: "Flip through the gap." },
    { id: "invader", name: "Invaders", blurb: "Move and fire." },
    { id: "racer", name: "Racer", blurb: "Stay on the road." },
    { id: "pong2", name: "Keep Up", blurb: "Solo returns." },
    { id: "sorter", name: "Sorter", blurb: "Squares left, circles right." },
    { id: "climber", name: "Climber", blurb: "Hop the next ledge." },
    { id: "frog", name: "Frogger", blurb: "Hop the traffic." },
    { id: "mines", name: "Mines", blurb: "Reveal, don't boom." },
    { id: "beats", name: "Beats", blurb: "Hit the lane on time." },
    { id: "slide", name: "Slide", blurb: "Merge the matching tiles." },
    { id: "ski", name: "Ski", blurb: "Thread the flags." },
    { id: "drop", name: "Drop", blurb: "Stack and clear the rows." },
    { id: "golf", name: "Golf", blurb: "Aim, then putt." },
    { id: "darts", name: "Darts", blurb: "Throw on the sweep." },
    { id: "balance", name: "Balance", blurb: "Keep the ball aboard." },
    { id: "dash", name: "Dash", blurb: "Swap lanes through the gates." }
  ];

(function () {
  // Attach catalog hues so cards and screens share one accent per cabinet.
  const HUES = {
    flappy: "#7ec8ff", snake: "#5dff9a", bricks: "#b388ff", pong: "#5dff9a",
    dodge: "#ff4dcd", catcher: "#ffc857", stacks: "#67f6ff", memory: "#ff5d8f",
    mole: "#c9842a", simon: "#ffc857", reaction: "#5dff9a", wall: "#b388ff",
    orbit: "#67f6ff", invader: "#5dff9a", racer: "#ffc857", pong2: "#67f6ff",
    sorter: "#ff5d8f", climber: "#67f6ff", frog: "#5dff9a", mines: "#ff4d6a",
    beats: "#ff4dcd", slide: "#ffc857", ski: "#67f6ff", drop: "#b388ff",
    golf: "#5dff9a", darts: "#ff5d8f", balance: "#ffc857", dash: "#67f6ff"
  };
  Arcade.catalog.forEach((game) => {
    game.hue = HUES[game.id] || "#67f6ff";
  });
})();

})();
