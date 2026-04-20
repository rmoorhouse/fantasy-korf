// Load data from Google Sheets and local CSV fallback
const Data = (() => {
  const SHEET_ID = '1xrT1XGmqHGZeWFoisaSBoZHZGktZvoRm1C_UbxFVCnk';
  const SHEETS_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&sheet=`;

  let players = [];
  let managers = [];
  let squads = [];
  let scoring = [];
  let leagueTable = [];
  let loaded = false;
  const listeners = [];

  function parseSheetJSON(text) {
    // Google Sheets returns JSONP-like: google.visualization.Query.setResponse({...})
    const json = JSON.parse(text.match(/google\.visualization\.Query\.setResponse\((.+)\);?/)[1]);
    const cols = json.table.cols.map(c => c.label);
    return json.table.rows.map(row => {
      const obj = {};
      row.c.forEach((cell, i) => {
        obj[cols[i] || `col${i}`] = cell ? (cell.v ?? '') : '';
      });
      return obj;
    });
  }

  async function fetchSheet(tabName) {
    const resp = await fetch(SHEETS_URL + encodeURIComponent(tabName));
    const text = await resp.text();
    return parseSheetJSON(text);
  }

  function rowToPlayer(row) {
    return {
      rank: parseInt(row['Rank']) || 0,
      name: row['Name'] || '',
      team: row['Team'] || '',
      goals: parseInt(row['Goals']) || 0,
      open_goals: parseInt(row['Open Goals']) || 0,
      penalties: parseInt(row['Penalties']) || 0,
      free_pass_goals: parseInt(row['Free Pass Goals']) || 0,
      starts: parseInt(row['Starts']) || 0,
      sub_apps: parseInt(row['Sub Apps']) || 0,
      yellow_cards: parseInt(row['Yellow Cards']) || 0,
      appearances: parseInt(row['Appearances']) || 0,
      goals_per_game: parseFloat(row['Goals/Game']) || 0,
      fantasy_pts: parseInt(row['Fantasy Pts']) || 0,
      pts_per_game: parseFloat(row['Fantasy Pts/Game']) || 0,
      price: parseFloat(row['Price (m)']) || 0
    };
  }

  function parseCSV(text) {
    const lines = text.trim().split('\n');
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
    if (loaded) return;
    try {
      // Load all sheets in parallel
      const [playersRaw, managersRaw, squadsRaw, scoringRaw] = await Promise.all([
        fetchSheet('Players'),
        fetchSheet('Managers').catch(() => []),
        fetchSheet('Squads').catch(() => []),
        fetchSheet('Scoring').catch(() => [])
      ]);

      players = playersRaw.filter(r => r['Name']).map(rowToPlayer);
      managers = managersRaw.filter(r => r['Email'] && r['Manager Name']);
      squads = squadsRaw.filter(r => r['Email']);
      scoring = scoringRaw.filter(r => r['Manager'] || r['Email']);

    } catch (e) {
      console.warn('Google Sheets unavailable, falling back to CSV:', e.message);
      try {
        const resp = await fetch('nl_premier_fantasy_players.csv');
        const text = await resp.text();
        players = parseCSV(text);
      } catch (e2) {
        console.error('Failed to load any player data:', e2);
      }
    }

    loaded = true;
    listeners.forEach(fn => fn(players));
  }

  function onReady(fn) {
    if (loaded) fn(players);
    else listeners.push(fn);
  }

  function getTeams() {
    return [...new Set(players.map(p => p.team))].sort();
  }

  function getManagers() { return managers; }
  function getSquads() { return squads; }
  function getScoring() { return scoring; }

  // Start loading immediately
  load();

  return {
    load, onReady, getTeams, getManagers, getSquads, getScoring,
    get players() { return players; }
  };
})();
