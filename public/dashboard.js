const API_BASE = '';

const state = {
  allData: [],
  filteredData: [],
  filters: {
    end_year: '',
    topic: '',
    sector: '',
    region: '',
    pestle: '',
    source: '',
    swot: '',
    country: '',
    city: ''
  },
  charts: {}
};

async function fetchFilters() {
  const res = await fetch(`${API_BASE}/api/filters`);
  if (!res.ok) throw new Error('Failed to load filters');
  return res.json();
}

async function fetchData() {
  const params = new URLSearchParams();
  Object.entries(state.filters).forEach(([key, value]) => {
    if (value) params.append(key, value);
  });
  const query = params.toString() ? `?${params.toString()}` : '';
  const res = await fetch(`${API_BASE}/api/insights${query}`);
  if (!res.ok) throw new Error('Failed to load data');
  return res.json();
}

function populateSelect(selectId, values) {
  const sel = document.getElementById(selectId);
  if (!sel) return;
  values.forEach((v) => {
    const opt = document.createElement('option');
    opt.value = v;
    opt.textContent = v;
    sel.appendChild(opt);
  });
}

function registerFilterHandlers() {
  const ids = [
    ['filterEndYear', 'end_year'],
    ['filterTopic', 'topic'],
    ['filterSector', 'sector'],
    ['filterRegion', 'region'],
    ['filterPestle', 'pestle'],
    ['filterSource', 'source'],
    ['filterSwot', 'swot'],
    ['filterCountry', 'country'],
    ['filterCity', 'city']
  ];

  ids.forEach(([domId, key]) => {
    const el = document.getElementById(domId);
    if (!el) return;
    el.addEventListener('change', async (e) => {
      state.filters[key] = e.target.value;
      await refreshDataAndCharts();
    });
  });

  const resetBtn = document.getElementById('resetFilters');
  if (resetBtn) {
    resetBtn.addEventListener('click', async () => {
      Object.keys(state.filters).forEach((k) => (state.filters[k] = ''));
      document
        .querySelectorAll('select[id^="filter"]')
        .forEach((el) => (el.value = ''));
      await refreshDataAndCharts();
    });
  }
}

function updateStats() {
  const data = state.filteredData || [];
  const total = data.length;
  
  let intensitySum = 0;
  let likelihoodSum = 0;
  let relevanceSum = 0;
  let count = 0;

  data.forEach((d) => {
    if (d.intensity != null) {
      intensitySum += Number(d.intensity);
      count++;
    }
    if (d.likelihood != null) likelihoodSum += Number(d.likelihood);
    if (d.relevance != null) relevanceSum += Number(d.relevance);
  });

  const avgIntensity = count > 0 ? (intensitySum / count).toFixed(1) : '0';
  const avgLikelihood = total > 0 ? (likelihoodSum / total).toFixed(1) : '0';
  const avgRelevance = total > 0 ? (relevanceSum / total).toFixed(1) : '0';

  const statTotal = document.getElementById('statTotal');
  const statIntensity = document.getElementById('statIntensity');
  const statLikelihood = document.getElementById('statLikelihood');
  const statRelevance = document.getElementById('statRelevance');

  if (statTotal) statTotal.textContent = total.toLocaleString();
  if (statIntensity) statIntensity.textContent = avgIntensity;
  if (statLikelihood) statLikelihood.textContent = avgLikelihood;
  if (statRelevance) statRelevance.textContent = avgRelevance;
}

function updateActiveFiltersUI() {
  const container = document.getElementById('activeFilters');
  const noFiltersEl = document.getElementById('noFilters');
  const matchCountEl = document.getElementById('matchCount');
  
  if (!container || !matchCountEl) return;
  
  container.innerHTML = '';

  const labels = {
    end_year: 'End Year',
    topic: 'Topic',
    sector: 'Sector',
    region: 'Region',
    pestle: 'PEST',
    source: 'Source',
    swot: 'SWOT',
    country: 'Country',
    city: 'City'
  };

  let hasFilters = false;
  Object.entries(state.filters).forEach(([key, value]) => {
    if (!value) return;
    hasFilters = true;
    const span = document.createElement('span');
    span.className = 'badge badge-filter';
    span.textContent = `${labels[key]}: ${value}`;
    container.appendChild(span);
  });

  if (noFiltersEl) {
    noFiltersEl.style.display = hasFilters ? 'none' : 'block';
  }

  matchCountEl.textContent = state.filteredData.length.toLocaleString();
}

function ensureChart(ctxId, config) {
  const canvas = document.getElementById(ctxId);
  if (!canvas) {
    console.warn(`Canvas element not found: ${ctxId}`);
    return null;
  }

  if (state.charts[ctxId]) {
    state.charts[ctxId].data = config.data;
    state.charts[ctxId].options = config.options || {};
    state.charts[ctxId].update();
    return state.charts[ctxId];
  }
  
  try {
    const ctx = canvas.getContext('2d');
    const chart = new Chart(ctx, config);
    state.charts[ctxId] = chart;
    return chart;
  } catch (error) {
    console.error(`Error creating chart ${ctxId}:`, error);
    return null;
  }
}

function updateCharts() {
  const data = state.filteredData;

  // Intensity by topic (bar)
  const byTopic = {};
  data.forEach((d) => {
    if (!d.topic) return;
    const key = d.topic;
    if (!byTopic[key]) byTopic[key] = { intensitySum: 0, count: 0 };
    byTopic[key].intensitySum += Number(d.intensity || 0);
    byTopic[key].count += 1;
  });
  const topicLabels = Object.keys(byTopic);
  const topicValues = topicLabels.map(
    (t) => byTopic[t].count ? byTopic[t].intensitySum / byTopic[t].count : 0
  );

  ensureChart('chartIntensityTopic', {
    type: 'bar',
    data: {
      labels: topicLabels,
      datasets: [
        {
          label: 'Avg Intensity',
          data: topicValues,
          backgroundColor: 'rgba(115, 103, 240, 0.6)',
          borderColor: 'rgba(115, 103, 240, 1)',
          borderWidth: 2,
          borderRadius: 6,
          borderSkipped: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          mode: 'index',
          intersect: false,
          backgroundColor: 'rgba(40, 48, 70, 0.95)',
          titleColor: '#fff',
          bodyColor: '#b4b7bd',
          borderColor: 'rgba(115, 103, 240, 0.3)',
          borderWidth: 1,
          padding: 12,
          cornerRadius: 6
        }
      },
      scales: {
        x: {
          ticks: { color: '#82868b', font: { size: 11 } },
          grid: { color: 'rgba(59, 66, 83, 0.5)', drawBorder: false }
        },
        y: {
          beginAtZero: true,
          ticks: { color: '#82868b', font: { size: 11 } },
          grid: { color: 'rgba(59, 66, 83, 0.5)', drawBorder: false }
        }
      }
    }
  });

  // Likelihood vs relevance by country (bubble)
  const byCountry = {};
  data.forEach((d) => {
    const country = d.country || 'Unknown';
    if (!byCountry[country]) {
      byCountry[country] = {
        likelihoodSum: 0,
        relevanceSum: 0,
        intensitySum: 0,
        count: 0
      };
    }
    byCountry[country].likelihoodSum += Number(d.likelihood || 0);
    byCountry[country].relevanceSum += Number(d.relevance || 0);
    byCountry[country].intensitySum += Number(d.intensity || 0);
    byCountry[country].count += 1;
  });

  const bubbleData = Object.entries(byCountry).map(([country, agg]) => ({
    label: country,
    data: [
      {
        x: agg.count ? agg.likelihoodSum / agg.count : 0,
        y: agg.count ? agg.relevanceSum / agg.count : 0,
        r: Math.max(4, (agg.intensitySum / (agg.count || 1)) * 1.2)
      }
    ]
  }));

  ensureChart('chartLikelihoodRelevance', {
    type: 'bubble',
    data: {
      labels: bubbleData.map((d) => d.label),
      datasets: bubbleData.map((d, idx) => ({
        label: d.label,
        data: d.data,
        backgroundColor: `hsla(${(idx * 47) % 360}, 70%, 55%, 0.6)`,
        borderColor: `hsla(${(idx * 47) % 360}, 70%, 55%, 1)`,
        borderWidth: 2
      }))
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          title: { display: true, text: 'Likelihood', color: '#82868b', font: { size: 12, weight: 'bold' } },
          ticks: { color: '#82868b', font: { size: 11 } },
          grid: { color: 'rgba(59, 66, 83, 0.5)', drawBorder: false }
        },
        y: {
          title: { display: true, text: 'Relevance', color: '#82868b', font: { size: 12, weight: 'bold' } },
          ticks: { color: '#82868b', font: { size: 11 } },
          grid: { color: 'rgba(59, 66, 83, 0.5)', drawBorder: false }
        }
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(40, 48, 70, 0.95)',
          titleColor: '#fff',
          bodyColor: '#b4b7bd',
          borderColor: 'rgba(40, 199, 111, 0.3)',
          borderWidth: 1,
          padding: 12,
          cornerRadius: 6
        }
      }
    }
  });

  // Intensity over time (line)
  const byYear = {};
  data.forEach((d) => {
    if (d.end_year == null) return;
    const y = d.end_year;
    if (!byYear[y]) byYear[y] = { intensitySum: 0, count: 0 };
    byYear[y].intensitySum += Number(d.intensity || 0);
    byYear[y].count += 1;
  });
  const yearLabels = Object.keys(byYear)
    .map((v) => Number(v))
    .sort((a, b) => a - b);
  const yearValues = yearLabels.map(
    (y) =>
      byYear[y].count ? byYear[y].intensitySum / byYear[y].count : 0
  );

  ensureChart('chartIntensityYear', {
    type: 'line',
    data: {
      labels: yearLabels,
      datasets: [
        {
          label: 'Avg Intensity',
          data: yearValues,
          borderColor: 'rgba(255, 159, 67, 1)',
          backgroundColor: 'rgba(255, 159, 67, 0.15)',
          tension: 0.4,
          fill: true,
          borderWidth: 3,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: 'rgba(255, 159, 67, 1)',
          pointBorderColor: '#fff',
          pointBorderWidth: 2
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(40, 48, 70, 0.95)',
          titleColor: '#fff',
          bodyColor: '#b4b7bd',
          borderColor: 'rgba(255, 159, 67, 0.3)',
          borderWidth: 1,
          padding: 12,
          cornerRadius: 6
        }
      },
      scales: {
        x: {
          ticks: { color: '#82868b', font: { size: 11 } },
          grid: { color: 'rgba(59, 66, 83, 0.5)', drawBorder: false }
        },
        y: {
          beginAtZero: true,
          ticks: { color: '#82868b', font: { size: 11 } },
          grid: { color: 'rgba(59, 66, 83, 0.5)', drawBorder: false }
        }
      }
    }
  });

  // Region by intensity (horizontal bar)
  const byRegion = {};
  data.forEach((d) => {
    const r = d.region || 'Unknown';
    if (!byRegion[r]) byRegion[r] = { intensitySum: 0, count: 0 };
    byRegion[r].intensitySum += Number(d.intensity || 0);
    byRegion[r].count += 1;
  });
  const regionLabels = Object.keys(byRegion);
  const regionValues = regionLabels.map(
    (r) =>
      byRegion[r].count ? byRegion[r].intensitySum / byRegion[r].count : 0
  );

  ensureChart('chartRegionIntensity', {
    type: 'bar',
    data: {
      labels: regionLabels,
      datasets: [
        {
          label: 'Avg Intensity',
          data: regionValues,
          backgroundColor: 'rgba(0, 207, 232, 0.6)',
          borderColor: 'rgba(0, 207, 232, 1)',
          borderWidth: 2,
          borderRadius: 6,
          borderSkipped: false
        }
      ]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(40, 48, 70, 0.95)',
          titleColor: '#fff',
          bodyColor: '#b4b7bd',
          borderColor: 'rgba(0, 207, 232, 0.3)',
          borderWidth: 1,
          padding: 12,
          cornerRadius: 6
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          ticks: { color: '#82868b', font: { size: 11 } },
          grid: { color: 'rgba(59, 66, 83, 0.5)', drawBorder: false }
        },
        y: {
          ticks: { color: '#82868b', font: { size: 11 } },
          grid: { color: 'rgba(59, 66, 83, 0.5)', drawBorder: false }
        }
      }
    }
  });
}

async function refreshDataAndCharts() {
  state.filteredData = await fetchData();
  updateStats();
  updateActiveFiltersUI();
  updateCharts();
}

async function init() {
  try {
    console.log('Initializing dashboard...');
    const meta = await fetchFilters();
    console.log('Filters loaded:', meta);

    populateSelect('filterEndYear', meta.endYears || []);
    populateSelect('filterTopic', meta.topics || []);
    populateSelect('filterSector', meta.sectors || []);
    populateSelect('filterRegion', meta.regions || []);
    populateSelect('filterPestle', meta.pestles || []);
    populateSelect('filterSource', meta.sources || []);
    populateSelect('filterSwot', meta.swots || []);
    populateSelect('filterCountry', meta.countries || []);
    populateSelect('filterCity', meta.cities || []);

    registerFilterHandlers();

    // First load without filters
    console.log('Fetching initial data...');
    state.filteredData = await fetchData();
    console.log(`Loaded ${state.filteredData.length} records`);
    
    updateStats();
    updateActiveFiltersUI();
    updateCharts();
    console.log('Dashboard initialized successfully');
  } catch (err) {
    console.error('Dashboard initialization error:', err);
    const errorMsg = err.message || 'Unknown error occurred';
    alert(`Failed to initialize dashboard: ${errorMsg}\n\nCheck the browser console for more details.`);
  }
}

document.addEventListener('DOMContentLoaded', init);


