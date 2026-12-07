// Seeded RNG for the daily challenge. Same date string always produces the
// same sequence, so every player gets the identical run on a given day.
(function () {
  // FNV-1a string hash -> 32-bit seed.
  function hashString(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
  }

  // mulberry32: small, fast, well-distributed PRNG.
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // rngFor("2026-12-06") gives today's deterministic stream.
  function rngFor(dateKey) {
    return mulberry32(hashString(String(dateKey)));
  }

  // Local YYYY-MM-DD, so the challenge rolls over at the player's midnight.
  function todayKey(now) {
    const d = now || new Date();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }

  Arcade.rngFor = rngFor;
  Arcade.todayKey = todayKey;
})();