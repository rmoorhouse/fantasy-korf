// Players page — search, filter, sort, render
Data.onReady(players => {
  const tbody = document.getElementById('players-body');
  const searchInput = document.getElementById('search');
  const teamFilter = document.getElementById('team-filter');
  const sortBy = document.getElementById('sort-by');

  // Populate team dropdown
  Data.getTeams().forEach(team => {
    const opt = document.createElement('option');
    opt.value = team;
    opt.textContent = team.replace(' 1', '');
    teamFilter.appendChild(opt);
  });

  function render() {
    const query = searchInput.value.toLowerCase();
    const team = teamFilter.value;
    const sort = sortBy.value;

    let filtered = players.filter(p => {
      if (query && !p.name.toLowerCase().includes(query) && !p.team.toLowerCase().includes(query)) return false;
      if (team && p.team !== team) return false;
      return true;
    });

    filtered.sort((a, b) => b[sort] - a[sort]);

    tbody.innerHTML = filtered.map((p, i) => `
      <tr>
        <td class="${i < 3 ? 'rank-' + (i + 1) : ''}">${i + 1}</td>
        <td><strong>${p.name}</strong></td>
        <td><span class="team-badge">${p.team.replace(' 1', '')}</span></td>
        <td class="num">${p.goals}</td>
        <td class="num">${p.appearances}</td>
        <td class="num"><strong>${p.fantasy_pts}</strong></td>
        <td class="num">${p.pts_per_game.toFixed(1)}</td>
        <td><span class="price">&pound;${p.price.toFixed(1)}m</span></td>
      </tr>
    `).join('');
  }

  searchInput.addEventListener('input', render);
  teamFilter.addEventListener('change', render);
  sortBy.addEventListener('change', render);

  render();
});
