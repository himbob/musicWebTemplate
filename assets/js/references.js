(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  let tracks = [];
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function awardMarkup(award) {
    let link = '';
    try { const url = new URL(award.sourceUrl); if (url.protocol === 'https:') link = ` <a href="${escape(url.href)}" target="_blank" rel="noopener noreferrer">Source ↗</a>`; } catch (_) {}
    return `<li><strong>${escape(award.year)} · ${escape(award.category)}</strong><br>${escape(award.status === 'winner' ? 'Winner' : 'Nominee')} · ${escape(award.scope)}: ${escape(award.work)}${link}</li>`;
  }
  function row(track, index) {
    const query = encodeURIComponent(track.artist + ' ' + track.title);
    return `<details class="refTrack" id="${escape(track.id)}"><summary class="refSummary" aria-label="${escape(track.title)} by ${escape(track.artist)}; expand details">
      <div class="refIdentity"><span class="refIndex" aria-hidden="true">${String(index+1).padStart(2,'0')}</span><div class="refSong"><strong>${escape(track.title)}</strong><div class="refArtist">${escape(track.artist)}</div></div></div>
      <div class="refGenre"><span>${escape(track.genre || 'Uncategorized')}</span></div><div class="refAlbum">${escape(track.album || '')}</div><span class="refExpand" aria-hidden="true">+</span>
    </summary><div class="refDetail"><div>${track.attributes?.length ? `<h3>Attributes</h3><div class="refAttributes">${track.attributes.map(attribute => `<span>${escape(attribute)}</span>`).join('')}</div>` : ''}<h3>Recording details</h3><dl><dt>Album</dt><dd>${escape(track.album || 'Not listed')}</dd><dt>Duration</dt><dd>${escape(track.durationLabel)}</dd><dt>Vocal / role</dt><dd>${escape(track.vocalRole)}</dd><dt>Edition / date</dt><dd>${escape(track.releaseDate || 'Not listed')}</dd></dl></div><div><h3>Look up this recording</h3><div class="refLookup"><a href="https://listen.tidal.com/search?q=${query}" target="_blank" rel="noopener noreferrer">TIDAL ↗</a><a href="https://open.spotify.com/search/${query}" target="_blank" rel="noopener noreferrer">Spotify ↗</a><a href="https://www.youtube.com/results?search_query=${query}" target="_blank" rel="noopener noreferrer">YouTube ↗</a></div>${track.awards.length ? `<ul class="refAwards">${track.awards.map(awardMarkup).join('')}</ul>` : ''}</div></div></details>`;
  }
  function render() {
    const terms = normalize($('ref-search').value.trim()).split(/\s+/).filter(Boolean), genre = $('ref-genre').value;
    const selected = tracks.filter(t => (!genre || t.genre === genre) && terms.every(term => normalize([t.title,t.artist,t.album,t.genre,t.vocalRole,...(t.attributes || [])].join(' ')).includes(term)));
    selected.sort((a,b) => a.artist.localeCompare(b.artist) || a.title.localeCompare(b.title));
    $('ref-list').innerHTML = selected.map(row).join('');
    $('ref-status').textContent = selected.length === tracks.length ? `All ${tracks.length} tracks` : `${selected.length} of ${tracks.length} tracks`;
    $('ref-empty').hidden = selected.length > 0;
  }
  function reset() { $('ref-controls').reset(); render(); }
  async function load() {
    $('ref-error').hidden=true; $('ref-status').textContent='Loading the collection…';
    try {
      const response = await fetch('data/reference-tracks.json');
      if (!response.ok) throw new Error('Catalog unavailable');
      const catalog = await response.json();
      if (!Array.isArray(catalog.tracks) || !catalog.tracks.length) throw new Error('Catalog is empty');
      tracks = catalog.tracks;
      const genres=[...new Set(tracks.map(t=>t.genre).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
      $('ref-genre').innerHTML='<option value="">All genres</option>'+genres.map(g=>`<option value="${escape(g)}">${escape(g)}</option>`).join('');
      render();
    } catch (_) { $('ref-error').hidden=false; $('ref-empty').hidden=true; $('ref-list').replaceChildren(); $('ref-status').textContent='Collection unavailable'; }
  }
  $('ref-controls').addEventListener('submit',event=>event.preventDefault());
  $('ref-search').addEventListener('input',render);
  $('ref-genre').addEventListener('change',render);
  $('ref-reset').addEventListener('click',reset); $('ref-empty-reset').addEventListener('click',reset); $('ref-retry').addEventListener('click',load);
  load();
})();
