// League table page — reads from Google Sheets Scoring tab
Data.onReady(players => {
  const scoring = Data.getScoring();
  const tbody = document.getElementById('league-body');

  // Player stats summary
  const topScorer = players.reduce((a, b) => a.fantasy_pts > b.fantasy_pts ? a : b);
  document.getElementById('stat-top-score').textContent = topScorer.fantasy_pts;
  document.getElementById('stat-avg-score').textContent =
    Math.round(players.reduce((s, p) => s + p.fantasy_pts, 0) / players.length);

  if (scoring.length === 0) {
    document.getElementById('stat-gameweek').textContent = '-';
    document.getElementById('stat-managers').textContent = '-';
    return;
  }

  // Find the latest gameweek with data
  const gwKeys = Object.keys(scoring[0]).filter(k => k.match(/^GW\d+$/));
  let latestGW = 0;
  gwKeys.forEach(k => {
    const num = parseInt(k.replace('GW', ''));
    if (scoring.some(r => r[k] && parseFloat(r[k]) > 0)) latestGW = num;
  });

  document.getElementById('stat-gameweek').textContent = latestGW || '-';
  document.getElementById('stat-managers').textContent = scoring.length;

  // Build league table
  const rows = scoring.map(row => {
    const manager = row['Manager'] || row['Email'] || 'Unknown';
    const total = parseFloat(row['Total']) || 0;
    const gwPts = latestGW ? (parseFloat(row[`GW${latestGW}`]) || 0) : 0;
    return { manager, gwPts, total };
  }).sort((a, b) => b.total - a.total);

  tbody.innerHTML = rows.map((r, i) => `
    <tr>
      <td class="${i < 3 ? 'rank-' + (i + 1) : ''}">${i + 1}</td>
      <td><strong>${r.manager}</strong></td>
      <td class="num">${r.gwPts}</td>
      <td class="num"><strong>${r.total}</strong></td>
    </tr>
  `).join('');
});
