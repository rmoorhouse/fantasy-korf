// League table page
// Currently shows placeholder — will be populated from Google Sheet data
Data.onReady(players => {
  // Show summary stats from player data
  const totalPlayers = players.length;
  const totalTeams = Data.getTeams().length;
  const topScorer = players.reduce((a, b) => a.fantasy_pts > b.fantasy_pts ? a : b);

  document.getElementById('stat-gameweek').textContent = '-';
  document.getElementById('stat-managers').textContent = '-';
  document.getElementById('stat-top-score').textContent = topScorer.fantasy_pts;
  document.getElementById('stat-avg-score').textContent =
    Math.round(players.reduce((s, p) => s + p.fantasy_pts, 0) / totalPlayers);
});
