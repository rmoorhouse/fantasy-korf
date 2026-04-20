// Load and parse player data from CSV
const Data = (() => {
  let players = [];
  let loaded = false;
  const listeners = [];

  function parseCSV(text) {
    const lines = text.trim().split('\n');
    const headers = lines[0].split(',');
    return lines.slice(1).map(line => {
      const vals = [];
      let current = '';
      let inQuotes = false;
      for (const ch of line) {
        if (ch === '"') { inQuotes = !inQuotes; }
        else if (ch === ',' && !inQuotes) { vals.push(current.trim()); current = ''; }
        else { current += ch; }
      }
      vals.push(current.trim());
      return {
        rank: parseInt(vals[0]),
        name: vals[1],
        team: vals[2],
        goals: parseInt(vals[3]),
        open_goals: parseInt(vals[4]),
        penalties: parseInt(vals[5]),
        free_pass_goals: parseInt(vals[6]),
        starts: parseInt(vals[7]),
        sub_apps: parseInt(vals[8]),
        yellow_cards: parseInt(vals[9]),
        appearances: parseInt(vals[10]),
        goals_per_game: parseFloat(vals[11]),
        fantasy_pts: parseInt(vals[12]),
        pts_per_game: parseFloat(vals[13]),
        price: parseFloat(vals[14])
      };
    });
  }

  async function load() {
    if (loaded) return players;
    try {
      const resp = await fetch('nl_premier_fantasy_players.csv');
      const text = await resp.text();
      players = parseCSV(text);
      loaded = true;
      listeners.forEach(fn => fn(players));
    } catch (e) {
      console.error('Failed to load player data:', e);
    }
    return players;
  }

  function onReady(fn) {
    if (loaded) fn(players);
    else listeners.push(fn);
  }

  function getTeams() {
    return [...new Set(players.map(p => p.team))].sort();
  }

  // Start loading immediately
  load();

  return { load, onReady, getTeams, get players() { return players; } };
})();
