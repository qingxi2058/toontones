// Keep scores readable across older builds and when storage is unavailable.
window.toonScores = (() => {
  const key = 'toontones';
  const legacyKey = 'tontones';
  let current = {};
  let writeFailed = false;

  const valid = value => Number.isFinite(value) && value >= 0 && value <= 10;

  function load() {
    if (writeFailed) return current;
    try {
      for (const candidate of [key, legacyKey]) {
        const value = localStorage.getItem(candidate);
        if (!value) continue;
        try {
          const scores = JSON.parse(value);
          if (scores && (valid(scores.alltime) || valid(scores.today))) {
            current = {
              alltime: valid(scores.alltime) ? scores.alltime : null,
              today: valid(scores.today) ? scores.today : null,
              todayDate: typeof scores.todayDate === 'string' ? scores.todayDate : null
            };
            return current;
          }
        } catch {
          // The legacy key may still hold a valid score.
        }
      }
      current = {};
    } catch {
      // Keep the in-page value if storage is blocked.
    }
    return current;
  }

  function save(score) {
    const scores = load();
    const date = new Date().toDateString();
    current = {
      alltime: Math.max(scores.alltime ?? 0, score),
      today: scores.todayDate === date ? Math.max(scores.today ?? 0, score) : score,
      todayDate: date
    };
    try {
      localStorage.setItem(key, JSON.stringify(current));
      writeFailed = false;
    } catch {
      writeFailed = true;
    }
    return !writeFailed;
  }

  return { load, save };
})();
