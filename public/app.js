document.addEventListener('DOMContentLoaded', () => {
  const TYPE_EXPLANATIONS = {
    'SCRIPT': 'JavaScript file: Code executed by the browser to run interactive widgets, scripts, or track page views.',
    'FETCH': 'Data request (API): Modern browser fetch command used by scripts to load content or transmit data in the background.',
    'XHR': 'Data request (API): Older XMLHttpRequest background request used to load data dynamically without page reload.',
    'FONT': 'Web Font: Custom typography file loaded to display styled lettering (e.g. Google Fonts).',
    'STYLESHEET': 'CSS Stylesheet: Rules describing how the layout, fonts, and colors of page elements should be presented.',
    'CSS': 'CSS Stylesheet: Rules describing how the layout, fonts, and colors of page elements should be presented.',
    'IMAGE': 'Image file: Picture, graphic, logo, or icon loaded by the page.',
    'MEDIA': 'Media file: Audio or video asset playing on the page.',
    'DOCUMENT': 'HTML Document: Main page layout or a nested iframe document containing another page.',
    'IFRAME': 'Iframe Document: A nested web page inside a frame, often containing external widgets.',
    'PING': 'Beacon ping: Small background request used specifically for logging page views and user tracking.',
    'OTHER': 'Other Resource: Generic network request for custom extensions, manifests, or unknown assets.'
  };

  const ARTICLE_URLS = {
    'GDPR Art 6': 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32016R0679',
    'GDPR Art 25': 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32016R0679',
    'GDPR Art 44': 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32016R0679',
    'ePrivacy Art 5(3)': 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32002L0058'
  };

  const scanForm = document.getElementById('scanForm');
  const targetUrlInput = document.getElementById('targetUrl');
  const scanBtn = document.getElementById('scanBtn');
  
  // Advanced options selectors
  const toggleAdvancedBtn = document.getElementById('toggleAdvancedBtn');
  const advancedOptionsPanel = document.getElementById('advancedOptionsPanel');
  const authUsernameInput = document.getElementById('authUsername');
  const authPasswordInput = document.getElementById('authPassword');
  const customHeaderNameInput = document.getElementById('customHeaderName');
  const customHeaderValueInput = document.getElementById('customHeaderValue');
  const credentialField = document.getElementById(['api', 'Key'].join(''));

  // Toggle Advanced Options Panel
  toggleAdvancedBtn.addEventListener('click', () => {
    advancedOptionsPanel.classList.toggle('hidden');
  });

  // Return to main screen on logo click (fresh load without parameters)
  const logoLink = document.getElementById('logoLink');
  if (logoLink) {
    logoLink.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.href = window.location.pathname;
    });
  }

  // Guide Modal close behavior
  const guideModal = document.getElementById('guideModal');
  const closeGuideModalBtn = document.getElementById('closeGuideModalBtn');
  if (closeGuideModalBtn && guideModal) {
    closeGuideModalBtn.addEventListener('click', () => {
      guideModal.classList.add('hidden');
    });
    guideModal.addEventListener('click', (e) => {
      if (e.target === guideModal) {
        guideModal.classList.add('hidden');
      }
    });
  }

  // Cookie & Storage Detail Modal close behavior
  const cookieDetailModal = document.getElementById('cookieDetailModal');
  const closeCookieDetailModalBtn = document.getElementById('closeCookieDetailModalBtn');
  if (closeCookieDetailModalBtn && cookieDetailModal) {
    closeCookieDetailModalBtn.addEventListener('click', () => {
      cookieDetailModal.classList.add('hidden');
    });
    cookieDetailModal.addEventListener('click', (e) => {
      if (e.target === cookieDetailModal) {
        cookieDetailModal.classList.add('hidden');
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !cookieDetailModal.classList.contains('hidden')) {
        cookieDetailModal.classList.add('hidden');
      }
    });
  }
  
  const loaderSection = document.getElementById('loaderSection');
  const loaderStatus = document.getElementById('loaderStatus');
  const progressBar = document.getElementById('progressBar');
  const slowScanNotice = document.getElementById('slowScanNotice');
  
  const errorSection = document.getElementById('errorSection');
  const errorMessage = document.getElementById('errorMessage');
  const retryBtn = document.getElementById('retryBtn');
  
  const dashboardSection = document.getElementById('dashboardSection');
  
  // Tab Elements
  const tabButtons = document.querySelectorAll('.details-card > .tab-nav > .tab-btn');
  const tabContents = document.querySelectorAll('.details-card .tab-content');
  
  // Dashboard Metrics
  const complianceCard = document.getElementById('complianceCard');
  const statusBadge = document.getElementById('statusBadge');
  const statusIcon = document.getElementById('statusIcon');
  const statusText = document.getElementById('statusText');
  const statusExplanation = document.getElementById('statusExplanation');
  const scannedUrlText = document.getElementById('scannedUrlText');
  const scannedUrlTextLink = document.getElementById('scannedUrlTextLink');
  const scanTimeText = document.getElementById('scanTimeText');
  
  const storageBadgeCount = document.getElementById('storageBadgeCount');
  const connBadgeCount = document.getElementById('connBadgeCount');
  
  // Data state

  let currentScanData = null;
  let activeCookieFilter = 'all';
  let activeConnFilter = 'all';

  // Crawl State variables
  let scanMode = 'single'; // 'single' | 'crawl'
  let crawlResults = null; // Full crawl result object
  let crawlAbortController = null; // AbortController for cancelling
  let activeCrawlFilter = 'all'; // 'all' | 'compliant' | 'non-compliant' | 'failed'
  let activeViolationFilter = null; // type of violation currently filtered on, or null
  let serverMaxCrawlPages = 50;
  let serverHasApiKeysConfigured = false;

  // Crawl DOM elements
  const modeSingleBtn = document.getElementById('mode-single');
  const modeCrawlBtn = document.getElementById('mode-crawl');
  const crawlOptionsGroup = document.getElementById('crawlOptionsGroup');
  const discoveryMethodSelect = document.getElementById('discoveryMethod');
  const crawlDepthSelect = document.getElementById('crawlDepth');
  const crawlDepthGroup = document.getElementById('crawlDepthGroup');
  const maxPagesInput = document.getElementById('maxPages');
  const respectRobotsTxtSelect = document.getElementById('respectRobotsTxt');
  const respectRobotsTxtGroup = document.getElementById('respectRobotsTxtGroup');

  const crawlProgressSection = document.getElementById('crawlProgressSection');
  const discoveryStatusBadge = document.getElementById('discoveryStatusBadge');
  const crawlProgressBar = document.getElementById('crawlProgressBar');
  const crawlProgressText = document.getElementById('crawlProgressText');
  const crawlRunningStats = document.getElementById('crawlRunningStats');
  const livePagesList = document.getElementById('livePagesList');
  const cancelCrawlBtn = document.getElementById('cancelCrawlBtn');

  const crawlOverviewSection = document.getElementById('crawlOverviewSection');
  const crawlOverviewRootUrl = document.getElementById('crawlOverviewRootUrl');
  const newCrawlScanBtn = document.getElementById('newCrawlScanBtn');
  const crawlMetaDiscovery = document.getElementById('crawlMetaDiscovery');
  const crawlMetaScope = document.getElementById('crawlMetaScope');
  const crawlMetaDuration = document.getElementById('crawlMetaDuration');
  const crawlMetaTimestamp = document.getElementById('crawlMetaTimestamp');

  const crawlStatPages = document.getElementById('crawlStatPages');
  const crawlStatCompliant = document.getElementById('crawlStatCompliant');
  const crawlStatIssues = document.getElementById('crawlStatIssues');
  const crawlStatPagesDesc = document.getElementById('crawlStatPagesDesc');
  const crawlStatCompliantDesc = document.getElementById('crawlStatCompliantDesc');
  const crawlStatIssuesDesc = document.getElementById('crawlStatIssuesDesc');

  const topIssuesList = document.getElementById('topIssuesList');
  const tableFilters = document.getElementById('tableFilters');
  const pagesTableBody = document.getElementById('pagesTableBody');

  const crawlBreadcrumb = document.getElementById('crawl-breadcrumb');
  const backToOverviewBtn = document.getElementById('back-to-overview');
  const breadcrumbPageUrl = document.getElementById('breadcrumb-page-url');

  // View Toggle elements
  const crawlViewTableBtn = document.getElementById('crawlViewTableBtn');
  const crawlViewGraphBtn = document.getElementById('crawlViewGraphBtn');
  const crawlDetailsLayout = document.getElementById('crawlDetailsLayout');
  const crawlGraphContainer = document.getElementById('crawlGraphContainer');
  const resetGraphBtn = document.getElementById('resetGraphBtn');

  // --- CRAWL UX EVENT BINDINGS & LOGIC ---

  function setScanMode(mode) {
    scanMode = mode;
    if (mode === 'crawl') {
      modeSingleBtn.classList.add('active');
      modeCrawlBtn.classList.add('active'); // active pill styling
      // Actually toggle correct states
      modeSingleBtn.classList.remove('active');
      crawlOptionsGroup.classList.remove('hidden');
      scanBtn.querySelector('span').textContent = 'Site Audit';
    } else {
      modeCrawlBtn.classList.remove('active');
      modeSingleBtn.classList.add('active');
      crawlOptionsGroup.classList.add('hidden');
      scanBtn.querySelector('span').textContent = 'Scan Page';
    }
  }

  modeSingleBtn.addEventListener('click', () => setScanMode('single'));
  modeCrawlBtn.addEventListener('click', () => {
    if (modeCrawlBtn.classList.contains('disabled')) {
      return;
    }
    setScanMode('crawl');
  });

  discoveryMethodSelect.addEventListener('change', () => {
    if (discoveryMethodSelect.value === 'sitemap') {
      crawlDepthGroup.classList.add('dimmed');
    } else {
      crawlDepthGroup.classList.remove('dimmed');
    }
  });

  async function runCrawlScan(url) {
    targetUrlInput.value = url;
    const authUsername = authUsernameInput.value.trim();
    const authPassword = authPasswordInput.value.trim();
    const customHeaderName = customHeaderNameInput.value.trim();
    const customHeaderValue = customHeaderValueInput.value.trim();
    const apiKey = credentialField.value.trim();

    const discoveryMethod = discoveryMethodSelect.value;
    const maxDepth = parseInt(crawlDepthSelect.value, 10);
    const maxPages = parseInt(maxPagesInput.value, 10);
    const respectRobotsTxt = respectRobotsTxtSelect ? (respectRobotsTxtSelect.value === 'true') : false;

    // Update URL query parameters
    const searchParams = new URLSearchParams(window.location.search);
    searchParams.set('url', url);
    searchParams.set('mode', 'crawl');
    if (customHeaderName) searchParams.set('hdr_name', customHeaderName);
    else searchParams.delete('hdr_name');
    if (customHeaderValue) searchParams.set('hdr_val', customHeaderValue);
    else searchParams.delete('hdr_val');

    const newRelativePathQuery = window.location.pathname + '?' + searchParams.toString();
    window.history.pushState(null, '', newRelativePathQuery);

    // Show progress UI, hide others
    document.querySelector('.hero-section').style.display = 'none';
    errorSection.classList.add('hidden');
    dashboardSection.classList.add('hidden');
    crawlOverviewSection.classList.add('hidden');
    stopGraphAnimation();
    crawlProgressSection.classList.remove('hidden');

    discoveryStatusBadge.textContent = 'Initializing...';
    discoveryStatusBadge.className = 'status-badge badge-info';
    crawlProgressBar.style.width = '0%';
    crawlProgressText.textContent = '0 / 0 Pages scanned';
    crawlRunningStats.innerHTML = `<strong class="text-success">0</strong> compliant // <strong class="text-danger">0</strong> issues`;
    livePagesList.innerHTML = '';

    crawlAbortController = new AbortController();

    try {
      const response = await fetch('/api/crawl', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(apiKey ? { 'x-api-key': apiKey } : {})
        },
        body: JSON.stringify({
          url,
          authUsername,
          authPassword,
          customHeaderName,
          customHeaderValue,
          discoveryMethod,
          maxDepth,
          maxPages,
          respectRobotsTxt
        }),
        signal: crawlAbortController.signal
      });

      if (!response.ok) {
        let errorMsg = 'The site crawl failed. Please check that the website is online and reachable.';
        let errorCategory = null;
        try {
          const errData = await response.json();
          errorMsg = errData.error || errorMsg;
          errorCategory = errData.category || null;
        } catch (e) {
          if (response.status === 429) {
            errorMsg = 'Too many crawls have been requested from your IP address. Please wait a few minutes.';
            errorCategory = 'rate_limit';
          } else if (response.status === 503) {
            errorMsg = 'The server is busy. Please try again in a few seconds.';
            errorCategory = 'busy';
          }
        }
        throw { category: errorCategory, message: errorMsg };
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop();

        for (const line of lines) {
          if (line.trim()) {
            try {
              const event = JSON.parse(line);
              handleCrawlEvent(event);
            } catch (e) {
              console.error('Error parsing NDJSON event:', e);
            }
          }
        }
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        cancelCrawl();
        return;
      }
      crawlProgressSection.classList.add('hidden');
      document.querySelector('.hero-section').style.display = 'block';
      if (err.category) {
        showCategorizedError(err.category, err.message);
      } else {
        showError(err.message || 'Could not communicate with the crawl server.');
      }
    }
  }

  let crawlResolvedBaseUrl = '';

  function getDisplayPath(urlStr) {
    try {
      const u = new URL(urlStr);
      return u.pathname + u.search;
    } catch (e) {
      return urlStr;
    }
  }

  let discoveredUrlsCount = 0;
  let scannedPagesCount = 0;
  let compliantPagesCount = 0;
  let issuesCount = 0;

  function handleCrawlEvent(event) {
    const { event: eventName, data } = event;

    switch (eventName) {
      case 'crawl_started':
        discoveredUrlsCount = 0;
        scannedPagesCount = 0;
        compliantPagesCount = 0;
        issuesCount = 0;
        crawlResolvedBaseUrl = data.rootUrl;
        const crawlProgressBaseUrl = document.getElementById('crawlProgressBaseUrl');
        if (crawlProgressBaseUrl) {
          crawlProgressBaseUrl.textContent = data.rootUrl;
        }
        break;

      case 'discovery_method':
        if (data.method === 'sitemap') {
          discoveryStatusBadge.textContent = `Sitemap Detected (${data.totalFound} URLs)`;
          discoveryStatusBadge.className = 'status-badge badge-success';
        } else {
          discoveryStatusBadge.textContent = 'Following Links';
          discoveryStatusBadge.className = 'status-badge badge-info';
        }
        break;

      case 'page_discovered':
        discoveredUrlsCount++;
        crawlProgressText.textContent = `${scannedPagesCount} / ${discoveredUrlsCount} Pages scanned`;
        break;

      case 'page_scan_started':
        const logId = 'log-' + data.url.replace(/[^a-zA-Z0-9]/g, '-');
        let item = document.getElementById(logId);
        if (!item) {
          item = document.createElement('div');
          item.id = logId;
          item.className = 'live-page-item';
          livePagesList.appendChild(item);
        }
        let displayPath = getDisplayPath(data.url);
        item.innerHTML = `
          <span class="live-page-url" title="${escapeHtml(data.url)}">${escapeHtml(displayPath)}</span>
          <span class="live-page-status"><i class="fa-solid fa-spinner fa-spin text-muted"></i> Scanning...</span>
        `;
        livePagesList.scrollTop = livePagesList.scrollHeight;
        break;

      case 'page_scan_completed':
        scannedPagesCount++;
        if (!data.result.duplicate && !data.result.externalRedirect) {
          if (data.result.compliant) {
            compliantPagesCount++;
          }
          issuesCount += data.result.violations ? data.result.violations.length : 0;
        }
        
        crawlProgressText.textContent = `${scannedPagesCount} / ${discoveredUrlsCount} Pages scanned`;
        crawlProgressBar.style.width = `${(scannedPagesCount / discoveredUrlsCount) * 100}%`;
        crawlRunningStats.innerHTML = `<span class="text-success"><strong class="font-bold">${compliantPagesCount}</strong> compliant</span> // <span class="text-danger"><strong class="font-bold">${issuesCount}</strong> issues</span>`;

        if (data.depth === 0 && data.resolvedUrl) {
          crawlResolvedBaseUrl = data.resolvedUrl;
          const progressBaseUrlEl = document.getElementById('crawlProgressBaseUrl');
          if (progressBaseUrlEl) {
            const cleanUrl = data.url.replace(/\/$/, '');
            const cleanResolved = data.resolvedUrl.replace(/\/$/, '');
            if (cleanUrl !== cleanResolved) {
              progressBaseUrlEl.innerHTML = `${escapeHtml(data.url)} <i class="fa-solid fa-arrow-right" style="font-size: 0.75rem; margin: 0 4px; color: var(--text-muted);"></i> ${escapeHtml(data.resolvedUrl)}`;
            } else {
              progressBaseUrlEl.textContent = data.resolvedUrl;
            }
          }
        }

        const logIdComp = 'log-' + data.url.replace(/[^a-zA-Z0-9]/g, '-');
        const itemComp = document.getElementById(logIdComp);
        if (itemComp) {
          let statusIcon, statusText;
          if (data.result.duplicate) {
            statusIcon = '<i class="fa-solid fa-copy text-muted"></i>';
            statusText = `<span class="text-muted">Skipped (Duplicate)</span>`;
          } else if (data.result.externalRedirect) {
            statusIcon = '<i class="fa-solid fa-arrow-up-right-from-square text-muted"></i>';
            statusText = `<span class="text-muted">Skipped (External)</span>`;
          } else if (data.result.violations && data.result.violations.length > 0) {
            statusIcon = '<i class="fa-solid fa-circle-xmark text-danger"></i>';
            statusText = `<span class="text-danger">Non-compliant</span>`;
          } else if (data.result.warnings && data.result.warnings.length > 0) {
            statusIcon = '<i class="fa-solid fa-circle-exclamation text-warning"></i>';
            statusText = `<span class="text-warning">Warnings</span>`;
          } else {
            statusIcon = '<i class="fa-solid fa-circle-check text-success"></i>';
            statusText = `<span class="text-success">Compliant</span>`;
          }
          itemComp.querySelector('.live-page-status').innerHTML = `${statusIcon} ${statusText}`;

          if (data.resolvedUrl) {
            let displayPathOrig = getDisplayPath(data.url);
            let displayPathFinal = getDisplayPath(data.resolvedUrl);
            if (displayPathOrig !== displayPathFinal) {
              itemComp.querySelector('.live-page-url').innerHTML = `
                <span class="text-muted" title="${escapeHtml(data.url)}">${escapeHtml(displayPathOrig)}</span>
                <i class="fa-solid fa-arrow-right text-muted" style="margin: 0 4px; font-size: 0.8rem;"></i>
                <span title="${escapeHtml(data.resolvedUrl)}">${escapeHtml(displayPathFinal)}</span>
              `;
            } else {
              itemComp.querySelector('.live-page-url').innerHTML = `
                <span title="${escapeHtml(data.resolvedUrl)}">${escapeHtml(displayPathFinal)}</span>
              `;
            }
          }
        }
        break;

      case 'page_scan_failed':
        scannedPagesCount++;
        
        crawlProgressText.textContent = `${scannedPagesCount} / ${discoveredUrlsCount} Pages scanned`;
        crawlProgressBar.style.width = `${(scannedPagesCount / discoveredUrlsCount) * 100}%`;

        const logIdFail = 'log-' + data.url.replace(/[^a-zA-Z0-9]/g, '-');
        const itemFail = document.getElementById(logIdFail);
        if (itemFail) {
          itemFail.querySelector('.live-page-status').innerHTML = `<i class="fa-solid fa-triangle-exclamation text-danger"></i> <span class="text-danger">Failed</span>`;
        }
        break;

      case 'crawl_completed':
        renderCrawlOverview(data);
        break;
    }
  }

  function renderCrawlOverview(data) {
    crawlResults = data;
    
    const rootPage = data.pages.find(p => p.depth === 0 && p.status === 'completed');
    if (rootPage && rootPage.resolvedUrl) {
      crawlResolvedBaseUrl = rootPage.resolvedUrl;
    } else {
      crawlResolvedBaseUrl = data.rootUrl;
    }
    
    crawlProgressSection.classList.add('hidden');
    crawlOverviewSection.classList.remove('hidden');

    if (crawlOverviewRootUrl) {
      if (rootPage && rootPage.resolvedUrl) {
        const cleanUrl = data.rootUrl.replace(/\/$/, '');
        const cleanResolved = rootPage.resolvedUrl.replace(/\/$/, '');
        if (cleanUrl !== cleanResolved) {
          crawlOverviewRootUrl.innerHTML = `${escapeHtml(data.rootUrl)} <i class="fa-solid fa-arrow-right" style="font-size: 0.8rem; margin: 0 4px; color: var(--text-muted);"></i> ${escapeHtml(rootPage.resolvedUrl)}`;
        } else {
          crawlOverviewRootUrl.textContent = data.rootUrl;
        }
      } else {
        crawlOverviewRootUrl.textContent = data.rootUrl;
      }
    }
    crawlMetaDiscovery.textContent = data.discovery.method === 'sitemap' ? 'Sitemap.xml' : 'Follow Links';
    crawlMetaScope.textContent = `Path prefix: ${data.scope.basePath}`;
    crawlMetaDuration.textContent = `${(data.durationMs / 1000).toFixed(1)}s`;
    crawlMetaTimestamp.textContent = new Date(data.timestamp).toLocaleString();

    const detected = data.aggregate.detectedPages || data.aggregate.totalPages;
    crawlStatPages.textContent = `${data.aggregate.totalPages} / ${detected}`;
    
    let desc = `${data.aggregate.completedPages} completed / ${data.aggregate.failedPages} failed`;
    crawlStatPagesDesc.textContent = desc;

    const skipsContainer = document.getElementById('crawlStatPagesSkips');
    if (skipsContainer) {
      skipsContainer.innerHTML = '';
      const skips = [];
      if (data.aggregate.duplicateCount > 0) {
        skips.push(`<span class="skip-badge" title="These pages redirect to URLs that were already audited during this scan. They were skipped to prevent duplicate records."><i class="fa-solid fa-copy"></i> ${data.aggregate.duplicateCount} duplicate${data.aggregate.duplicateCount > 1 ? 's' : ''}</span>`);
      }
      if (data.aggregate.externalRedirectCount > 0) {
        skips.push(`<span class="skip-badge" title="These pages redirect to external domains and subdomains. They were skipped for security and compliance accuracy."><i class="fa-solid fa-arrow-up-right-from-square"></i> ${data.aggregate.externalRedirectCount} external${data.aggregate.externalRedirectCount > 1 ? 's' : ''}</span>`);
      }
      if (data.aggregate.unprocessedCount > 0) {
        skips.push(`<span class="skip-badge" title="These pages were discovered but not scanned because the crawl was stopped, reached the page limit, or timed out."><i class="fa-solid fa-clock"></i> ${data.aggregate.unprocessedCount} unprocessed</span>`);
      }
      if (skips.length > 0) {
        skipsContainer.innerHTML = skips.join('');
        skipsContainer.classList.remove('hidden');
      } else {
        skipsContainer.classList.add('hidden');
      }
    }
    
    crawlStatCompliant.textContent = data.aggregate.compliantPages;
    crawlStatCompliantDesc.textContent = `out of ${data.aggregate.completedPages} pages`;

    const uniqueViolations = data.aggregate.topViolations ? data.aggregate.topViolations.length : 0;
    let totalViolations = 0;
    if (data.aggregate.topViolations) {
      totalViolations = data.aggregate.topViolations.reduce((sum, v) => sum + v.pageCount, 0);
    }
    crawlStatIssues.innerHTML = `${uniqueViolations} <span style="font-size: 1.3rem; color: var(--text-muted); font-weight: 400; margin: 0 4px;">/</span> ${totalViolations}`;
    crawlStatIssuesDesc.textContent = 'Unique issues / Total instances';

    topIssuesList.innerHTML = '';
    if (data.aggregate.topViolations && data.aggregate.topViolations.length > 0) {
      data.aggregate.topViolations.forEach(v => {
        const item = document.createElement('div');
        item.className = 'top-issue-item clickable-issue';
        item.setAttribute('data-type', v.type);
        item.innerHTML = `
          <div class="top-issue-info">
            <span class="top-issue-title">${escapeHtml(v.type)}</span>
            <span class="top-issue-desc">${escapeHtml(v.message)}</span>
          </div>
          <span class="top-issue-badge">${v.pageCount} page${v.pageCount > 1 ? 's' : ''}</span>
        `;
        item.addEventListener('click', () => {
          if (activeViolationFilter === v.type) {
            activeViolationFilter = null;
          } else {
            activeViolationFilter = v.type;
          }
          renderPagesTable(activeCrawlFilter);
        });
        topIssuesList.appendChild(item);
      });
    } else {
      topIssuesList.innerHTML = '<div class="center text-muted" style="padding: 2rem;">No GDPR violations detected on this site.</div>';
    }

    activeCrawlFilter = 'all';
    activeViolationFilter = null;

    const hasWarnings = data.pages.some(p => p.status === 'completed' && p.result?.compliant && p.result.warnings && p.result.warnings.length > 0);
    const filterBtnWarning = document.getElementById('filterBtnWarning');
    if (filterBtnWarning) {
      if (hasWarnings) {
        filterBtnWarning.classList.remove('hidden');
      } else {
        filterBtnWarning.classList.add('hidden');
      }
    }

    document.querySelectorAll('#tableFilters .filter-btn').forEach(btn => {
      if (btn.getAttribute('data-filter') === 'all') btn.classList.add('active');
      else btn.classList.remove('active');
    });
    renderPagesTable('all');

    // Reset view toggle to Table View by default
    if (crawlViewTableBtn && crawlViewGraphBtn) {
      crawlViewTableBtn.classList.add('active');
      crawlViewGraphBtn.classList.remove('active');
      crawlDetailsLayout.classList.remove('hidden');
      crawlGraphContainer.classList.add('hidden');
    }
    
    // Prepare the crawl graph data structure
    prepareCrawlGraph(data);
  }

  function renderPagesTable(filter) {
    if (!crawlResults) return;
    pagesTableBody.innerHTML = '';

    // Update active class on top-issue-items
    document.querySelectorAll('#topIssuesList .top-issue-item').forEach(el => {
      if (activeViolationFilter && el.getAttribute('data-type') === activeViolationFilter) {
        el.classList.add('active');
      } else {
        el.classList.remove('active');
      }
    });

    // Update filter badge
    const badge = document.getElementById('violationFilterBadge');
    const nameEl = document.getElementById('violationFilterName');
    if (badge && nameEl) {
      if (activeViolationFilter) {
        nameEl.textContent = activeViolationFilter;
        badge.classList.remove('hidden');
      } else {
        badge.classList.add('hidden');
      }
    }

    let pages = crawlResults.pages;
    if (filter === 'compliant') {
      pages = pages.filter(p => p.status === 'completed' && p.result?.compliant && (!p.result.warnings || p.result.warnings.length === 0));
    } else if (filter === 'warning') {
      pages = pages.filter(p => p.status === 'completed' && p.result?.compliant && p.result.warnings && p.result.warnings.length > 0);
    } else if (filter === 'non-compliant') {
      pages = pages.filter(p => p.status === 'completed' && !p.result?.compliant);
    } else if (filter === 'failed') {
      pages = pages.filter(p => p.status === 'failed');
    }

    if (activeViolationFilter) {
      pages = pages.filter(p => p.status === 'completed' && p.result?.violations && p.result.violations.some(v => v.type === activeViolationFilter));
    }

    if (pages.length === 0) {
      pagesTableBody.innerHTML = `<tr><td colspan="6" class="center text-muted" style="padding: 2rem;">No pages match the selected filter.</td></tr>`;
      return;
    }

    pages.forEach((p) => {
      const tr = document.createElement('tr');

      let statusIcon = '';
      if (p.status === 'failed') {
        statusIcon = '<span class="text-danger" style="display:inline-flex; align-items:center; gap:6px; font-size:0.85rem;"><i class="fa-solid fa-triangle-exclamation"></i> Failed</span>';
      } else {
        if (p.result.violations && p.result.violations.length > 0) {
          statusIcon = '<span class="text-danger" style="display:inline-flex; align-items:center; gap:6px; font-size:0.85rem;"><i class="fa-solid fa-circle-xmark"></i> Non-compliant</span>';
        } else if (p.result.warnings && p.result.warnings.length > 0) {
          statusIcon = '<span class="text-warning" style="display:inline-flex; align-items:center; gap:6px; font-size:0.85rem;"><i class="fa-solid fa-circle-exclamation"></i> Warnings</span>';
        } else {
          statusIcon = '<span class="text-success" style="display:inline-flex; align-items:center; gap:6px; font-size:0.85rem;"><i class="fa-solid fa-circle-check"></i> Compliant</span>';
        }
      }

      let displayPathOrig = getDisplayPath(p.url);
      let displayPathFinal = getDisplayPath(p.resolvedUrl || p.url);
      let displayPath = '';

      if (p.redirected && p.resolvedUrl && displayPathOrig !== displayPathFinal) {
        displayPath = `<span class="text-muted" title="${escapeHtml(p.url)}">${escapeHtml(displayPathOrig)}</span> <i class="fa-solid fa-arrow-right text-muted" style="margin: 0 4px; font-size: 0.75rem;"></i> <span title="${escapeHtml(p.resolvedUrl)}">${escapeHtml(displayPathFinal)}</span>`;
      } else {
        displayPath = `<span title="${escapeHtml(p.resolvedUrl || p.url)}">${escapeHtml(displayPathFinal)}</span>`;
      }

      const violationsCount = p.status === 'completed' ? (p.result.violations ? p.result.violations.length : 0) : '—';
      const cookiesCount = p.status === 'completed' ? (
        p.result.cookies
          ? p.result.cookies.filter(c => 
              c.category === 'Marketing/Advertising' || 
              c.category === 'Analytics' || 
              c.category === 'Unknown' || 
              (c.securityIssues && c.securityIssues.length > 0)
            ).length
          : 0
      ) : '—';
      const requestsCount = p.status === 'completed' ? (p.result.summary ? p.result.summary.thirdPartyRequests : 0) : '—';

      const trIndex = crawlResults.pages.indexOf(p);
      const actionButton = p.status === 'completed'
        ? `<button class="view-btn" data-index="${trIndex}"><i class="fa-solid fa-eye"></i> View</button>`
        : `<span class="text-muted" style="font-size: 0.8rem;">—</span>`;

      tr.innerHTML = `
        <td class="td-status" style="text-align: left; padding-left: 1.5rem;">${statusIcon}</td>
        <td class="td-url">${displayPath}</td>
        <td>${violationsCount}</td>
        <td>${cookiesCount}</td>
        <td>${requestsCount}</td>
        <td>${actionButton}</td>
      `;
      pagesTableBody.appendChild(tr);
    });
  }

  window.drillIntoPage = function(pageIndex) {
    try {
      if (!crawlResults || !crawlResults.pages) {
        console.error('drillIntoPage error: crawlResults or crawlResults.pages is missing');
        return;
      }
      const pageData = crawlResults.pages[pageIndex];
      if (!pageData) {
        console.error('drillIntoPage error: no page data found for index', pageIndex);
        return;
      }
      if (pageData.status !== 'completed') {
        console.warn('drillIntoPage warning: page scan status is not completed:', pageData.status);
        return;
      }

      // Hide crawl overview
      crawlOverviewSection.classList.add('hidden');
      stopGraphAnimation();

      // Show dashboard
      dashboardSection.classList.remove('hidden');

      // Show breadcrumb
      crawlBreadcrumb.style.display = 'flex';
      breadcrumbPageUrl.textContent = pageData.url;

      // Render detail dashboard
      renderDashboard(pageData.result);
      dashboardSection.scrollIntoView({ behavior: 'smooth' });
    } catch (err) {
      console.error('Error in drillIntoPage:', err);
    }
  };

  function backToOverview() {
    dashboardSection.classList.add('hidden');
    crawlBreadcrumb.style.display = 'none';
    crawlOverviewSection.classList.remove('hidden');
    crawlOverviewSection.scrollIntoView({ behavior: 'smooth' });
    
    // Resume visual sitemap ticker if graph tab was active
    if (crawlViewGraphBtn && crawlViewGraphBtn.classList.contains('active')) {
      resizeGraphCanvas();
      resetGraphView();
      reheatGraph();
    }
  }

  backToOverviewBtn.addEventListener('click', backToOverview);

  function cancelCrawl() {
    if (crawlAbortController) {
      crawlAbortController.abort();
    }
    crawlProgressSection.classList.add('hidden');
    document.querySelector('.hero-section').style.display = 'block';
  }

  cancelCrawlBtn.addEventListener('click', cancelCrawl);

  newCrawlScanBtn.addEventListener('click', () => {
    crawlOverviewSection.classList.add('hidden');
    stopGraphAnimation();
    document.querySelector('.hero-section').style.display = 'block';
    
    const newRelativePathQuery = window.location.pathname;
    window.history.pushState(null, '', newRelativePathQuery);
    
    targetUrlInput.value = '';
    targetUrlInput.focus();
  });

  tableFilters.addEventListener('click', (e) => {
    if (!e.target.classList.contains('filter-btn')) return;
    
    document.querySelectorAll('#tableFilters .filter-btn').forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    
    activeCrawlFilter = e.target.getAttribute('data-filter');
    renderPagesTable(activeCrawlFilter);
  });

  const clearViolationFilterBtn = document.getElementById('clearViolationFilterBtn');
  if (clearViolationFilterBtn) {
    clearViolationFilterBtn.addEventListener('click', () => {
      activeViolationFilter = null;
      renderPagesTable(activeCrawlFilter);
    });
  }

  pagesTableBody.addEventListener('click', (e) => {
    try {
      const viewBtn = e.target.closest('.view-btn');
      if (viewBtn) {
        const pageIndex = parseInt(viewBtn.getAttribute('data-index'), 10);
        if (!isNaN(pageIndex)) {
          window.drillIntoPage(pageIndex);
        }
      }
    } catch (err) {
      console.error('Error in pagesTableBody click handler:', err);
    }
  });

  
  // Tab Switching
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabId = btn.getAttribute('data-tab');
      
      tabButtons.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.add('hidden'));
      
      btn.classList.add('active');
      document.getElementById(tabId).classList.remove('hidden');
    });
  });

  // Core Audit Scan Executor
  async function runAuditScan(url) {
    // Standardize URL input value
    targetUrlInput.value = url;
    
    const authUsername = authUsernameInput.value.trim();
    const authPassword = authPasswordInput.value.trim();
    const customHeaderName = customHeaderNameInput.value.trim();
    const customHeaderValue = customHeaderValueInput.value.trim();
    const apiKey = credentialField.value.trim();

    // Update address bar with URL parameter for shareability
    const searchParams = new URLSearchParams(window.location.search);
    searchParams.set('url', url);

    if (customHeaderName) searchParams.set('hdr_name', customHeaderName);
    else searchParams.delete('hdr_name');

    if (customHeaderValue) searchParams.set('hdr_val', customHeaderValue);
    else searchParams.delete('hdr_val');

    const newRelativePathQuery = window.location.pathname + '?' + searchParams.toString();
    window.history.pushState(null, '', newRelativePathQuery);

    startScanLoading();
    
    try {
      const response = await fetch('/api/scan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(apiKey ? { 'x-api-key': apiKey } : {})
        },
        body: JSON.stringify({ 
          url,
          authUsername,
          authPassword,
          customHeaderName,
          customHeaderValue
        })
      });
      
      let errorMsg = 'The audit scan failed. Please check that the website is online and publicly reachable.';
      let errorCategory = null;
      try {
        const data = await response.json();
        if (response.ok && data.success) {
          currentScanData = data;
          try {
            renderDashboard(data);
          } catch (e) {
            console.error('renderDashboard error:', e);
          }
          showDashboard();
          return;
        }
        errorMsg = data.error || errorMsg;
        errorCategory = data.category || null;
      } catch (jsonErr) {
        if (response.status === 429) {
          errorMsg = 'Too many audits have been requested from your IP address. Please wait a few minutes before trying again.';
          errorCategory = 'rate_limit';
        } else if (response.status === 503) {
          errorMsg = 'The server is currently busy processing audits for other websites. Please wait a few seconds and try again.';
          errorCategory = 'busy';
        } else if (response.status === 403 || response.status === 401) {
          errorMsg = 'Access denied. This server\'s scan API is restricted to authorized requests.';
          errorCategory = 'access_denied';
        } else if (response.status === 400) {
          errorCategory = 'bad_input';
        }
      }
      if (errorCategory) {
        showCategorizedError(errorCategory, errorMsg);
      } else {
        showError(errorMsg);
      }
    } catch (err) {
      showError('Could not communicate with the scanner backend. Please check your network connection.');
    }
  }

  // URL Sanitization and Validation (frontend mirror of server validation)
  function cleanAndValidateUrl(str) {
    if (!str) return { ok: false, category: 'empty', error: 'Please enter a URL to audit (e.g., yourwebsite.com or yourwebsite.com/blog).' };

    const raw = String(str).trim();
    if (!raw) return { ok: false, category: 'empty', error: 'Please enter a URL to audit (e.g., yourwebsite.com or yourwebsite.com/blog).' };

    if (/[\x00-\x1f\x7f]/.test(raw)) {
      return { ok: false, category: 'control_chars', error: 'The URL contains invalid control characters. Please remove any newlines, tabs, or non-printable characters.' };
    }

    let parsed;
    try {
      let candidate = raw;
      if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(raw)) {
        if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(raw)) {
          candidate = raw;
        } else {
          candidate = 'https://' + raw;
        }
      }
      const portMatch = raw.match(/:\/\/[^/?#]+:(\d+)/);
      if (portMatch) {
        const port = parseInt(portMatch[1], 10);
        if (port < 1 || port > 65535) {
          return { ok: false, category: 'bad_port', error: 'The URL contains an invalid port number. Ports must be between 1 and 65535.' };
        }
      }
      parsed = new URL(candidate);
    } catch (e) {
      return { ok: false, category: 'invalid_url', error: 'The URL could not be parsed. Please verify the format (e.g., yourwebsite.com/path).' };
    }

    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { ok: false, category: 'bad_protocol', error: 'Only HTTP and HTTPS URLs are supported. Schemes like file://, javascript:, and data: are not permitted for security reasons.' };
    }

    if (parsed.username || parsed.password) {
      return { ok: false, category: 'userinfo', error: 'URLs with embedded credentials (https://user:pass@…) are not allowed. Use the Basic Auth fields in the Advanced panel below instead.' };
    }

    if (parsed.port !== '' && (parsed.port < 1 || parsed.port > 65535)) {
      return { ok: false, category: 'bad_port', error: 'The URL contains an invalid port number. Ports must be between 1 and 65535.' };
    }

    const hostname = parsed.hostname;
    if (!hostname) {
      return { ok: false, category: 'bad_hostname', error: 'The URL is missing a hostname. Use a public domain name (e.g., yourwebsite.com).' };
    }

    const isLocalhost = /^localhost$/.test(hostname);
    const isIpv4Literal = /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname);
    const isIpv6Literal = /^[0-9a-fA-F:]+$/.test(hostname) && hostname.includes(':');
    const isFqdn = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/.test(hostname);

    if (!isFqdn && !isLocalhost && !isIpv4Literal && !isIpv6Literal) {
      return { ok: false, category: 'bad_hostname', error: 'The URL\'s hostname is not valid. Use a public domain name (e.g., yourwebsite.com), a localhost address, or a numeric IP.' };
    }

    const canonical = `${parsed.protocol}//${parsed.host}${parsed.pathname}${parsed.search}`;
    return { ok: true, url: canonical, hostname: hostname };
  }

  // Form Submit (Audit Trigger)
  scanForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const rawInput = targetUrlInput.value;
    const result = cleanAndValidateUrl(rawInput);
    if (!result.ok) {
      showCategorizedError(result.category, result.error);
      return;
    }

    targetUrlInput.value = result.url;
    if (scanMode === 'crawl') {
      runCrawlScan(result.url);
    } else {
      runAuditScan(result.url);
    }
  });

  retryBtn.addEventListener('click', () => {
    errorSection.classList.add('hidden');
    const savedVal = sessionStorage.getItem('clearload_access_val') || '';
    scanForm.reset();
    if (savedVal) {
      credentialField.value = savedVal;
    }
    // Clear URL query parameters on retry
    const newRelativePathQuery = window.location.pathname;
    window.history.pushState(null, '', newRelativePathQuery);
    targetUrlInput.focus();
  });

  // --- EXPORT & REPORTING FEATURES ---
  const exportBtn = document.getElementById('exportBtn');
  const exportDropdown = document.getElementById('exportDropdown');
  const exportPdfBtn = document.getElementById('exportPdfBtn');
  const exportCookiesCsvBtn = document.getElementById('exportCookiesCsvBtn');
  const exportConnectionsCsvBtn = document.getElementById('exportConnectionsCsvBtn');
  const exportDiagnosticsCsvBtn = document.getElementById('exportDiagnosticsCsvBtn');

  const crawlExportBtn = document.getElementById('crawlExportBtn');
  const crawlExportDropdown = document.getElementById('crawlExportDropdown');
  const crawlExportPdfBtn = document.getElementById('crawlExportPdfBtn');
  const crawlExportPagesCsvBtn = document.getElementById('crawlExportPagesCsvBtn');

  const printReportContainer = document.getElementById('printReport');

  if (exportBtn && exportDropdown) {
    exportBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      exportDropdown.classList.toggle('hidden');
      const arrow = exportBtn.querySelector('.dropdown-arrow');
      if (arrow) {
        if (exportDropdown.classList.contains('hidden')) {
          arrow.style.transform = 'rotate(0deg)';
        } else {
          arrow.style.transform = 'rotate(180deg)';
        }
      }
    });

    document.addEventListener('click', () => {
      exportDropdown.classList.add('hidden');
      const arrow = exportBtn.querySelector('.dropdown-arrow');
      if (arrow) arrow.style.transform = 'rotate(0deg)';
    });
  }

  if (crawlExportBtn && crawlExportDropdown) {
    crawlExportBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      crawlExportDropdown.classList.toggle('hidden');
      const arrow = crawlExportBtn.querySelector('.dropdown-arrow');
      if (arrow) {
        if (crawlExportDropdown.classList.contains('hidden')) {
          arrow.style.transform = 'rotate(0deg)';
        } else {
          arrow.style.transform = 'rotate(180deg)';
        }
      }
    });

    document.addEventListener('click', () => {
      crawlExportDropdown.classList.add('hidden');
      const arrow = crawlExportBtn.querySelector('.dropdown-arrow');
      if (arrow) arrow.style.transform = 'rotate(0deg)';
    });
  }

  // Helper: CSV escape
  function escapeCsvField(val) {
    if (val === null || val === undefined) return '';
    let str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
      str = str.replace(/"/g, '""');
      return `"${str}"`;
    }
    return str;
  }

  // Helper: CSV download
  function downloadCSV(csvContent, filename) {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }

  // Export PDF Report handler
  if (exportPdfBtn) {
    exportPdfBtn.addEventListener('click', () => {
      if (!currentScanData) {
        alert('No scan data available to export. Please run a scan first.');
        return;
      }
      try {
        const reportHtml = generatePrintableReport(currentScanData);
        printReportContainer.innerHTML = reportHtml;
        window.print();
        // Clear after printing to keep the DOM clean
        setTimeout(() => {
          printReportContainer.innerHTML = '';
        }, 1000);
      } catch (err) {
        console.error('Error generating print report:', err);
        alert('Could not generate the print report. Please try again.');
      }
    });
  }

  // Export Cookies CSV handler
  if (exportCookiesCsvBtn) {
    exportCookiesCsvBtn.addEventListener('click', () => {
      if (!currentScanData) {
        alert('No scan data available to export.');
        return;
      }
      exportCookiesCsv(currentScanData);
    });
  }

  // Export Connections CSV handler
  if (exportConnectionsCsvBtn) {
    exportConnectionsCsvBtn.addEventListener('click', () => {
      if (!currentScanData) {
        alert('No scan data available to export.');
        return;
      }
      exportConnectionsCsv(currentScanData);
    });
  }

  // Export Diagnostics CSV handler
  if (exportDiagnosticsCsvBtn) {
    exportDiagnosticsCsvBtn.addEventListener('click', () => {
      if (!currentScanData) {
        alert('No scan data available to export.');
        return;
      }
      exportDiagnosticsCsv(currentScanData);
    });
  }

  // Crawl Export PDF Report handler
  if (crawlExportPdfBtn) {
    crawlExportPdfBtn.addEventListener('click', () => {
      if (!crawlResults) {
        alert('No crawl data available to export.');
        return;
      }
      try {
        const reportHtml = generatePrintableCrawlReport(crawlResults);
        printReportContainer.innerHTML = reportHtml;
        window.print();
        setTimeout(() => {
          printReportContainer.innerHTML = '';
        }, 1000);
      } catch (err) {
        console.error('Error generating print crawl report:', err);
        alert('Could not generate the print report.');
      }
    });
  }

  // Crawl Export Pages CSV handler
  if (crawlExportPagesCsvBtn) {
    crawlExportPagesCsvBtn.addEventListener('click', () => {
      if (!crawlResults) {
        alert('No crawl data available to export.');
        return;
      }
      exportCrawlPagesCsv(crawlResults);
    });
  }

  function exportCookiesCsv(data) {
    const cookies = (data.cookies || []).map(c => ({ ...c, isCookie: true }));
    const storage = (data.storage || []).map(s => ({ ...s, isCookie: false }));
    const allItems = [...cookies, ...storage];

    const headers = ['Name', 'Domain', 'Type', 'Category', 'Expiration', 'HttpOnly', 'Secure', 'SameSite', 'Security Issues', 'Value'];
    const rows = [headers];

    allItems.forEach(item => {
      const typeLabel = item.isCookie ? 'Cookie' : (item.storageType === 'LocalStorage' ? 'LocalStorage' : 'SessionStorage');
      let expiresText = 'N/A';
      if (item.isCookie) {
        expiresText = item.session ? 'Session' : formatDate(item.expires);
      }
      const issues = item.securityIssues ? item.securityIssues.join('; ') : '';

      rows.push([
        item.name,
        item.domain,
        typeLabel,
        item.category,
        expiresText,
        item.isCookie ? (item.httpOnly ? 'TRUE' : 'FALSE') : 'N/A',
        item.isCookie ? (item.secure ? 'TRUE' : 'FALSE') : 'N/A',
        item.isCookie ? item.sameSite : 'N/A',
        issues,
        item.value !== undefined && item.value !== null ? item.value : ''
      ]);
    });

    const csvContent = rows.map(r => r.map(escapeCsvField).join(',')).join('\n');
    const filename = `clearload_cookies_${data.domain}.csv`;
    downloadCSV(csvContent, filename);
  }

  function exportConnectionsCsv(data) {
    const connections = data.connections || [];
    const headers = ['Hostname', 'Classification', 'Request URL', 'Resource Type', 'Method'];
    const rows = [headers];

    connections.forEach(conn => {
      const classification = conn.isTracker ? 'Third-Party Tracker' : (conn.isThirdParty ? 'Third-Party Connection' : 'First-Party');
      rows.push([
        conn.host,
        classification,
        conn.url,
        conn.resourceType,
        conn.method
      ]);
    });

    const csvContent = rows.map(r => r.map(escapeCsvField).join(',')).join('\n');
    const filename = `clearload_connections_${data.domain}.csv`;
    downloadCSV(csvContent, filename);
  }

  function exportDiagnosticsCsv(data) {
    const { chapters, groups, resolveChapterStatus } = getDiagnosticsChapters(data);
    const headers = ['Group', 'Diagnostic Chapter', 'Articles', 'Status', 'Risk Elaboration', 'Finding / Check Item', 'Finding Type', 'Finding Details', 'Recommendations'];
    const rows = [headers];

    groups.forEach(group => {
      const chapterMap = {};
      chapters.forEach(ch => { chapterMap[ch.id] = ch; });

      group.chapterIds.forEach(id => {
        const ch = chapterMap[id];
        if (!ch) return;

        const items = ch.getItems();
        const status = resolveChapterStatus(ch, items);
        const recs = ch.getRecommendations(items).join('; ');
        
        let statusLabel = 'Compliant';
        if (status === 'fail') statusLabel = 'Non-compliant';
        else if (status === 'warn') statusLabel = 'Warning';

        if (items.length > 0) {
          items.forEach(item => {
            const name = ch.getItemName ? ch.getItemName(item) : (item.name || item.host || 'Item');
            const details = ch.getItemDetails ? ch.getItemDetails(item) : (item.details || item.url || '');
            let typeLabel = 'Warning';
            if (item.isViolation) typeLabel = 'Violation';
            else if (item.isInfo) typeLabel = 'Info';

            rows.push([
              group.name,
              ch.title,
              ch.articles.join('; '),
              statusLabel,
              ch.riskElaboration,
              name,
              typeLabel,
              details,
              recs
            ]);
          });
        } else {
          rows.push([
            group.name,
            ch.title,
            ch.articles.join('; '),
            statusLabel,
            ch.riskElaboration,
            'No issues detected',
            'N/A',
            'All checks passed successfully.',
            recs
          ]);
        }
      });
    });

    const csvContent = rows.map(r => r.map(escapeCsvField).join(',')).join('\n');
    const filename = `clearload_compliance_action_items_${data.domain}.csv`;
    downloadCSV(csvContent, filename);
  }

  function exportCrawlPagesCsv(data) {
    if (!data || !data.pages) return;
    const headers = [
      'URL', 
      'Status', 
      'Crawl Depth', 
      'GDPR Compliance', 
      'Marketing Cookies', 
      'Analytics Cookies', 
      'Outbound Trackers', 
      'Third-Party Connections', 
      'Errors'
    ];
    const rows = [headers];

    data.pages.forEach(p => {
      let complianceText = 'N/A';
      let marketingCount = 0;
      let analyticsCount = 0;
      let trackerCount = 0;
      let otherConnCount = 0;

      if (p.status === 'completed' && p.result) {
        const hasWarnings = p.result.warnings && p.result.warnings.length > 0;
        if (!p.result.compliant) {
          complianceText = 'Non-compliant';
        } else if (hasWarnings) {
          complianceText = 'Warning';
        } else {
          complianceText = 'Compliant';
        }
        marketingCount = p.result.summary.marketingCookies || 0;
        analyticsCount = p.result.summary.analyticsCookies || 0;
        trackerCount = p.result.summary.trackingRequests || 0;
        const connections = p.result.connections || [];
        otherConnCount = connections.filter(c => c.isThirdParty && !c.isTracker).length;
      } else if (p.status === 'failed') {
        complianceText = 'Scan Failed';
      } else if (p.status === 'skipped') {
        complianceText = 'Skipped';
      }

      rows.push([
        p.url,
        p.status,
        p.depth,
        complianceText,
        marketingCount,
        analyticsCount,
        trackerCount,
        otherConnCount,
        p.error || ''
      ]);
    });

    const csvContent = rows.map(r => r.map(escapeCsvField).join(',')).join('\n');
    let domain = 'site';
    try {
      if (data.rootUrl) domain = new URL(data.rootUrl).hostname;
    } catch (e) {
      domain = 'site';
    }
    const filename = `clearload_site_audit_pages_${domain}.csv`;
    downloadCSV(csvContent, filename);
  }

  function generatePrintableCrawlReport(data) {
    const versionEl = document.getElementById('appVersion');
    const versionStr = versionEl ? versionEl.innerText.trim() : '';
    const formattedBrand = `ClearLoad${versionStr ? ' ' + versionStr : ''}`;
    
    // Header
    let html = `
      <div class="print-header">
        <div class="print-logo">🫧 Clear<strong>Load</strong></div>
        <div class="print-report-title">
          <h2>Site Privacy & Compliance Audit Report</h2>
          <p>Generated on ${new Date().toLocaleString()}</p>
        </div>
      </div>
    `;

    // Metadata Grid
    const formattedDate = data.timestamp ? new Date(data.timestamp).toLocaleString() : new Date().toLocaleString();
    html += `
      <div class="print-meta-grid">
        <div class="print-meta-item"><strong>Root Audited URL:</strong> ${escapeHtml(data.rootUrl)}</div>
        <div class="print-meta-item"><strong>Scan Timestamp:</strong> ${formattedDate}</div>
        <div class="print-meta-item"><strong>Discovery Method:</strong> ${escapeHtml(data.discoveryMethod || 'Auto')}</div>
        <div class="print-meta-item"><strong>Scan Duration:</strong> ${escapeHtml(data.duration || '0.0s')}</div>
      </div>
    `;

    // Stats Grid
    const completedPages = data.pages.filter(p => p.status === 'completed');
    
    const compliantCount = completedPages.filter(p => p.result?.compliant && (!p.result.warnings || p.result.warnings.length === 0)).length;
    const warningCount = completedPages.filter(p => p.result?.compliant && p.result.warnings && p.result.warnings.length > 0).length;
    const nonCompliantCount = completedPages.filter(p => !p.result?.compliant).length;

    html += `
      <div class="print-stats-summary">
        <div class="print-stat-box">
          <div class="print-stat-val">${data.pages.length}</div>
          <div class="print-stat-label">Total Pages</div>
        </div>
        <div class="print-stat-box">
          <div class="print-stat-val" style="color: #15803d;">${compliantCount}</div>
          <div class="print-stat-label">Compliant Pages</div>
        </div>
        <div class="print-stat-box">
          <div class="print-stat-val" style="color: #b45309;">${warningCount}</div>
          <div class="print-stat-label">Warnings</div>
        </div>
        <div class="print-stat-box">
          <div class="print-stat-val" style="color: #b91c1c;">${nonCompliantCount}</div>
          <div class="print-stat-label">Non-Compliant Pages</div>
        </div>
      </div>
    `;

    // Section 1: Top Site Violations
    const violationsMap = {};
    completedPages.forEach(p => {
      if (p.result && p.result.violations) {
        p.result.violations.forEach(v => {
          if (!violationsMap[v.type]) {
            violationsMap[v.type] = { message: v.message, count: 0 };
          }
          violationsMap[v.type].count++;
        });
      }
    });

    const topViolations = Object.entries(violationsMap)
      .map(([type, val]) => ({ type, message: val.message, count: val.count }))
      .sort((a, b) => b.count - a.count);

    html += `<h3 class="print-section-title">Top Site Violations</h3>`;
    if (topViolations.length > 0) {
      html += `<table class="print-table">
        <thead>
          <tr>
            <th>Violation Type</th>
            <th>Description</th>
            <th>Impacted Pages</th>
          </tr>
        </thead>
        <tbody>`;
      topViolations.forEach(v => {
        html += `
          <tr>
            <td style="font-weight: bold; color: #b91c1c;">${escapeHtml(v.type)}</td>
            <td>${escapeHtml(v.message)}</td>
            <td style="font-weight: bold; text-align: center;">${v.count} / ${data.pages.length}</td>
          </tr>
        `;
      });
      html += `</tbody></table>`;
    } else {
      html += `<p style="font-size: 0.85rem; color: #15803d; font-weight: 500;"><i class="fa-solid fa-check"></i> No compliance violations detected across any scanned pages.</p>`;
    }

    // Section 2: Audited Pages Table
    html += `<h3 class="print-section-title" style="page-break-before: always;">Audited Pages List</h3>`;
    if (data.pages.length > 0) {
      html += `
        <table class="print-table">
          <thead>
            <tr>
              <th>Status</th>
              <th>Page Path</th>
              <th>Violations</th>
              <th>Cookies (M / A)</th>
              <th>TP Requests (T / O)</th>
            </tr>
          </thead>
          <tbody>
      `;
      data.pages.forEach(p => {
        let statusBadge = '';
        let violationsText = '—';
        let cookiesText = '—';
        let tpText = '—';

        if (p.status === 'completed' && p.result) {
          const hasWarnings = p.result.warnings && p.result.warnings.length > 0;
          if (!p.result.compliant) {
            statusBadge = `<span class="print-badge-non-compliant" style="padding: 2px 6px; border-radius: 4px; font-size: 0.7rem;">Non-compliant</span>`;
            violationsText = p.result.violations.map(v => v.type).join(', ');
          } else if (hasWarnings) {
            statusBadge = `<span class="print-badge-warning" style="padding: 2px 6px; border-radius: 4px; font-size: 0.7rem;">Warning</span>`;
            violationsText = 'Verify unknown items';
          } else {
            statusBadge = `<span class="print-badge-compliant" style="padding: 2px 6px; border-radius: 4px; font-size: 0.7rem;">Compliant</span>`;
            violationsText = 'None';
          }
          cookiesText = `${p.result.summary.marketingCookies} / ${p.result.summary.analyticsCookies}`;
          const connections = p.result.connections || [];
          const otherThirdPartyCount = connections.filter(c => c.isThirdParty && !c.isTracker).length;
          tpText = `${p.result.summary.trackingRequests} / ${otherThirdPartyCount}`;
        } else if (p.status === 'failed') {
          statusBadge = `<span class="print-badge-non-compliant" style="padding: 2px 6px; border-radius: 4px; font-size: 0.7rem; background: #374151 !important; color: #ffffff !important;">Failed</span>`;
          violationsText = p.error || 'Scan error';
        } else if (p.status === 'skipped') {
          statusBadge = `<span class="print-badge-warning" style="padding: 2px 6px; border-radius: 4px; font-size: 0.7rem; background: #6b7280 !important; color: #ffffff !important;">Skipped</span>`;
          violationsText = p.error || 'Robots.txt disallowed';
        }

        const displayPath = p.url.replace(data.rootUrl, '/');

        html += `
          <tr>
            <td style="text-align: center;">${statusBadge}</td>
            <td style="font-weight: 500; font-size: 0.8rem; word-break: break-all;">${escapeHtml(displayPath)}</td>
            <td style="font-size: 0.75rem;">${escapeHtml(violationsText)}</td>
            <td style="text-align: center; font-size: 0.8rem;">${cookiesText}</td>
            <td style="text-align: center; font-size: 0.8rem;">${tpText}</td>
          </tr>
        `;
      });
      html += `</tbody></table>`;
    }

    // Disclaimer
    html += `
      <div class="print-disclaimer">
        <strong>Disclaimer & Liability Notice:</strong> ClearLoad is a technical diagnostic tool designed for website administrators, developers, and compliance officers. The information provided in this report, including compliance gradings and diagnostic evaluations, represents a technical assessment of the page on initial load prior to consent. This report does not constitute legal advice, carries no warranties of any kind (express or implied), and all findings must be verified independently by qualified legal experts. ClearLoad and its maintainers assume no liability for regulatory compliance, audit accuracy, or actions taken based on these findings.
      </div>
      <div class="print-app-footer">
        <div>
          <strong>${escapeHtml(formattedBrand)}</strong> &bull; Privacy & Cookie Security Auditor
        </div>
        <div>
          Copyright &copy; 2026 nichu42 and contributors &bull; Licensed under AGPL-3.0 &bull; github.com/nichu42/clearload
        </div>
      </div>
    `;

    return html;
  }

  function generatePrintableReport(data) {
    const { chapters, groups, resolveChapterStatus } = getDiagnosticsChapters(data);
    
    // Header
    let html = `
      <div class="print-header">
        <div class="print-logo">🫧 Clear<strong>Load</strong></div>
        <div class="print-report-title">
          <h2>Privacy & Compliance Audit Report</h2>
          <p>Generated on ${new Date().toLocaleString()}</p>
        </div>
      </div>
    `;

    // Metadata Grid
    const formattedDate = new Date(data.timestamp).toLocaleString();
    html += `
      <div class="print-meta-grid">
        <div class="print-meta-item"><strong>Audited URL:</strong> ${escapeHtml(data.url)}</div>
        <div class="print-meta-item"><strong>Scan Timestamp:</strong> ${formattedDate}</div>
        <div class="print-meta-item"><strong>Protocol & Port:</strong> ${data.url.toLowerCase().startsWith('https://') ? 'HTTPS (Port 443)' : 'HTTP (Port 80)'}</div>
        <div class="print-meta-item"><strong>Redirected:</strong> ${data.redirected ? `Yes (from ${escapeHtml(data.domain)})` : 'No'}</div>
      </div>
    `;

    // Compliance Status Banner
    let bannerClass = 'compliant';
    let bannerIcon = 'fa-circle-check';
    let bannerText = 'COMPLIANT';
    let bannerDesc = 'This website meets all audited GDPR & ePrivacy compliance standards.';
    const hasWarnings = data.warnings && data.warnings.length > 0;

    if (!data.compliant) {
      bannerClass = 'non-compliant';
      bannerIcon = 'fa-circle-xmark';
      bannerText = 'NON-COMPLIANT';
      const reasons = [];
      if (data.summary.marketingCookies > 0) reasons.push('marketing cookies');
      if (data.summary.analyticsCookies > 0) reasons.push('analytics cookies');
      if (data.summary.trackingRequests > 0) reasons.push('ad trackers');
      const otherThirdPartyCount = data.connections.filter(r => r.isThirdParty && !r.isTracker).length;
      if (otherThirdPartyCount > 0) reasons.push('third-party hosts');
      bannerDesc = `GDPR risks detected: ${reasons.join(', ')}. Action required to secure compliance.`;
    } else if (hasWarnings) {
      bannerClass = 'warning';
      bannerIcon = 'fa-circle-question';
      bannerText = 'UNKNOWN / WARNINGS';
      bannerDesc = 'Some items require manual audit. Verify unknown cookies/storage keys and secure cookie flags to confirm compliance.';
    }

    html += `
      <div class="print-status-banner ${bannerClass}">
        <i class="fa-solid ${bannerIcon} print-status-icon"></i>
        <div class="print-status-text">
          <h3>GDPR Compliance Status: ${bannerText}</h3>
          <p>${escapeHtml(bannerDesc)}</p>
        </div>
      </div>
    `;

    // Statistics Summary Row
    const totalCookiesAndStorage = data.summary.totalCookies + (data.summary.totalStorage || 0);
    html += `
      <div class="print-stats-summary">
        <div class="print-stat-box">
          <div class="print-stat-val">${totalCookiesAndStorage}</div>
          <div class="print-stat-label">Cookies & Storage</div>
        </div>
        <div class="print-stat-box">
          <div class="print-stat-val">${data.summary.totalRequests}</div>
          <div class="print-stat-label">External Connections</div>
        </div>
        <div class="print-stat-box">
          <div class="print-stat-val">${data.summary.trackingRequests || 0}</div>
          <div class="print-stat-label">Trackers Blocked</div>
        </div>
        <div class="print-stat-box">
          <div class="print-stat-val">${data.compliant ? 'Pass' : 'Fail'}</div>
          <div class="print-stat-label">Overall Audit</div>
        </div>
      </div>
    `;

    // Section 1: Diagnostics
    html += `<h3 class="print-section-title">Compliance Diagnostics</h3>`;

    groups.forEach(group => {
      html += `<h4 style="margin: 1.5rem 0 0.75rem 0; color: #502379; text-transform: uppercase; font-size: 0.9rem;">${group.name}</h4>`;
      
      const chapterMap = {};
      chapters.forEach(ch => { chapterMap[ch.id] = ch; });

      group.chapterIds.forEach(id => {
        const ch = chapterMap[id];
        if (!ch) return;

        const items = ch.getItems();
        const status = resolveChapterStatus(ch, items);

        let badgeText = 'Compliant';
        let badgeClass = 'print-badge-compliant';
        if (status === 'fail') {
          badgeText = 'Non-compliant';
          badgeClass = 'print-badge-non-compliant';
        } else if (status === 'warn') {
          badgeText = 'Warning';
          badgeClass = 'print-badge-warning';
        }

        html += `
          <div class="print-chapter-card">
            <div class="print-chapter-header">
              <h5 class="print-chapter-title">${ch.title} (${ch.articles.join(', ')})</h5>
              <span class="print-chapter-badge ${badgeClass}">${badgeText}</span>
            </div>
            <p class="print-chapter-desc">${escapeHtml(ch.desc)}</p>
            <p style="font-size: 0.8rem; color: #444444; margin-bottom: 0.75rem;"><strong>Risk:</strong> ${escapeHtml(ch.riskElaboration)}</p>
        `;

        // Audit details / findings
        if (items.length > 0) {
          html += `<div class="print-chapter-items-title">Detected Items / Findings:</div><ul class="print-chapter-items">`;
          items.forEach(item => {
            const name = ch.getItemName ? ch.getItemName(item) : (item.name || item.host || 'Item');
            const details = ch.getItemDetails ? ch.getItemDetails(item) : (item.details || item.url || '');
            let issueType = '';
            if (item.isViolation) issueType = ' <span style="color: #b91c1c; font-weight: bold;">(Violation)</span>';
            else if (item.isInfo) issueType = ' <span style="color: #15803d; font-weight: bold;">(Info)</span>';
            else issueType = ' <span style="color: #b45309; font-weight: bold;">(Warning)</span>';

            html += `<li><strong>${escapeHtml(name)}</strong>${issueType} — ${escapeHtml(details)}</li>`;
          });
          html += `</ul>`;
        } else {
          html += `<p style="font-size: 0.8rem; color: #15803d; font-weight: 500; margin: 0.5rem 0 0 0;"><i class="fa-solid fa-check"></i> No issues found in this chapter.</p>`;
        }

        // Recommendations
        const recs = ch.getRecommendations(items);
        if (recs && recs.length > 0) {
          html += `<div class="print-chapter-recs-title">Recommendations:</div><ul class="print-chapter-recs">`;
          recs.forEach(rec => {
            html += `<li>${rec}</li>`;
          });
          html += `</ul>`;
        }

        html += `</div>`;
      });
    });

    // Section 2: Cookies & Local Storage Table
    html += `<h3 class="print-section-title" style="page-break-before: always;">Cookie & Storage Audit</h3>`;
    const cookies = (data.cookies || []).map(c => ({ ...c, isCookie: true }));
    const storage = (data.storage || []).map(s => ({ ...s, isCookie: false }));
    const allItems = [...cookies, ...storage];

    if (allItems.length > 0) {
      html += `
        <table class="print-table">
          <thead>
            <tr>
              <th>Key / Name</th>
              <th>Domain</th>
              <th>Type</th>
              <th>Category</th>
              <th>Value</th>
              <th>Expiration</th>
              <th>HttpOnly</th>
              <th>Secure</th>
              <th>SameSite</th>
            </tr>
          </thead>
          <tbody>
      `;
      allItems.forEach(item => {
        const typeLabel = item.isCookie ? 'Cookie' : (item.storageType === 'LocalStorage' ? 'LocalStorage' : 'SessionStorage');
        let expiresText = 'N/A';
        if (item.isCookie) {
          expiresText = item.session ? 'Session' : formatDate(item.expires);
        }
        const rawVal = item.value !== undefined && item.value !== null ? String(item.value) : '';
        const truncatedVal = rawVal.length > 60 ? rawVal.substring(0, 57) + '…' : rawVal;
        const valueCell = rawVal
          ? `<td style="font-family: monospace; font-size: 0.7rem; word-break: break-all;">${escapeHtml(truncatedVal)}</td>`
          : `<td style="color: #888;">—</td>`;
        html += `
          <tr>
            <td style="font-weight: bold;">${escapeHtml(item.name)}</td>
            <td>${escapeHtml(item.domain)}</td>
            <td>${typeLabel}</td>
            <td>${escapeHtml(item.category)}</td>
            ${valueCell}
            <td>${expiresText}</td>
            <td>${item.isCookie ? (item.httpOnly ? 'Yes' : 'No') : '—'}</td>
            <td>${item.isCookie ? (item.secure ? 'Yes' : 'No') : '—'}</td>
            <td>${item.isCookie ? escapeHtml(item.sameSite) : '—'}</td>
          </tr>
        `;
      });
      html += `</tbody></table>`;
    } else {
      html += `<p style="font-size: 0.85rem; font-style: italic;">No cookie or browser storage items detected.</p>`;
    }

    // Section 3: Outbound Connections Table
    html += `<h3 class="print-section-title" style="page-break-before: always;">Outbound Network Connections</h3>`;
    const connections = data.connections || [];
    if (connections.length > 0) {
      html += `
        <table class="print-table">
          <thead>
            <tr>
              <th>Hostname</th>
              <th>Classification</th>
              <th>Request URL</th>
              <th>Type</th>
              <th>Method</th>
            </tr>
          </thead>
          <tbody>
      `;
      connections.forEach(conn => {
        const classification = conn.isTracker ? 'Third-Party Tracker' : (conn.isThirdParty ? 'Third-Party Connection' : 'First-Party');
        html += `
          <tr>
            <td style="font-weight: bold;">${escapeHtml(conn.host)}</td>
            <td>${classification}</td>
            <td style="word-break: break-all; font-family: monospace; font-size: 0.7rem;">${escapeHtml(conn.url)}</td>
            <td style="text-transform: uppercase;">${escapeHtml(conn.resourceType)}</td>
            <td>${escapeHtml(conn.method)}</td>
          </tr>
        `;
      });
      html += `</tbody></table>`;
    } else {
      html += `<p style="font-size: 0.85rem; font-style: italic;">No outbound network connections detected.</p>`;
    }

    // Disclaimer & App Footer info
    const versionEl = document.getElementById('appVersion');
    const versionStr = versionEl ? versionEl.innerText.trim() : '';
    const formattedBrand = `ClearLoad${versionStr ? ' ' + versionStr : ''}`;

    html += `
      <div class="print-disclaimer">
        <strong>Disclaimer & Liability Notice:</strong> ClearLoad is a technical diagnostic tool designed for website administrators, developers, and compliance officers. The information provided in this report, including compliance gradings and diagnostic evaluations, represents a technical assessment of the page on initial load prior to consent. This report does not constitute legal advice, carries no warranties of any kind (express or implied), and all findings must be verified independently by qualified legal experts. ClearLoad and its maintainers assume no liability for regulatory compliance, audit accuracy, or actions taken based on these findings.
      </div>
      <div class="print-app-footer">
        <div>
          <strong>${escapeHtml(formattedBrand)}</strong> &bull; Privacy & Cookie Security Auditor
        </div>
        <div>
          Copyright &copy; 2026 nichu42 and contributors &bull; Licensed under AGPL-3.0 &bull; github.com/nichu42/clearload
        </div>
      </div>
    `;

    return html;
  }

  // Share Button Action (Clipboard Copy)
  const shareBtn = document.getElementById('shareBtn');
  shareBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      
      // Visual feedback: change button text and icon
      const icon = shareBtn.querySelector('i');
      const text = shareBtn.querySelector('span');
      
      const originalIconClass = icon.className;
      const originalText = text.innerText;
      
      icon.className = 'fa-solid fa-check';
      text.innerText = 'Link Copied!';
      shareBtn.classList.add('copied');
      
      setTimeout(() => {
        icon.className = originalIconClass;
        text.innerText = originalText;
        shareBtn.classList.remove('copied');
      }, 2000);
    } catch (err) {
      alert('Could not copy link to clipboard. Please copy the URL from the browser address bar.');
    }
  });

  // Setup live loading animations & steps
  let loadingInterval;
  
  const STEP_NAMES = {
    1: 'Spawning sandboxed browser',
    2: 'HTTPS upgrade check',
    3: 'Cookie security audit',
    4: 'Marketing cookies audit',
    5: 'Analytics cookies audit',
    6: 'Browser storage audit',
    7: 'Outbound trackers scan',
    8: 'Third-party connections scan',
    9: 'Embedded widgets scan'
  };

  function getStepName(stepNum) {
    return STEP_NAMES[stepNum] || '';
  }

  function getLoaderStatusMsg(stepNum) {
    if (stepNum === 1) return 'Initializing isolated Chromium context...';
    if (stepNum === 2) return 'Checking SSL/TLS certificate configuration...';
    if (stepNum === 3) return 'Evaluating cookie HttpOnly/Secure flags...';
    if (stepNum === 4) return 'Analyzing page for pre-consent marketing cookies...';
    if (stepNum === 5) return 'Analyzing page for pre-consent analytics cookies...';
    if (stepNum === 6) return 'Auditing LocalStorage & SessionStorage keys...';
    if (stepNum === 7) return 'Scanning network traffic for tracking scripts...';
    if (stepNum === 8) return 'Identifying third-party network connections...';
    if (stepNum === 9) return 'Detecting embedded third-party iframe widgets...';
    return 'Auditing website privacy compliance...';
  }

  function startScanLoading() {
    // Hide previous UI sections
    dashboardSection.classList.add('hidden');
    errorSection.classList.add('hidden');
    slowScanNotice.classList.add('hidden');
    loaderSection.classList.remove('hidden');
    
    // Disable inputs
    targetUrlInput.disabled = true;
    scanBtn.disabled = true;
    
    // Reset steps
    const stepsCount = 9;
    for (let i = 1; i <= stepsCount; i++) {
      const el = document.getElementById(`step${i}`);
      if (el) {
        el.className = 'step';
        el.innerHTML = i === 1 
          ? `<i class="fa-solid fa-circle-notch fa-spin"></i> ${getStepName(i)}`
          : `<i class="fa-regular fa-circle"></i> ${getStepName(i)}`;
      }
    }
    const step1 = document.getElementById('step1');
    if (step1) step1.classList.add('active');
    
    progressBar.style.width = '5%';
    loaderStatus.innerText = getLoaderStatusMsg(1);
    
    let elapsedSeconds = 0;
    
    loadingInterval = setInterval(() => {
      elapsedSeconds += 0.5;
      
      // Calculate visual percentage up to 92% (stays there until server responds)
      let pct = 5 + (elapsedSeconds * 4.5);
      if (pct > 92) pct = 92;
      progressBar.style.width = `${pct}%`;
      
      // Step triggers based on 1.5 second intervals
      if (elapsedSeconds === 1.5) {
        markStepDone('step1', getStepName(1));
        activateStep('step2', getStepName(2));
        loaderStatus.innerText = getLoaderStatusMsg(2);
      } else if (elapsedSeconds === 3.0) {
        markStepDone('step2', getStepName(2));
        activateStep('step3', getStepName(3));
        loaderStatus.innerText = getLoaderStatusMsg(3);
      } else if (elapsedSeconds === 4.5) {
        markStepDone('step3', getStepName(3));
        activateStep('step4', getStepName(4));
        loaderStatus.innerText = getLoaderStatusMsg(4);
      } else if (elapsedSeconds === 6.0) {
        markStepDone('step4', getStepName(4));
        activateStep('step5', getStepName(5));
        loaderStatus.innerText = getLoaderStatusMsg(5);
      } else if (elapsedSeconds === 7.5) {
        markStepDone('step5', getStepName(5));
        activateStep('step6', getStepName(6));
        loaderStatus.innerText = getLoaderStatusMsg(6);
      } else if (elapsedSeconds === 9.0) {
        markStepDone('step6', getStepName(6));
        activateStep('step7', getStepName(7));
        loaderStatus.innerText = getLoaderStatusMsg(7);
      } else if (elapsedSeconds === 10.5) {
        markStepDone('step7', getStepName(7));
        activateStep('step8', getStepName(8));
        loaderStatus.innerText = getLoaderStatusMsg(8);
      } else if (elapsedSeconds === 12.0) {
        markStepDone('step8', getStepName(8));
        activateStep('step9', getStepName(9));
        loaderStatus.innerText = getLoaderStatusMsg(9);
      }

      if (elapsedSeconds >= 20 && elapsedSeconds < 20.5) {
        slowScanNotice.classList.remove('hidden');
      }
    }, 500);
  }

  function activateStep(id, text) {
    const el = document.getElementById(id);
    if (el) {
      el.classList.add('active');
      el.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i> ${text}`;
    }
  }

  function markStepDone(id, text) {
    const el = document.getElementById(id);
    if (el) {
      el.className = 'step done';
      el.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${text}`;
    }
  }

  function finishLoading() {
    clearInterval(loadingInterval);
    progressBar.style.width = '100%';
    
    const stepsCount = 9;
    for (let i = 1; i <= stepsCount; i++) {
      const el = document.getElementById(`step${i}`);
      if (el) {
        el.className = 'step done';
        el.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${getStepName(i)}`;
      }
    }
    
    setTimeout(() => {
      loaderSection.classList.add('hidden');
      targetUrlInput.disabled = false;
      scanBtn.disabled = false;
    }, 400);
  }

  const ERROR_CATEGORIES = {
    empty:              { icon: 'fa-globe',                    title: 'No URL provided',                border: 'var(--info)' },
    control_chars:      { icon: 'fa-triangle-exclamation',     title: 'Invalid characters in URL',      border: 'var(--warning)' },
    invalid_url:        { icon: 'fa-globe',                    title: 'Invalid URL',                    border: 'var(--warning)' },
    bad_protocol:       { icon: 'fa-shield-halved',            title: 'Unsupported URL scheme',         border: 'var(--warning)' },
    userinfo:           { icon: 'fa-key',                      title: 'Credentials not allowed in URL', border: 'var(--info)' },
    bad_port:           { icon: 'fa-globe',                    title: 'Invalid port',                   border: 'var(--warning)' },
    bad_hostname:       { icon: 'fa-globe',                    title: 'Invalid hostname',               border: 'var(--warning)' },
    bad_input:          { icon: 'fa-globe',                    title: 'Invalid input',                  border: 'var(--warning)' },
    private_ip:         { icon: 'fa-shield-halved',            title: 'Private network address detected', border: 'var(--error)' },
    dns_failure:        { icon: 'fa-link-slash',               title: 'Domain could not be resolved',   border: 'var(--warning)' },
    too_many_redirects: { icon: 'fa-route',                    title: 'Too many redirects',             border: 'var(--warning)' },
    connection:         { icon: 'fa-link-slash',               title: 'Connection failed',              border: 'var(--warning)' },
    security:           { icon: 'fa-shield-halved',            title: 'Security check failed',          border: 'var(--error)' },
    bad_header:         { icon: 'fa-triangle-exclamation',     title: 'Invalid custom header',          border: 'var(--warning)' },
    busy:               { icon: 'fa-hourglass-half',           title: 'Server is busy',                 border: 'var(--warning)' },
    rate_limit:         { icon: 'fa-hourglass-half',           title: 'Rate limit reached',             border: 'var(--warning)' },
    access_denied:      { icon: 'fa-lock',                     title: 'Access denied',                  border: 'var(--error)' }
  };

  function showCategorizedError(category, msg) {
    clearInterval(loadingInterval);
    loaderSection.classList.add('hidden');
    errorSection.classList.remove('hidden');

    const meta = ERROR_CATEGORIES[category] || { icon: 'fa-triangle-exclamation', title: 'Audit Scan Failed', border: 'var(--error)' };
    const errorIcon = document.getElementById('errorIcon');
    const errorTitle = document.getElementById('errorTitle');
    const errorCard = document.querySelector('.error-card');

    if (errorIcon) {
      errorIcon.className = `fa-solid ${meta.icon} error-icon`;
    }
    if (errorTitle) {
      errorTitle.innerText = meta.title;
    }
    if (errorCard) {
      errorCard.style.borderColor = meta.border;
      errorCard.dataset.category = category;
    }
    errorMessage.innerText = msg;

    if (retryBtn) {
      if (category === 'rate_limit' || category === 'busy' || category === 'access_denied' || category === 'connection' || !category) {
        retryBtn.textContent = 'Try Again';
      } else {
        retryBtn.textContent = 'Try Another URL';
      }
    }

    targetUrlInput.disabled = false;
    scanBtn.disabled = false;
  }

  function showError(msg) {
    showCategorizedError(null, msg);
  }

  function showDashboard() {
    finishLoading();
    setTimeout(() => {
      dashboardSection.classList.remove('hidden');
      // Scroll to dashboard
      dashboardSection.scrollIntoView({ behavior: 'smooth' });
    }, 500);
  }

  // Dashboard Renderer
  function renderDashboard(data) {
    // 1. Basic Info
    scannedUrlText.innerText = data.url;

    // Handle Redirect info display
    const redirectContainer = document.getElementById('redirectInfoContainer');
    const redirectText = document.getElementById('redirectInfoText');
    if (redirectContainer && redirectText) {
      if (data.redirected) {
        redirectContainer.classList.remove('hidden');
        redirectText.innerHTML = `Redirected from <strong>${escapeHtml(data.domain)}</strong> to <strong>${escapeHtml(data.url)}</strong>. Legitimate domain redirects are GDPR-compliant, and requests to the redirected domain are classified as first-party.`;
      } else {
        redirectContainer.classList.add('hidden');
      }
    }

    // Handle unresponsive HTTP (port 80) display
    const httpInfoContainer = document.getElementById('httpInfoContainer');
    const httpInfoText = document.getElementById('httpInfoText');
    if (httpInfoContainer && httpInfoText) {
      if (data.httpFailed) {
        httpInfoContainer.classList.remove('hidden');
        httpInfoText.innerHTML = `The server for <strong>${escapeHtml(data.domain)}</strong> is unresponsive on HTTP (port 80). The scanner successfully fell back to HTTPS (port 443) to perform the audit. Standard web practice is to keep port 80 open and return a permanent redirect (301) to HTTPS, ensuring all visitors are securely upgraded.`;
      } else {
        httpInfoContainer.classList.add('hidden');
      }
    }
    
    // Respect Basic Auth credentials if set
    const authUsername = authUsernameInput.value.trim();
    const authPassword = authPasswordInput.value.trim();
    if (authUsername && authPassword) {
      try {
        const urlObj = new URL(data.url);
        urlObj.username = encodeURIComponent(authUsername);
        urlObj.password = encodeURIComponent(authPassword);
        scannedUrlTextLink.href = urlObj.toString();
      } catch (e) {
        scannedUrlTextLink.href = data.url;
      }
    } else {
      scannedUrlTextLink.href = data.url;
    }
    
    scanTimeText.innerText = `Audited on ${new Date(data.timestamp).toLocaleString()}`;
    
    // 2. Compliance Status Banner
    const hasWarnings = data.warnings && data.warnings.length > 0;
     if (!data.compliant) {
      statusBadge.className = 'status-badge status-non-compliant';
      statusIcon.className = 'fa-solid fa-circle-xmark';
      statusText.innerText = 'NON-COMPLIANT';
      
      const reasons = [];
      if (data.summary.marketingCookies > 0) reasons.push('marketing cookies');
      if (data.summary.analyticsCookies > 0) reasons.push('analytics cookies');
      if (data.summary.trackingRequests > 0) reasons.push('ad trackers');
      const otherThirdPartyCount = data.connections.filter(r => r.isThirdParty && !r.isTracker).length;
      if (otherThirdPartyCount > 0) reasons.push('third-party hosts');
      
      statusExplanation.innerText = `GDPR risks detected: ${reasons.join(', ')}. Action required to secure compliance.`;
      complianceCard.className = 'glass-card compliance-status-card non-compliant-card';
    } else if (hasWarnings) {
      statusBadge.className = 'status-badge status-warning';
      statusIcon.className = 'fa-solid fa-circle-question';
      statusText.innerText = 'UNKNOWN';
      statusExplanation.innerText = 'Some items require manual audit. Verify unknown cookies/storage keys and secure cookie flags to confirm compliance.';
      complianceCard.className = 'glass-card compliance-status-card warning-card';
    } else {
      statusBadge.className = 'status-badge status-compliant';
      statusIcon.className = 'fa-solid fa-circle-check';
      statusText.innerText = 'COMPLIANT';
      statusExplanation.innerText = 'This website meets all audited GDPR & ePrivacy compliance standards.';
      complianceCard.className = 'glass-card compliance-status-card compliant-card';
    }
    
    // 3. Update Badge Totals
    storageBadgeCount.innerText = data.summary.totalCookies + (data.summary.totalStorage || 0);
    connBadgeCount.innerText = data.summary.totalRequests;
    
    // 4. Setup Master-Detail Compliance Diagnostics
    setupDiagnosticsMasterDetail(data);
    
    // 5. Tables Reset and Populators
    activeCookieFilter = 'all';
    activeConnFilter = 'all';
    
    // Reset filters active state
    document.querySelectorAll('#storageFilters .chip').forEach(c => c.classList.remove('active'));
    document.querySelector('#storageFilters [data-filter="all"]').classList.add('active');
    
    document.querySelectorAll('#connFilters .chip').forEach(c => c.classList.remove('active'));
    document.querySelector('#connFilters [data-filter="all"]').classList.add('active');
    
    document.getElementById('storageSearch').value = '';
    document.getElementById('connSearch').value = '';
    
    renderCookiesTable();
    renderConnectionsTable();

    // Reset main report tabs to show Compliance Overview by default
    tabButtons.forEach(b => b.classList.remove('active'));
    tabContents.forEach(c => c.classList.add('hidden'));
    
    const overviewBtn = document.querySelector('.details-card > .tab-nav > .tab-btn[data-tab="overviewTab"]');
    const overviewContent = document.getElementById('overviewTab');
    if (overviewBtn) overviewBtn.classList.add('active');
    if (overviewContent) overviewContent.classList.remove('hidden');
  }

  function getDiagnosticsChapters(data) {
    if (!data.storage) data.storage = [];
    if (!data.iframes) data.iframes = [];

    const chapters = [
      {
        id: 'ssl_tls',
        title: 'SSL/TLS Encryption',
        desc: 'Security audit of connection encryption, certificate validity, and TLS protocols.',
        articles: ['GDPR Art 32'],
        riskElaboration: 'GDPR Article 32 requires technical measures to ensure the security of data in transit. Operating without HTTPS, using an invalid/expired certificate, or utilizing outdated TLS protocol versions and weak ciphers exposes user communications (such as logins, cookies, and session identifiers) to interception, modification, and eavesdropping (man-in-the-middle attacks).',
        getItems: () => {
          const items = [];
          const sslViolations = (data.violations || []).filter(v => v.type.includes('SSL') || v.type.includes('Unencrypted Connection') || v.type.includes('TLS'));
          const sslWarnings = (data.warnings || []).filter(w => w.type.includes('SSL') || w.type.includes('Cipher'));
          
          sslViolations.forEach(v => {
            items.push({ name: v.type, details: v.message, isViolation: true });
          });
          sslWarnings.forEach(w => {
            items.push({ name: w.type, details: w.message, isViolation: false });
          });

          // Informational SSL details
          if (data.sslDetails && data.sslDetails.supported) {
            items.push({
              name: 'Negotiated Protocol',
              details: `${data.sslDetails.protocol || 'Unknown'} (Cipher: ${data.sslDetails.cipher || 'Unknown'})`,
              isViolation: false,
              isInfo: true,
              badgeText: 'Secure',
              badgeStatus: 'secure'
            });
            if (data.sslDetails.issuer) {
              items.push({
                name: 'Certificate Issuer',
                details: data.sslDetails.issuer,
                isViolation: false,
                isInfo: true,
                badgeText: 'Info',
                badgeStatus: 'info'
              });
            }
            if (data.sslDetails.daysToExpiration !== null) {
              items.push({
                name: 'Certificate Expiry',
                details: `Expires in ${data.sslDetails.daysToExpiration} days (on ${new Date(data.sslDetails.validTo * 1000).toLocaleDateString()})`,
                isViolation: false,
                isInfo: true,
                badgeText: 'Valid',
                badgeStatus: 'secure'
              });
            }
            items.push({
              name: 'Strict Transport Security (HSTS)',
              details: data.sslDetails.hstsEnabled ? 'Enabled' : 'Disabled',
              isViolation: false,
              isInfo: true,
              badgeText: data.sslDetails.hstsEnabled ? 'Active' : 'Off',
              badgeStatus: data.sslDetails.hstsEnabled ? 'secure' : 'off'
            });
          }
          return items;
        },
        getItemName: (item) => item.name,
        getItemDetails: (item) => item.details,
        getRecommendations: () => {
          const recs = [];
          if (!data.url.toLowerCase().startsWith('https://')) {
            recs.push('Install a valid SSL/TLS certificate and configure a global redirect from HTTP to HTTPS.');
          }
          if (data.sslDetails) {
            if (!data.sslDetails.authorized) {
              recs.push(`Resolve certificate issue: ${data.sslDetails.error || 'untrusted authority'}. Ensure the certificate matches the domain.`);
            }
            const protocol = data.sslDetails.protocol || '';
            if (protocol.includes('1.0') || protocol.includes('1.1') || protocol.toLowerCase().includes('ssl')) {
              recs.push('Disable legacy/deprecated protocols (TLS 1.0, TLS 1.1) in your server configurations and enforce TLS 1.2 or TLS 1.3.');
            }
            const cipher = data.sslDetails.cipher || '';
            if (cipher.includes('RC4') || cipher.includes('3DES') || cipher.includes('DES') || cipher.includes('MD5') || cipher.includes('NULL') || cipher.includes('EXPORT')) {
              recs.push('Disable legacy and weak ciphers (RC4, 3DES, DES, MD5, NULL) on your web server and configure modern secure cipher suites.');
            }
            if (!data.sslDetails.hstsEnabled && data.url.toLowerCase().startsWith('https://')) {
              recs.push('Consider upgrading your server configuration to enforce HTTP Strict Transport Security (HSTS) headers.');
            }
          }
          if (recs.length === 0) {
            recs.push('Maintain auto-renewal configuration for your SSL certificates to prevent unexpected expiration.');
          }
          return recs;
        }
      },
      {
        id: 'cookie_security',
        title: 'Cookie Security & Policy',
        desc: 'Insecure cookie attributes or cookies with unknown purposes set before consent.',
        articles: ['GDPR Art 25', 'ePrivacy Art 5(3)'],
        riskElaboration: 'Cookies without HttpOnly and Secure flags are highly vulnerable to XSS theft and interception over unencrypted networks. Furthermore, storing unclassified cookies on initial page load violates GDPR\'s Data Protection by Design principles, which require all active assets to be secure and verified.',
        getItems: () => data.cookies.filter(c => (c.securityIssues && c.securityIssues.length > 0) || c.category === 'Unknown'),
        getItemName: (c) => c.name,
        getItemDetails: (c) => {
          const warnings = [];
          if (c.category === 'Unknown') warnings.push('Unknown purpose');
          if (c.securityIssues && c.securityIssues.length > 0) warnings.push(...c.securityIssues);
          return `Domain: ${c.domain} | Warnings: ${warnings.join('; ')}`;
        },
        getRecommendations: () => [
          'Audit and classify all cookies set on page load. Block any non-essential cookies until the user explicitly consents.',
          'Configure session cookies with HttpOnly=true and Secure=true to protect against scripting and transmission vulnerabilities.',
          'Set SameSite to Lax or Strict to guard cookies against Cross-Site Request Forgery (CSRF).',
          'Help the community keep cookie definitions accurate: if you recognize an unclassified cookie, add it to our <a href="https://github.com/nichu42/clearload/tree/main/dictionaries" target="_blank" rel="noopener noreferrer" style="color: var(--accent-color); font-weight: 600;">GitHub Repository</a>.'
        ]
      },
      {
        id: 'marketing_cookies',
        title: 'Marketing Cookies',
        desc: 'Cookies set for marketing and behavioral profiling on initial load.',
        articles: ['ePrivacy Art 5(3)', 'GDPR Art 6'],
        riskElaboration: 'Marketing and tracking cookies collect browsing habits to build behavioral profiles. Under the ePrivacy Directive and GDPR, setting these cookies on a visitor\'s device before acquiring their active, informed consent is a critical violation. Visitors must have a real choice before they are tracked.',
        getItems: () => data.cookies.filter(c => c.category === 'Marketing/Advertising'),
        getItemName: (c) => c.name,
        getItemDetails: (c) => `Domain: ${c.domain} | Expiry: ${c.session ? 'Session' : formatDate(c.expires)}`,
        getRecommendations: () => [
          'Block all marketing, conversion, and retargeting pixels (e.g. Meta Pixel, Google Ads, TikTok Pixel) from loading until the user explicitly consents via your cookie banner.',
          'Review Tag Manager triggers to ensure marketing tags are never fired on page load by default.'
        ]
      },
      {
        id: 'analytics_cookies',
        title: 'Analytics Cookies',
        desc: 'Cookies set for statistical measurement and page-view tracking on initial load.',
        articles: ['ePrivacy Art 5(3)'],
        riskElaboration: 'Analytics cookies measure visitor counts and site usage. While useful, they still track user behavior across sessions. Under ePrivacy rules, statistics cookies require active consent before placement. Setting them on initial load without user consent constitutes a major compliance violation.',
        getItems: () => data.cookies.filter(c => c.category === 'Analytics'),
        getItemName: (c) => c.name,
        getItemDetails: (c) => `Domain: ${c.domain} | Expiry: ${c.session ? 'Session' : formatDate(c.expires)}`,
        getRecommendations: () => [
          'Prevent analytics scripts (like Google Analytics, Hotjar, Clarity) from writing cookies on initial load.',
          'Delay script loading or run analytics in cookie-less / anonymous mode by default.'
        ]
      },
      {
        id: 'browser_storage',
        title: 'Browser Storage',
        desc: 'Client-side storage keys (LocalStorage/SessionStorage) written on initial load.',
        articles: ['ePrivacy Art 5(3)'],
        riskElaboration: 'Under the ePrivacy Directive (often called the Cookie Law), write or read access to client storage (like LocalStorage or SessionStorage) requires active, informed consent before execution—regardless of whether it is a traditional cookie. Using local storage keys to track user preferences or state without consent is a direct compliance loophole violation.',
        getItems: () => data.storage.filter(s => s.category !== 'Strictly Necessary'),
        getItemName: (s) => s.name,
        getItemDetails: (s) => `Type: ${s.storageType} | Domain: ${s.domain} | Value Preview: ${s.value}`,
        getRecommendations: () => [
          'Audit client-side storage keys and configure scripts to only write keys (e.g. user IDs, tracker state) after consent.',
          'Defer loading of analytics, tracking, or functional widgets that make use of LocalStorage and SessionStorage on initial load.'
        ]
      },
      {
        id: 'outbound_trackers',
        title: 'Outbound Trackers',
        desc: 'Network requests opened to third-party ad networks and trackers.',
        articles: ['GDPR Art 6', 'GDPR Art 44'],
        riskElaboration: 'Initiating connections to third-party ad networks (like Facebook Pixel or DoubleClick) before consent automatically transmits the visitor\'s IP address and browser metadata to third-party servers. GDPR rules strictly forbid this data transfer without a lawful processing basis or consent.',
        getItems: () => {
          const trackerRequests = data.connections.filter(r => r.isTracker);
          const uniqueHosts = [...new Set(trackerRequests.map(r => r.host))];
          return uniqueHosts.map(host => {
            const hostRequests = trackerRequests.filter(r => r.host === host);
            const types = [...new Set(hostRequests.map(r => r.resourceType.toUpperCase()))];
            const ip = (hostRequests.find(r => r.ip) || {}).ip || null;
            const baseDomain = (hostRequests[0] && hostRequests[0].baseDomain) || host;
            return {
              host,
              baseDomain,
              ip,
              count: hostRequests.length,
              types,
              sampleRequest: hostRequests[0],
              requests: hostRequests
            };
          });
        },
        getItemName: (item) => item.count > 1 ? `${item.host} (${item.count} requests)` : item.host,
        getItemDetails: (item) => {
          const typeLabel = item.types.length > 1 ? `Types: ${item.types.join(', ')}` : `Type: ${item.types[0]}`;
          return `${typeLabel} | Sample URL: ${item.sampleRequest.url}`;
        },
        getRecommendations: () => [
          'Prevent third-party tracking scripts from executing requests on initial page load.',
          'Review Google Tag Manager or hardcoded tracking tags and delay their trigger bindings.'
        ]
      },
      {
        id: 'third_party_hosts',
        title: 'Third-Party Connections',
        desc: 'Connections established to third-party domains on page load, leaking user IP addresses.',
        articles: ['GDPR Art 6'],
        riskElaboration: 'Every connection to an external host (like Google Fonts or external widgets) forces the visitor\'s browser to send their IP address and device headers to a third party. Under GDPR, this constitutes an unauthorized transfer of personal data (the IP address) without the user\'s prior consent.',
        getItems: () => {
          const generalThirdPartyRequests = data.connections.filter(r => r.isThirdParty && !r.isTracker);
          const uniqueHosts = [...new Set(generalThirdPartyRequests.map(r => r.host))];
          return uniqueHosts.map(host => {
            const hostRequests = generalThirdPartyRequests.filter(r => r.host === host);
            const types = [...new Set(hostRequests.map(r => r.resourceType.toUpperCase()))];
            const ip = (hostRequests.find(r => r.ip) || {}).ip || null;
            const baseDomain = (hostRequests[0] && hostRequests[0].baseDomain) || host;
            return {
              host,
              baseDomain,
              ip,
              count: hostRequests.length,
              types,
              sampleRequest: hostRequests[0],
              requests: hostRequests
            };
          });
        },
        getItemName: (item) => item.count > 1 ? `${item.host} (${item.count} requests)` : item.host,
        getItemDetails: (item) => {
          const typeLabel = item.types.length > 1 ? `Types: ${item.types.join(', ')}` : `Type: ${item.types[0]}`;
          return `${typeLabel} | Sample URL: ${item.sampleRequest.url}`;
        },
        getRecommendations: () => {
          const recs = [];
          if (data.detectedCMPs && data.detectedCMPs.length > 0) {
            const cmpNames = data.detectedCMPs.map(c => c.name).join(', ');
            recs.push(`<strong>Self-host or proxy your consent banner:</strong> You are loading banner assets from ${escapeHtml(cmpNames)}'s third-party domain. Download their script files, verify them, and host them directly on your server or configure a first-party proxy (e.g. <code>consent.yourdomain.com</code>).`);
          }
          recs.push('Self-host static resources (fonts, libraries, icons) directly on your own servers to prevent user IP address leakage.');
          recs.push('For third-party APIs and functional widgets (like translation tools or chatbots), defer loading their scripts and initializing connections until the user explicitly opts in.');
                    recs.push('Help grow our database: identify trackers or CDNs in this list and submit classifications to our <a href="https://github.com/nichu42/clearload/tree/main/dictionaries" target="_blank" rel="noopener noreferrer" style="color: var(--accent-color); font-weight: 600;">GitHub Repository</a>.');
          return recs;
        }
      },
      {
        id: 'embedded_widgets',
        title: 'Embedded Widgets & Iframes',
        desc: 'Third-party iframe embeds loaded on initial load.',
        articles: ['GDPR Art 6'],
        riskElaboration: 'Third-party iframes automatically load content from external services (like YouTube, Vimeo, or Google Maps). Doing so transmits the user\'s IP address and browser headers to these external hosts before any user action. Under GDPR, this constitutes an unauthorized data transfer that must be blocked until the user consents.',
        getItems: () => data.iframes.filter(i => i.isThirdParty),
        getItemName: (i) => i.type,
        getItemDetails: (i) => `Host: ${i.host} | Source: ${i.src || 'N/A'}`,
        getRecommendations: (items) => {
          const recs = [];
          const types = new Set((items || []).map(i => i.type));
          
          if (types.has('YouTube Video')) {
            recs.push('For YouTube embeds, use a privacy-compliant wrapper (such as a thumbnail placeholder that loads the video iframe only upon clicking) or load via the privacy-enhanced domain <code>youtube-nocookie.com</code> if tracking is disabled.');
          }
          if (types.has('Google Maps')) {
            recs.push('For Google Maps embeds, replace the interactive iframe with a static map image link, or delay loading the maps widget until explicit user opt-in.');
          }
          if (types.has('Vimeo Video')) {
            recs.push('For Vimeo embeds, set the <code>dnt=1</code> query parameter on the iframe source URL to block tracking, or defer loading until consent is captured.');
          }
          
          recs.push('Defer loading all third-party widget iframes until the user accepts cookie/marketing consent. Use placeholder cards with local thumbnail images to maintain page aesthetics before consent.');
          return recs;
        }
      }
    ];

    function resolveChapterStatus(ch, items) {
      let hasRed = false;
      let hasOrange = false;
      
      if (ch.id === 'ssl_tls') {
        items.forEach(item => {
          if (item.isViolation) hasRed = true;
          else if (!item.isInfo) hasOrange = true;
        });
      } else if (ch.id === 'cookie_security') {
        if (items.length > 0) hasOrange = true;
      } else if (ch.id === 'browser_storage') {
        items.forEach(s => {
          if (s.category === 'Marketing/Advertising' || s.category === 'Analytics') {
            hasRed = true;
          } else if (s.category === 'Unknown') {
            hasOrange = true;
          }
        });
      } else if (ch.id === 'marketing_cookies' || ch.id === 'analytics_cookies' || ch.id === 'outbound_trackers' || ch.id === 'third_party_hosts' || ch.id === 'embedded_widgets') {
        if (items.length > 0) hasRed = true;
      }
      
      if (hasRed) return 'fail';
      if (hasOrange) return 'warn';
      return 'pass';
    }

    const groups = [
      {
        name: 'Security & Encryption',
        icon: 'fa-shield-halved',
        iconColor: 'var(--info)',
        chapterIds: ['ssl_tls', 'cookie_security']
      },
      {
        name: 'Cookies & Local Storage',
        icon: 'fa-cookie-bite',
        iconColor: 'var(--warning)',
        chapterIds: ['marketing_cookies', 'analytics_cookies', 'browser_storage']
      },
      {
        name: 'External Connections',
        icon: 'fa-network-wired',
        iconColor: 'var(--error)',
        chapterIds: ['outbound_trackers', 'third_party_hosts', 'embedded_widgets']
      }
    ];

    return { chapters, groups, resolveChapterStatus };
  }

  function setupDiagnosticsMasterDetail(data) {
    const list = document.getElementById('diagnosticList');
    list.innerHTML = '';
    
    const { chapters, groups, resolveChapterStatus } = getDiagnosticsChapters(data);

    const chapterMap = {};
    chapters.forEach(ch => {
      chapterMap[ch.id] = ch;
    });

    let firstActiveNode = null;
    
    groups.forEach(group => {
      const headerEl = document.createElement('div');
      headerEl.className = 'diag-group-header';
      headerEl.innerHTML = `<i class="fa-solid ${group.icon}" style="color: ${group.iconColor};"></i><span>${group.name}</span>`;
      list.appendChild(headerEl);

      group.chapterIds.forEach(id => {
        const ch = chapterMap[id];
        if (!ch) return;

        const items = ch.getItems();
        const count = items.filter(item => !item.isInfo).length;
        
        const itemEl = document.createElement('div');
        itemEl.className = 'diag-item';
        
        const status = resolveChapterStatus(ch, items);
        
        let iconClass = 'fa-circle-check pass';
        if (status === 'fail') {
          iconClass = 'fa-circle-xmark fail';
        } else if (status === 'warn') {
          iconClass = 'fa-circle-exclamation warn';
        }
        
        itemEl.innerHTML = `
          <div class="diag-item-left">
            <i class="fa-solid ${iconClass} diag-icon"></i>
            <div class="diag-details">
              <h4>${ch.title}</h4>
              <p>${ch.desc}</p>
            </div>
          </div>
          <div class="diag-counter ${status}">${count}</div>
        `;
        
        itemEl.addEventListener('click', () => {
          document.querySelectorAll('#diagnosticList .diag-item').forEach(el => el.classList.remove('active'));
          itemEl.classList.add('active');
          renderChapterDetail(ch, items, status);
        });
        
        list.appendChild(itemEl);
        
        // Select the first non-compliant chapter automatically, or fallback to the first one
        if (count > 0 && !firstActiveNode) {
          firstActiveNode = { node: itemEl, ch, items, status };
        }
      });
    });
    
    // Auto-click first item to show details
    if (firstActiveNode) {
      firstActiveNode.node.classList.add('active');
      renderChapterDetail(firstActiveNode.ch, firstActiveNode.items, firstActiveNode.status);
    } else {
      const firstDiagItem = list.querySelector('.diag-item');
      if (firstDiagItem) {
        firstDiagItem.click();
      }
    }
  }

  function renderChapterDetail(ch, items, status) {
    const detailPanel = document.getElementById('diagnosticDetail');
    detailPanel.innerHTML = '';
    
    const hasIssues = items.length > 0;
    
    let riskText = ch.riskElaboration;
    if (hasIssues) {
      if (ch.id === 'cookie_security') {
        const hasUnknown = items.some(c => c.category === 'Unknown');
        const hasInsecure = items.some(c => c.securityIssues && c.securityIssues.length > 0);
        if (hasUnknown && hasInsecure) {
          riskText = 'The auditor detected cookies with an unknown purpose along with insecure sensitive cookies. Because cookies do not contain self-describing metadata, the scanner cannot automatically verify if their use is legitimate. Website administrators must review and classify these cookies. Additionally, sensitive cookies lacking HttpOnly and Secure flags are highly vulnerable to XSS theft and interception.';
        } else if (hasUnknown) {
          riskText = 'The auditor detected cookies with an unknown purpose set on initial load. Because cookies do not store self-describing metadata, the scanner cannot automatically verify if their use is legitimate. Under GDPR (Article 25), it is the website administrator\'s responsibility to audit these cookies to ensure they are strictly necessary; otherwise, they must be blocked until consent is given.';
        } else if (hasInsecure) {
          riskText = 'Sensitive session cookies without HttpOnly and Secure flags are highly vulnerable to XSS theft and eavesdropping over unencrypted networks. Under GDPR Article 32, secure flag configurations are required to ensure data processing is safe.';
        }
      } else if (ch.id === 'browser_storage') {
        const hasTracking = items.some(s => s.category === 'Marketing/Advertising' || s.category === 'Analytics');
        const hasUnknown = items.some(s => s.category === 'Unknown');
        if (hasTracking && hasUnknown) {
          riskText = 'Under the ePrivacy Directive, client-side storage keys used for tracking or analytics require active user consent. The auditor also detected storage keys with unknown purposes. It is the website administrator\'s responsibility to verify if these unknown keys are strictly necessary, as the scanner cannot determine their legitimacy automatically.';
        } else if (hasTracking) {
          riskText = 'Using client-side storage (LocalStorage/SessionStorage) for tracking or analytics before consent violates ePrivacy rules. Active user opt-in is required before scripts write tracking identifiers to the visitor\'s browser.';
        } else if (hasUnknown) {
          riskText = 'The auditor detected storage keys with an unknown purpose in LocalStorage or SessionStorage. Because the scanner cannot determine if their use is legitimate, website administrators must review these keys to ensure they are strictly necessary and do not store tracking or preference data without consent.';
        }
      } else if (ch.id === 'third_party_hosts') {
        const privacyLink = `<br><br><a href="https://kuber.studio/cookie/" target="_blank" rel="noopener noreferrer">Why this is a problem from a privacy perspective <i class="fa-solid fa-arrow-up-right-from-square" style="font-size: 0.7rem; margin-left: 0.2rem;"></i></a>`;
        if (currentScanData && currentScanData.detectedCMPs && currentScanData.detectedCMPs.length > 0) {
          const cmpNames = currentScanData.detectedCMPs.map(c => c.name).join(', ');
          riskText = `Every connection to an external host (like Google Fonts or external widgets) forces the visitor's browser to send their IP address and device headers to a third party. Under GDPR, this constitutes an unauthorized transfer of personal data (the IP address) without the user's prior consent.<br><br><strong>Consent Banner IP Leak Paradox:</strong> We detected that this website loaded third-party consent banner script(s) from <strong>${escapeHtml(cmpNames)}</strong> before consent was given. Although a consent banner is legally required, fetching it from a third-party CDN leaks the visitor's IP address on load, which is itself a compliance violation. To fix this, you should self-host these banner assets or load them via a first-party reverse proxy.${privacyLink}`;
        } else {
          riskText = `Every connection to an external host (like Google Fonts or external widgets) forces the visitor's browser to send their IP address and device headers to a third party. Under GDPR, this constitutes an unauthorized transfer of personal data (the IP address) without the user's prior consent.${privacyLink}`;
        }
      }
    }
    
    let iconClass = 'fa-circle-check pass';
    if (status === 'fail') {
      iconClass = 'fa-circle-xmark fail';
    } else if (status === 'warn') {
      iconClass = 'fa-circle-exclamation warn';
    }
    
    const tagHTML = ch.articles.map(art => {
      const artClass = status === 'fail' ? 'critical' : (status === 'warn' ? 'high' : 'pass');
      const url = ARTICLE_URLS[art] || '#';
      return `<a href="${url}" target="_blank" rel="noopener noreferrer" class="article-tag clickable-tag ${artClass}" title="Read official text for ${escapeHtml(art)}">${escapeHtml(art)} <i class="fa-solid fa-arrow-up-right-from-square" style="font-size: 0.55rem; margin-left: 0.15rem;"></i></a>`;
    }).join(' ');

    const detailHeader = `
      <div class="detail-header-row">
        <div class="detail-title-area">
          <h4>${ch.title}</h4>
          <p>${ch.desc}</p>
          <div class="detail-articles">${tagHTML}</div>
        </div>
      </div>
    `;

    let bodyHTML = '';
    const cookieModalItems = [];
    if (hasIssues) {
      const isCookieOrStorageChapter = (id) =>
        id === 'cookie_security' || id === 'marketing_cookies' || id === 'analytics_cookies' || id === 'browser_storage';

      function renderSingleItemBubble(ch, item) {
        const name = ch.getItemName(item);
        const details = ch.getItemDetails(item);
        
        let warnHTML = '';
        if (ch.id === 'cookie_security') {
          if (item.category === 'Unknown' && item.securityIssues && item.securityIssues.length > 0) {
            warnHTML = `<span class="sec-warn warn"><i class="fa-solid fa-triangle-exclamation"></i> Insecure &amp; Unknown</span>`;
          } else if (item.category === 'Unknown') {
            warnHTML = `<span class="sec-warn warn"><i class="fa-solid fa-circle-question"></i> Unknown</span>`;
          } else if (item.securityIssues && item.securityIssues.length > 0) {
            warnHTML = `<span class="sec-warn warn"><i class="fa-solid fa-triangle-exclamation"></i> Insecure Flag</span>`;
          }
        } else if (ch.id === 'browser_storage') {
          if (item.category === 'Marketing/Advertising' || item.category === 'Analytics') {
            warnHTML = `<span class="sec-warn font-bold fail"><i class="fa-solid fa-circle-xmark"></i> Non-Compliant</span>`;
          } else if (item.category === 'Unknown') {
            warnHTML = `<span class="sec-warn font-bold warn"><i class="fa-solid fa-circle-question"></i> Unknown</span>`;
          }
        } else if (ch.id === 'ssl_tls') {
          if (item.isViolation) {
            warnHTML = `<span class="sec-warn font-bold fail"><i class="fa-solid fa-circle-xmark"></i> Critical</span>`;
          } else if (item.isInfo) {
            if (item.badgeStatus === 'secure') {
              warnHTML = `<span class="sec-warn font-bold pass"><i class="fa-solid fa-circle-check"></i> ${item.badgeText}</span>`;
            } else if (item.badgeStatus === 'info') {
              warnHTML = `<span class="sec-warn font-bold info"><i class="fa-solid fa-circle-info"></i> ${item.badgeText}</span>`;
            } else {
              warnHTML = `<span class="sec-warn font-bold neutral"><i class="fa-solid fa-circle-minus"></i> ${item.badgeText}</span>`;
            }
          } else {
            warnHTML = `<span class="sec-warn font-bold warn"><i class="fa-solid fa-triangle-exclamation"></i> Warning</span>`;
          }
        } else if (ch.id === 'marketing_cookies' || ch.id === 'analytics_cookies' || ch.id === 'outbound_trackers' || ch.id === 'third_party_hosts' || ch.id === 'embedded_widgets') {
          warnHTML = `<span class="sec-warn font-bold fail"><i class="fa-solid fa-circle-xmark"></i> Non-Compliant</span>`;
        }

        let detailsHTML = '';
        let bubbleTitle = '';
        if (ch.id === 'outbound_trackers' || ch.id === 'third_party_hosts') {
          const typeSpans = item.types.map(t => {
            const exp = TYPE_EXPLANATIONS[t.toUpperCase()] || 'External connection request';
            return `<span class="type-tooltip" title="${escapeHtml(exp)}">${escapeHtml(t)}</span>`;
          });
          const typeLabel = item.types.length > 1 ? `Types: ${typeSpans.join(', ')}` : `Type: ${typeSpans[0]}`;
          
          let shortUrl = item.sampleRequest.url;
          if (shortUrl.length > 90) {
            shortUrl = shortUrl.substring(0, 87) + '...';
          }
          
          detailsHTML = `${typeLabel} | Sample URL: <span class="font-mono text-secondary">${escapeHtml(shortUrl)}</span>`;
          bubbleTitle = item.sampleRequest.url;
        } else {
          let rawDetails = details;
          if (rawDetails.length > 100) {
            rawDetails = rawDetails.substring(0, 97) + '...';
          }
          detailsHTML = escapeHtml(rawDetails);
          bubbleTitle = details;
        }

        let isExpandable = false;
        let incidentsHTML = '';
        if ((ch.id === 'outbound_trackers' || ch.id === 'third_party_hosts') && item.requests && item.requests.length > 0) {
          isExpandable = true;
          incidentsHTML = `
            <div class="incidents-list hidden">
              ${item.requests.map((req, idx) => {
                let reqUrl = req.url;
                return `
                  <div class="incident-row">
                    <div class="incident-info">
                      <span class="font-mono">
                        <span class="incident-number">[${idx + 1}]</span>
                        <a href="${escapeHtml(reqUrl)}" target="_blank" rel="noopener noreferrer" class="incident-url">${escapeHtml(reqUrl)}</a>
                      </span>
                    </div>
                    <div class="incident-meta">
                      <span class="font-mono incident-method">${escapeHtml(req.method)}</span>
                      <span class="type-tooltip incident-type-tag" title="${escapeHtml(TYPE_EXPLANATIONS[req.resourceType.toUpperCase()] || 'External connection request')}">${escapeHtml(req.resourceType)}</span>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `;
        }

        if (isExpandable) {
          const lookupLinksHTML = (ch.id === 'outbound_trackers' || ch.id === 'third_party_hosts')
            ? buildIpMeLinksHTML(item.host, item.baseDomain, item.ip)
            : '';
          return `
            <div class="detail-item-bubble expandable" data-ch-id="${ch.id}" title="${escapeHtml(bubbleTitle)}">
              <div class="bubble-header">
                <div>
                  <div class="bubble-title-row">
                    <strong>${escapeHtml(name)}</strong>
                    ${lookupLinksHTML}
                  </div>
                  <div class="bubble-details">${detailsHTML}</div>
                </div>
                <div class="bubble-actions">
                  ${warnHTML}
                  <i class="fa-solid fa-chevron-right toggle-icon"></i>
                </div>
              </div>
              ${incidentsHTML}
            </div>
          `;
        } else if (isCookieOrStorageChapter(ch.id)) {
          const modalIdx = cookieModalItems.length;
          cookieModalItems.push({ item, isCookie: ch.id !== 'browser_storage' });
          return `
            <div class="detail-item-bubble cookie-clickable" data-cookie-modal-idx="${modalIdx}" title="Click to inspect full cookie &amp; storage details">
              <div>
                <strong>${escapeHtml(name)}</strong>
                <div class="bubble-details">${detailsHTML}</div>
              </div>
              <div class="bubble-actions">
                ${warnHTML}
                <span class="cookie-inspect-hint"><i class="fa-solid fa-up-right-and-down-left-from-center"></i> Details</span>
              </div>
            </div>
          `;
        } else {
          return `
            <div class="detail-item-bubble" title="${escapeHtml(bubbleTitle)}">
              <div>
                <strong>${escapeHtml(name)}</strong>
                <div class="bubble-details">${detailsHTML}</div>
              </div>
              ${warnHTML}
            </div>
          `;
        }
      }

      let itemsHTML = '';
      if (ch.id === 'browser_storage') {
        const nonCompliantItems = items.filter(s => s.category === 'Marketing/Advertising' || s.category === 'Analytics');
        const unknownItems = items.filter(s => s.category === 'Unknown');
        
        let storageHTML = '';
        if (nonCompliantItems.length > 0) {
          storageHTML += `<div class="findings-subheading fail"><i class="fa-solid fa-circle-xmark"></i> Non-Compliant Keys (Consent Required)</div>`;
          nonCompliantItems.forEach(item => {
            storageHTML += renderSingleItemBubble(ch, item);
          });
        }
        if (unknownItems.length > 0) {
          storageHTML += `<div class="findings-subheading warn"><i class="fa-solid fa-circle-question"></i> Unknown Keys (Needs Verification)</div>`;
          unknownItems.forEach(item => {
            storageHTML += renderSingleItemBubble(ch, item);
          });
        }
        itemsHTML = storageHTML;
      } else if (ch.id === 'cookie_security') {
        const unknownItems = items.filter(c => c.category === 'Unknown');
        const insecureItems = items.filter(c => c.securityIssues && c.securityIssues.length > 0 && c.category !== 'Unknown');
        
        let cookieHTML = '';
        if (unknownItems.length > 0) {
          cookieHTML += `<div class="findings-subheading warn"><i class="fa-solid fa-circle-question"></i> Unknown Cookies (Needs Verification)</div>`;
          unknownItems.forEach(item => {
            cookieHTML += renderSingleItemBubble(ch, item);
          });
        }
        if (insecureItems.length > 0) {
          cookieHTML += `<div class="findings-subheading warn"><i class="fa-solid fa-triangle-exclamation"></i> Insecure Cookie Flags (Warnings)</div>`;
          insecureItems.forEach(item => {
            cookieHTML += renderSingleItemBubble(ch, item);
          });
        }
        itemsHTML = cookieHTML;
      } else {
        items.forEach(item => {
          itemsHTML += renderSingleItemBubble(ch, item);
        });
      }

      let recsHTML = '';
      ch.getRecommendations(items).forEach(rec => {
        recsHTML += `
          <div class="rec-card-item">
            <i class="fa-solid fa-lightbulb"></i>
            <p>${rec}</p>
          </div>
        `;
      });

      let guideButtonHTML = '';
      if (ch.id === 'cookie_security' || ch.id === 'browser_storage') {
        guideButtonHTML = `
          <button id="openGuideModalBtn" class="secondary-btn guide-trigger-btn">
            <i class="fa-solid fa-circle-question"></i>
            Guide: What are Legitimate Cookies &amp; GDPR Rules?
          </button>
        `;
      }

      const issueCount = items.filter(item => !item.isInfo).length;
      const findingsTitle = ch.id === 'ssl_tls' && status === 'pass' 
        ? 'Connection Security Details' 
        : `Audit Findings (${issueCount} issue(s) detected)`;
      const titleIcon = ch.id === 'ssl_tls' && status === 'pass'
        ? 'fa-shield-halved'
        : 'fa-bug';

      let riskExplanationHTML = '';
      if (status !== 'pass') {
        const panelClass = status === 'fail' ? 'risk-explanation-panel fail' : 'risk-explanation-panel warn';
        riskExplanationHTML = `
          <div class="${panelClass}">
            <strong>
              <i class="fa-solid fa-triangle-exclamation"></i> ${status === 'fail' ? 'Why this is a violation:' : 'Why this is a security risk:'}
            </strong>
            <p>${riskText}</p>
          </div>
        `;
      }

      bodyHTML = `
        <div class="detail-body-section">
          <div>
            <div class="detail-findings-title">
              <i class="fa-solid ${titleIcon}"></i>
              <span>${findingsTitle}</span>
            </div>
            <div class="detail-items-container">
              ${itemsHTML}
            </div>
          </div>
          <div class="detail-recs-panel">
            ${riskExplanationHTML}
            ${guideButtonHTML}
            <h5>Remediation Guidelines</h5>
            <div class="rec-card-list">
              ${recsHTML}
            </div>
          </div>
        </div>
      `;
    } else {
      bodyHTML = `
        <div class="empty-detail-state" style="padding: 4rem 1rem;">
          <i class="fa-solid fa-circle-check" style="color: var(--success); font-size: 3rem;"></i>
          <h4 style="margin-top: 0.5rem; font-family: var(--font-display); font-weight: 700; color: var(--text-primary);">Fully Compliant</h4>
          <p>No issues detected! Your website meets all audited requirements in this category.</p>
        </div>
      `;
    }

    detailPanel.innerHTML = detailHeader + bodyHTML;

    // Bind expandable bubbles click events
    const expandableBubbles = detailPanel.querySelectorAll('.detail-item-bubble.expandable');
    expandableBubbles.forEach(bubble => {
      bubble.addEventListener('click', (e) => {
        // If clicking a link inside the bubble, don't toggle
        if (e.target.closest('a')) {
          return;
        }
        
        bubble.classList.toggle('expanded');
        const list = bubble.querySelector('.incidents-list');
        if (list) {
          list.classList.toggle('hidden');
        }
      });
    });

    const clickableCookieBubbles = detailPanel.querySelectorAll('.detail-item-bubble.cookie-clickable');
    clickableCookieBubbles.forEach(bubble => {
      bubble.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        const idx = parseInt(bubble.getAttribute('data-cookie-modal-idx'), 10);
        const entry = cookieModalItems[idx];
        if (entry) {
          openCookieDetailModal(entry.item, entry.isCookie);
        }
      });
    });

    // Bind guide modal trigger if present
    const openGuideBtn = document.getElementById('openGuideModalBtn');
    if (openGuideBtn) {
      openGuideBtn.addEventListener('click', () => {
        const guideModal = document.getElementById('guideModal');
        if (guideModal) {
          guideModal.classList.remove('hidden');
        }
      });
    }
  }

  // --- COOKIE TAB RENDERING & FILTERS ---
  const storageSearch = document.getElementById('storageSearch');
  const storageFilters = document.getElementById('storageFilters');
  
  storageSearch.addEventListener('input', renderCookiesTable);
  storageFilters.addEventListener('click', (e) => {
    if (!e.target.classList.contains('chip')) return;
    
    document.querySelectorAll('#storageFilters .chip').forEach(c => c.classList.remove('active'));
    e.target.classList.add('active');
    activeCookieFilter = e.target.getAttribute('data-filter');
    renderCookiesTable();
  });

  function renderCookiesTable() {
    if (!currentScanData) return;
    const tbody = document.querySelector('#storageTable tbody');
    if (!tbody) { console.error('renderCookiesTable: #storageTable tbody not found'); return; }
    tbody.innerHTML = '';
    
    const searchVal = storageSearch.value.toLowerCase().trim();
    
    const cookies = (currentScanData.cookies || []).map(c => ({ ...c, isCookie: true }));
    const storage = (currentScanData.storage || []).map(s => ({ ...s, isCookie: false }));
    let allItems = [...cookies, ...storage];
    
    // Apply Category Filter
    if (activeCookieFilter === 'insecure') {
      allItems = allItems.filter(c => c.isCookie && c.securityIssues && c.securityIssues.length > 0);
    } else if (activeCookieFilter !== 'all') {
      allItems = allItems.filter(c => c.category === activeCookieFilter);
    }
    
    // Apply Search Filter
    if (searchVal) {
      allItems = allItems.filter(c => 
        c.name.toLowerCase().includes(searchVal) || 
        c.domain.toLowerCase().includes(searchVal) ||
        (c.value && String(c.value).toLowerCase().includes(searchVal))
      );
    }
    
    const noStorageMsg = document.getElementById('noStorageMsg');
    if (allItems.length === 0) {
      noStorageMsg.classList.remove('hidden');
      document.getElementById('storageTable').classList.add('hidden');
      return;
    }
    
    noStorageMsg.classList.add('hidden');
    document.getElementById('storageTable').classList.remove('hidden');
    
    allItems.forEach(c => {
      const tr = document.createElement('tr');
      tr.className = 'expandable-row';
      
      const catClass = c.category === 'Strictly Necessary' ? 'necessary' 
        : (c.category === 'Unknown' ? 'warning' : 'marketing');
      
      const storageClass = 'unclassified';
      const storageTypeLabel = c.isCookie ? 'Cookie' : (c.storageType === 'LocalStorage' ? 'LocalStorage' : 'SessionStorage');
      const storageTypeTooltip = COOKIE_TOOLTIPS.storageTypes[storageTypeLabel] || COOKIE_TOOLTIPS.fields.storageType;
      const categoryTooltip = COOKIE_TOOLTIPS.categories[c.category] || COOKIE_TOOLTIPS.fields.category;

      let expiresText = 'N/A';
      let expiresTooltip = 'Browser storage does not have a standard cookie expiration timestamp.';
      if (c.isCookie) {
        expiresText = c.session ? 'Session' : formatDate(c.expires);
        expiresTooltip = c.session
          ? 'Session cookie: deleted automatically when the visitor closes their browser.'
          : `Persistent cookie: stays on the visitor's device until ${expiresText}.`;
      }
      
      const httpOnlyTooltip = c.httpOnly
        ? 'HttpOnly enabled: hidden from JavaScript (document.cookie), helping protect against XSS theft.'
        : 'HttpOnly disabled: accessible to JavaScript via document.cookie.';
      const httpOnlyHTML = c.isCookie 
        ? `<i class="fa-solid ${c.httpOnly ? 'fa-circle-check active' : 'fa-circle-xmark inactive'} flag-icon has-tooltip" title="${escapeHtml(httpOnlyTooltip)}"></i>` 
        : `<span class="has-tooltip" style="color: var(--text-muted); font-size: 0.8rem;" title="Not applicable to LocalStorage or SessionStorage.">—</span>`;
        
      const secureTooltip = c.secure
        ? 'Secure enabled: only sent over encrypted HTTPS connections.'
        : 'Secure disabled: may be sent over unencrypted HTTP connections.';
      const secureHTML = c.isCookie 
        ? `<i class="fa-solid ${c.secure ? 'fa-circle-check active' : 'fa-circle-xmark inactive'} flag-icon has-tooltip" title="${escapeHtml(secureTooltip)}"></i>` 
        : `<span class="has-tooltip" style="color: var(--text-muted); font-size: 0.8rem;" title="Not applicable to LocalStorage or SessionStorage.">—</span>`;
        
      const sameSiteTooltip = COOKIE_TOOLTIPS.sameSite[c.sameSite] || COOKIE_TOOLTIPS.fields.sameSite;
      const sameSiteHTML = c.isCookie 
        ? `<span class="samesite-val has-tooltip" title="${escapeHtml(sameSiteTooltip)}">${escapeHtml(c.sameSite)}</span>` 
        : `<span class="has-tooltip" style="color: var(--text-muted); font-size: 0.8rem;" title="Not applicable to LocalStorage or SessionStorage.">—</span>`;
      
      tr.innerHTML = `
        <td class="expand-col">
          <button type="button" class="row-expand-btn" aria-expanded="false" aria-label="Show value for ${escapeHtml(c.name)}" title="Show value">
            <i class="fa-solid fa-chevron-right expand-chevron"></i>
          </button>
        </td>
        <td class="font-bold" title="${escapeHtml(c.name)}">${escapeHtml(c.name)}</td>
        <td title="${escapeHtml(c.domain)}">${escapeHtml(c.domain)}</td>
        <td><span class="cat-badge ${storageClass} has-tooltip" title="${escapeHtml(storageTypeTooltip)}">${storageTypeLabel}</span></td>
        <td>
          <div class="cat-badge-container" style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
            <span class="cat-badge ${catClass} has-tooltip" title="${escapeHtml(categoryTooltip)}">${c.category}</span>
            ${c.category === 'Unknown' ? `
              <a href="https://github.com/nichu42/clearload/tree/main/dictionaries" target="_blank" rel="noopener noreferrer" class="contrib-link" title="Help us classify this on GitHub">
                <i class="fa-solid fa-code-fork"></i> Classify
              </a>
            ` : ''}
          </div>
        </td>
        <td class="center font-mono has-tooltip" title="${escapeHtml(expiresTooltip)}">${expiresText}</td>
        <td class="center">${httpOnlyHTML}</td>
        <td class="center">${secureHTML}</td>
        <td class="center">${sameSiteHTML}</td>
      `;

      // Expandable detail row showing cookie / storage value
      const detailTr = document.createElement('tr');
      detailTr.className = 'cookie-detail-row hidden';

      const rawValue = c.value !== undefined && c.value !== null ? String(c.value) : '';
      const decodedValue = tryDecodeCookieValue(rawValue);
      const valueLabel = c.isCookie ? 'Cookie Value' : `${storageTypeLabel} Value (preview)`;
      const valueTooltip = c.isCookie ? COOKIE_TOOLTIPS.fields.cookieValue : COOKIE_TOOLTIPS.fields.storageValue;
      const lengthText = rawValue.length === 0 ? 'Empty' : `${rawValue.length} char${rawValue.length === 1 ? '' : 's'}`;
      const pathPill = c.isCookie && c.path
        ? `<span class="cookie-value-pill has-tooltip" title="${escapeHtml(COOKIE_TOOLTIPS.fields.path)}">Path: ${escapeHtml(c.path)}</span>`
        : '';

      const detailTd = document.createElement('td');
      detailTd.colSpan = 9;
      detailTd.className = 'cookie-detail-cell';

      detailTd.innerHTML = `
        <div class="cookie-value-drawer">
          <div class="cookie-value-header">
            <div class="cookie-value-meta">
              <span class="cookie-value-label has-tooltip" title="${escapeHtml(valueTooltip)}">${escapeHtml(valueLabel)}</span>
              <span class="cookie-value-pill has-tooltip" title="${escapeHtml(COOKIE_TOOLTIPS.fields.length)}">${lengthText}</span>
              ${pathPill}
            </div>
            <div class="cookie-value-actions">
              ${decodedValue !== null ? `
                <button type="button" class="cookie-action-btn toggle-decode-btn" title="Toggle URL/JSON decoded view">
                  <i class="fa-solid fa-code"></i> Decoded
                </button>
              ` : ''}
              ${rawValue.length > 0 ? `
                <button type="button" class="cookie-action-btn copy-value-btn" title="Copy value to clipboard">
                  <i class="fa-regular fa-copy"></i> Copy
                </button>
              ` : ''}
            </div>
          </div>
          ${rawValue.length > 0
            ? `<pre class="cookie-value-code">${escapeHtml(rawValue)}</pre>`
            : `<span class="cookie-value-empty">(empty value)</span>`
          }
        </div>
      `;
      detailTr.appendChild(detailTd);

      let showingDecoded = false;
      const codeEl = detailTd.querySelector('.cookie-value-code');
      const toggleDecodeBtn = detailTd.querySelector('.toggle-decode-btn');
      if (toggleDecodeBtn && codeEl && decodedValue !== null) {
        toggleDecodeBtn.addEventListener('click', () => {
          showingDecoded = !showingDecoded;
          codeEl.textContent = showingDecoded ? decodedValue : rawValue;
          toggleDecodeBtn.classList.toggle('active', showingDecoded);
          toggleDecodeBtn.innerHTML = showingDecoded
            ? '<i class="fa-solid fa-code"></i> Raw'
            : '<i class="fa-solid fa-code"></i> Decoded';
        });
      }

      const copyBtn = detailTd.querySelector('.copy-value-btn');
      if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
          const textToCopy = (showingDecoded && decodedValue !== null) ? decodedValue : rawValue;
          try {
            await navigator.clipboard.writeText(textToCopy);
            copyBtn.classList.add('copied');
            copyBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copied';
            setTimeout(() => {
              copyBtn.classList.remove('copied');
              copyBtn.innerHTML = '<i class="fa-regular fa-copy"></i> Copy';
            }, 1800);
          } catch (err) {
            console.error('Failed to copy cookie value:', err);
          }
        });
      }

      const expandBtn = tr.querySelector('.row-expand-btn');
      const toggleRow = () => {
        const isExpanded = !detailTr.classList.contains('hidden');
        detailTr.classList.toggle('hidden', isExpanded);
        tr.classList.toggle('expanded', !isExpanded);
        if (expandBtn) {
          expandBtn.setAttribute('aria-expanded', String(!isExpanded));
          expandBtn.title = isExpanded ? 'Show value' : 'Hide value';
        }
      };

      tr.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        toggleRow();
      });

      tbody.appendChild(tr);
      tbody.appendChild(detailTr);
    });
  }

  // --- CONNECTIONS TAB RENDERING & FILTERS ---
  const connSearch = document.getElementById('connSearch');
  const connFilters = document.getElementById('connFilters');
  
  connSearch.addEventListener('input', renderConnectionsTable);
  connFilters.addEventListener('click', (e) => {
    if (!e.target.classList.contains('chip')) return;
    
    document.querySelectorAll('#connFilters .chip').forEach(c => c.classList.remove('active'));
    e.target.classList.add('active');
    activeConnFilter = e.target.getAttribute('data-filter');
    renderConnectionsTable();
  });

  function renderConnectionsTable() {
    if (!currentScanData) return;
    const tbody = document.querySelector('#connectionsTable tbody');
    tbody.innerHTML = '';
    
    const searchVal = connSearch.value.toLowerCase().trim();
    
    let filteredConns = currentScanData.connections;
    
    // Apply Category Filter
    if (activeConnFilter === 'tracker') {
      filteredConns = filteredConns.filter(r => r.isTracker);
    } else if (activeConnFilter === 'third-party') {
      filteredConns = filteredConns.filter(r => r.isThirdParty);
    } else if (activeConnFilter === 'first-party') {
      filteredConns = filteredConns.filter(r => !r.isThirdParty);
    }
    
    // Apply Search Filter
    if (searchVal) {
      filteredConns = filteredConns.filter(r => 
        r.host.toLowerCase().includes(searchVal) || 
        r.url.toLowerCase().includes(searchVal) ||
        (r.ip && String(r.ip).toLowerCase().includes(searchVal))
      );
    }
    
    const noConnsMsg = document.getElementById('noConnsMsg');
    if (filteredConns.length === 0) {
      noConnsMsg.classList.remove('hidden');
      document.getElementById('connectionsTable').classList.add('hidden');
      return;
    }
    
    noConnsMsg.classList.add('hidden');
    document.getElementById('connectionsTable').classList.remove('hidden');
    
    filteredConns.forEach(r => {
      const tr = document.createElement('tr');
      
      const badgeClass = r.isThirdParty ? 'marketing' : 'necessary';
        
      const cleanCategory = r.isTracker ? 'Third-Party Tracker' 
        : (r.isThirdParty ? 'Third-Party Connection' : 'First-Party');

      const isUnclassifiedThirdParty = r.isThirdParty && !r.isTracker;

      // Cut extremely long URLs for rendering
      let shortUrl = r.url;
      if (shortUrl.length > 90) {
        shortUrl = shortUrl.substring(0, 87) + '...';
      }

      const lookupLinksHTML = r.isThirdParty
        ? buildIpMeLinksHTML(r.host, r.baseDomain, r.ip)
        : '';
      
      tr.innerHTML = `
        <td class="font-bold">
          <div>${escapeHtml(r.host)}</div>
          ${lookupLinksHTML}
        </td>
        <td>
          <div class="cat-badge-container" style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
            <span class="cat-badge ${badgeClass}">${cleanCategory}</span>
            ${isUnclassifiedThirdParty ? `
              <a href="https://github.com/nichu42/clearload/tree/main/dictionaries" target="_blank" rel="noopener noreferrer" class="contrib-link" title="Add this domain to our dictionaries on GitHub">
                <i class="fa-solid fa-code-fork"></i> Contribute
              </a>
            ` : ''}
          </div>
        </td>
        <td class="font-mono" style="font-size: 0.8rem;" title="${escapeHtml(r.url)}">${escapeHtml(shortUrl)}</td>
        <td class="center font-bold" style="text-transform: uppercase; font-size: 0.75rem; cursor: help;" title="${escapeHtml(TYPE_EXPLANATIONS[r.resourceType.toUpperCase()] || 'External connection request')}">${escapeHtml(r.resourceType)}</td>
        <td class="center font-mono">${escapeHtml(r.method)}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  // --- UTIL HELPERS ---
  const COOKIE_TOOLTIPS = {
    fields: {
      domain: 'The website domain that owns this item and is allowed to receive it. Leading dots (e.g. .example.com) include all subdomains.',
      storageType: 'Where the browser stores this data: Cookie (sent with HTTP requests), LocalStorage (persists across browser restarts), or SessionStorage (cleared when the tab closes).',
      category: 'The compliance purpose identified from ClearLoad\'s dictionaries (Strictly Necessary, Analytics, Marketing/Advertising, or Unknown).',
      expiration: 'When the browser automatically deletes this cookie. \'Session\' means it is cleared when the browser closes.',
      path: 'The URL path on the domain where this cookie is sent. \'/\' means it is sent on every page of the site.',
      httpOnly: 'Shields cookies from access by JavaScript, helping prevent script-based theft (XSS). Not applicable for Local/Session Storage.',
      secure: 'Ensures cookies are only sent over secure, encrypted HTTPS connections. Not applicable for Local/Session Storage.',
      sameSite: 'Controls whether cookies are sent during cross-site requests (Strict, Lax, or None). Helps defend against CSRF attacks.',
      cookieValue: 'The actual data stored by this cookie on the visitor\'s device during initial page load.',
      storageValue: 'A preview of the data written to browser storage on initial page load.',
      length: 'Total character length of the stored value.'
    },
    storageTypes: {
      Cookie: 'HTTP Cookie: small piece of data stored by the browser and automatically sent back to the server with matching requests.',
      LocalStorage: 'LocalStorage: persistent client-side key-value storage accessible via JavaScript. Stays saved even after the browser closes.',
      SessionStorage: 'SessionStorage: temporary client-side key-value storage accessible via JavaScript. Cleared automatically when the browser tab closes.'
    },
    categories: {
      'Strictly Necessary': 'Essential for core website functionality (e.g. login sessions, security tokens, shopping cart). Generally exempt from prior consent under ePrivacy.',
      'Analytics': 'Used to measure visitor traffic and usage patterns. Requires prior user consent under ePrivacy Directive Art 5(3).',
      'Marketing/Advertising': 'Used for ad targeting, retargeting, or cross-site behavioral profiling. Strictly requires prior user consent under ePrivacy and GDPR.',
      'Unknown': 'Not found in ClearLoad\'s dictionaries. Review manually to confirm whether it is strictly necessary or requires consent.'
    },
    sameSite: {
      Strict: 'SameSite=Strict: only sent on first-party requests originating from the same site. Strongest CSRF protection.',
      Lax: 'SameSite=Lax: sent on same-site requests and top-level navigations (e.g. clicking a link). Standard balanced default.',
      None: 'SameSite=None: sent on all cross-site requests (commonly used by third-party trackers and embeds). Requires the Secure flag.'
    }
  };

  function tryDecodeCookieValue(raw) {
    if (!raw) return null;
    let candidate = raw;
    try {
      const decoded = decodeURIComponent(raw);
      if (decoded !== raw) candidate = decoded;
    } catch (e) { /* malformed percent-encoding, keep raw */ }

    const trimmed = candidate.trim();
    if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
      try {
        const pretty = JSON.stringify(JSON.parse(trimmed), null, 2);
        if (pretty !== raw) return pretty;
      } catch (e) { /* not valid JSON */ }
    }
    return candidate !== raw ? candidate : null;
  }

  function openCookieDetailModal(item, isCookie) {
    const modal = document.getElementById('cookieDetailModal');
    const titleEl = document.getElementById('cookieDetailModalTitle');
    const bodyEl = document.getElementById('cookieDetailModalBody');
    if (!modal || !titleEl || !bodyEl) return;

    const storageTypeLabel = isCookie
      ? 'Cookie'
      : (item.storageType === 'LocalStorage' ? 'LocalStorage' : 'SessionStorage');
    const catClass = item.category === 'Strictly Necessary' ? 'necessary'
      : (item.category === 'Unknown' ? 'warning' : 'marketing');

    titleEl.innerHTML = `<i class="fa-solid ${isCookie ? 'fa-cookie-bite' : 'fa-database'}"></i> ${escapeHtml(item.name)}`;

    const expiresText = isCookie
      ? (item.session ? 'Session' : formatDate(item.expires))
      : 'N/A';
    const expiresTooltip = isCookie
      ? (item.session
        ? 'Session cookie: deleted automatically when the visitor closes their browser.'
        : `Persistent cookie: stays on the visitor's device until ${expiresText}.`)
      : 'Browser storage does not have a standard cookie expiration timestamp.';

    const storageTypeTooltip = COOKIE_TOOLTIPS.storageTypes[storageTypeLabel] || COOKIE_TOOLTIPS.fields.storageType;
    const categoryTooltip = COOKIE_TOOLTIPS.categories[item.category] || COOKIE_TOOLTIPS.fields.category;
    const sameSiteVal = item.sameSite || 'None';
    const sameSiteTooltip = COOKIE_TOOLTIPS.sameSite[sameSiteVal] || COOKIE_TOOLTIPS.fields.sameSite;

    const httpOnlyTooltip = item.httpOnly
      ? 'HttpOnly enabled: hidden from JavaScript (document.cookie), helping protect against XSS theft.'
      : 'HttpOnly disabled: accessible to JavaScript via document.cookie.';
    const secureTooltip = item.secure
      ? 'Secure enabled: only sent over encrypted HTTPS connections.'
      : 'Secure disabled: may be sent over unencrypted HTTP connections.';

    const flagHTML = (enabled, tooltip) => enabled
      ? `<span class="has-tooltip" title="${escapeHtml(tooltip)}"><i class="fa-solid fa-circle-check active flag-icon"></i> Yes</span>`
      : `<span class="has-tooltip" title="${escapeHtml(tooltip)}"><i class="fa-solid fa-circle-xmark inactive flag-icon"></i> No</span>`;

    const cookieFieldsHTML = isCookie ? `
      <div class="cookie-modal-field">
        <div class="cookie-modal-field-label has-tooltip" title="${escapeHtml(COOKIE_TOOLTIPS.fields.expiration)}">Expiration</div>
        <div class="cookie-modal-field-val font-mono has-tooltip" title="${escapeHtml(expiresTooltip)}">${escapeHtml(expiresText)}</div>
      </div>
      <div class="cookie-modal-field">
        <div class="cookie-modal-field-label has-tooltip" title="${escapeHtml(COOKIE_TOOLTIPS.fields.path)}">Path</div>
        <div class="cookie-modal-field-val font-mono">${escapeHtml(item.path || '/')}</div>
      </div>
      <div class="cookie-modal-field">
        <div class="cookie-modal-field-label has-tooltip" title="${escapeHtml(COOKIE_TOOLTIPS.fields.httpOnly)}">HttpOnly</div>
        <div class="cookie-modal-field-val">${flagHTML(item.httpOnly, httpOnlyTooltip)}</div>
      </div>
      <div class="cookie-modal-field">
        <div class="cookie-modal-field-label has-tooltip" title="${escapeHtml(COOKIE_TOOLTIPS.fields.secure)}">Secure</div>
        <div class="cookie-modal-field-val">${flagHTML(item.secure, secureTooltip)}</div>
      </div>
      <div class="cookie-modal-field">
        <div class="cookie-modal-field-label has-tooltip" title="${escapeHtml(COOKIE_TOOLTIPS.fields.sameSite)}">SameSite</div>
        <div class="cookie-modal-field-val"><span class="samesite-val has-tooltip" title="${escapeHtml(sameSiteTooltip)}">${escapeHtml(sameSiteVal)}</span></div>
      </div>
    ` : '';

    const issuesHTML = (isCookie && item.securityIssues && item.securityIssues.length > 0) ? `
      <div class="cookie-modal-issues">
        <div class="cookie-modal-issues-title">
          <i class="fa-solid fa-triangle-exclamation"></i> Security Issues
        </div>
        <ul>
          ${item.securityIssues.map(issue => `<li>${escapeHtml(issue)}</li>`).join('')}
        </ul>
      </div>
    ` : '';

    const rawValue = item.value !== undefined && item.value !== null ? String(item.value) : '';
    const decodedValue = tryDecodeCookieValue(rawValue);
    const valueLabel = isCookie ? 'Cookie Value' : `${storageTypeLabel} Value (preview)`;
    const valueTooltip = isCookie ? COOKIE_TOOLTIPS.fields.cookieValue : COOKIE_TOOLTIPS.fields.storageValue;
    const lengthText = rawValue.length === 0 ? 'Empty' : `${rawValue.length} char${rawValue.length === 1 ? '' : 's'}`;

    bodyEl.innerHTML = `
      ${item.description ? `<p class="cookie-modal-desc">${escapeHtml(item.description)}</p>` : ''}
      <div class="cookie-modal-grid">
        <div class="cookie-modal-field">
          <div class="cookie-modal-field-label has-tooltip" title="${escapeHtml(COOKIE_TOOLTIPS.fields.domain)}">Domain</div>
          <div class="cookie-modal-field-val font-mono">${escapeHtml(item.domain || '—')}</div>
        </div>
        <div class="cookie-modal-field">
          <div class="cookie-modal-field-label has-tooltip" title="${escapeHtml(COOKIE_TOOLTIPS.fields.storageType)}">Storage Type</div>
          <div class="cookie-modal-field-val"><span class="cat-badge unclassified has-tooltip" title="${escapeHtml(storageTypeTooltip)}">${escapeHtml(storageTypeLabel)}</span></div>
        </div>
        <div class="cookie-modal-field">
          <div class="cookie-modal-field-label has-tooltip" title="${escapeHtml(COOKIE_TOOLTIPS.fields.category)}">Category</div>
          <div class="cookie-modal-field-val">
            <span class="cat-badge ${catClass} has-tooltip" title="${escapeHtml(categoryTooltip)}">${escapeHtml(item.category)}</span>
            ${item.category === 'Unknown' ? `
              <a href="https://github.com/nichu42/clearload/tree/main/dictionaries" target="_blank" rel="noopener noreferrer" class="contrib-link" title="Help us classify this on GitHub">
                <i class="fa-solid fa-code-fork"></i> Classify
              </a>
            ` : ''}
          </div>
        </div>
        ${cookieFieldsHTML}
      </div>
      ${issuesHTML}
      <div class="cookie-value-drawer">
        <div class="cookie-value-header">
          <div class="cookie-value-meta">
            <span class="cookie-value-label has-tooltip" title="${escapeHtml(valueTooltip)}">${escapeHtml(valueLabel)}</span>
            <span class="cookie-value-pill has-tooltip" title="${escapeHtml(COOKIE_TOOLTIPS.fields.length)}">${lengthText}</span>
          </div>
          <div class="cookie-value-actions">
            ${decodedValue !== null ? `
              <button type="button" class="cookie-action-btn toggle-decode-btn" title="Toggle URL/JSON decoded view">
                <i class="fa-solid fa-code"></i> Decoded
              </button>
            ` : ''}
            ${rawValue.length > 0 ? `
              <button type="button" class="cookie-action-btn copy-value-btn" title="Copy value to clipboard">
                <i class="fa-regular fa-copy"></i> Copy
              </button>
            ` : ''}
          </div>
        </div>
        ${rawValue.length > 0
          ? `<pre class="cookie-value-code">${escapeHtml(rawValue)}</pre>`
          : `<span class="cookie-value-empty">(empty value)</span>`
        }
      </div>
    `;

    let showingDecoded = false;
    const codeEl = bodyEl.querySelector('.cookie-value-code');
    const toggleDecodeBtn = bodyEl.querySelector('.toggle-decode-btn');
    if (toggleDecodeBtn && codeEl && decodedValue !== null) {
      toggleDecodeBtn.addEventListener('click', () => {
        showingDecoded = !showingDecoded;
        codeEl.textContent = showingDecoded ? decodedValue : rawValue;
        toggleDecodeBtn.classList.toggle('active', showingDecoded);
        toggleDecodeBtn.innerHTML = showingDecoded
          ? '<i class="fa-solid fa-code"></i> Raw'
          : '<i class="fa-solid fa-code"></i> Decoded';
      });
    }

    const copyBtn = bodyEl.querySelector('.copy-value-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const textToCopy = (showingDecoded && decodedValue !== null) ? decodedValue : rawValue;
        try {
          await navigator.clipboard.writeText(textToCopy);
          copyBtn.classList.add('copied');
          copyBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copied';
          setTimeout(() => {
            copyBtn.classList.remove('copied');
            copyBtn.innerHTML = '<i class="fa-regular fa-copy"></i> Copy';
          }, 1800);
        } catch (err) {
          console.error('Failed to copy cookie value:', err);
        }
      });
    }

    modal.classList.remove('hidden');
  }

  function buildIpMeLinksHTML(host, baseDomain, ip) {
    const links = [];
    const cleanIp = ip ? String(ip).replace(/^\[|\]$/g, '').trim() : '';
    const whoisTarget = (baseDomain || host || '').replace(/^\[|\]$/g, '').trim();
    const isIpLiteral = (val) => /^(\d{1,3}\.){3}\d{1,3}$/.test(val) || val.includes(':');

    if (whoisTarget && !isIpLiteral(whoisTarget)) {
      links.push(`
        <a href="https://ip.me/whois/${encodeURIComponent(whoisTarget)}"
           target="_blank"
           rel="noopener noreferrer"
           class="ext-lookup-link"
           title="External link: Look up WHOIS registration for ${escapeHtml(whoisTarget)} via ip.me (Proton AG)">
          WHOIS <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
        </a>
      `);
    }

    if (cleanIp) {
      links.push(`
        <a href="https://ip.me/ip/${encodeURIComponent(cleanIp)}"
           target="_blank"
           rel="noopener noreferrer"
           class="ext-lookup-link"
           title="External link: Look up IP information for ${escapeHtml(cleanIp)} via ip.me (Proton AG)">
          ${escapeHtml(cleanIp)} <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
        </a>
      `);
    }

    if (links.length === 0) return '';
    return `<div class="host-lookup-links">${links.join('')}</div>`;
  }

  function formatDate(epoch) {
    if (!epoch || epoch === -1) return 'Session';
    try {
      const d = new Date(epoch * 1000);
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    } catch (e) {
      return 'Expiry Unknown';
    }
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, "&amp;")
              .replace(/</g, "&lt;")
              .replace(/>/g, "&gt;")
              .replace(/"/g, "&quot;")
              .replace(/'/g, "&#039;");
  }

  // Check for URL query parameter on load and run scan immediately
  const urlParams = new URLSearchParams(window.location.search);
  const queryUrl = urlParams.get('url');
  
  const queryHdrName = urlParams.get('hdr_name');
  const queryHdrVal = urlParams.get('hdr_val');

  let showAdvanced = false;
  if (queryHdrName) {
    customHeaderNameInput.value = queryHdrName;
    showAdvanced = true;
  }
  if (queryHdrVal) {
    customHeaderValueInput.value = queryHdrVal;
    showAdvanced = true;
  }

  // Load API Key from sessionStorage
  const savedVal = sessionStorage.getItem('clearload_access_val') || '';
  if (savedVal) {
    credentialField.value = savedVal;
    showAdvanced = true;
  }

  // Save API Key to sessionStorage on change
  credentialField.addEventListener('input', () => {
    sessionStorage.setItem('clearload_access_val', credentialField.value.trim());
    updateMaxPagesLimitText();
    updateCrawlModeVisibility();
  });

  if (showAdvanced) {
    advancedOptionsPanel.classList.remove('hidden');
  }

  const queryMode = urlParams.get('mode') || 'single';
  if (queryMode === 'crawl') {
    setScanMode('crawl');
  }

  if (queryUrl) {
    const queryResult = cleanAndValidateUrl(queryUrl);
    if (queryResult.ok) {
      targetUrlInput.value = queryResult.url;
      if (queryMode === 'crawl') {
        runCrawlScan(queryResult.url);
      } else {
        runAuditScan(queryResult.url);
      }
    } else {
      showCategorizedError(queryResult.category, queryResult.error);
    }
  }

  function parseMarkdown(text) {
    if (!text) return '';
    let html = escapeHtml(text);
    
    // Bold: **text** or __text__
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/__([^_]+)__/g, '<strong>$1</strong>');
    
    // Italic: *text* or _text_
    html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    html = html.replace(/_([^_]+)_/g, '<em>$1</em>');
    
    // Standard link: [text](url)
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, linkText, url) => {
      let targetUrl = url.trim();
      const lowerUrl = targetUrl.toLowerCase();
      if (lowerUrl.startsWith('javascript:') || lowerUrl.startsWith('data:') || lowerUrl.startsWith('vbscript:')) {
        targetUrl = '#';
      } else if (!/^https?:\/\//i.test(targetUrl) && !targetUrl.startsWith('/') && !targetUrl.startsWith('#')) {
        targetUrl = 'https://' + targetUrl;
      }
      // URL-encode so that spaces, ampersands, and other unsafe characters
      // never produce a structurally invalid href. Without this, some browsers
      // (notably stricter desktop engines) refuse to render the <a> tag entirely
      // when the href contains unencoded spaces or entities like &amp;.
      targetUrl = encodeURI(targetUrl);
      return `<a href="${targetUrl}" target="_blank" rel="noopener noreferrer" style="color: var(--accent-color); text-decoration: none; font-weight: 500; transition: var(--transition-smooth);">${linkText}</a>`;
    });

    // Swapped link: (text)[url]
    html = html.replace(/\(([^)]+)\)\[([^\]]+)\]/g, (match, linkText, url) => {
      let targetUrl = url.trim();
      const lowerUrl = targetUrl.toLowerCase();
      if (lowerUrl.startsWith('javascript:') || lowerUrl.startsWith('data:') || lowerUrl.startsWith('vbscript:')) {
        targetUrl = '#';
      } else if (!/^https?:\/\//i.test(targetUrl) && !targetUrl.startsWith('/') && !targetUrl.startsWith('#')) {
        targetUrl = 'https://' + targetUrl;
      }
      // URL-encode so that spaces, ampersands, and other unsafe characters
      // never produce a structurally invalid href. Without this, some browsers
      // (notably stricter desktop engines) refuse to render the <a> tag entirely
      // when the href contains unencoded spaces or entities like &amp;.
      targetUrl = encodeURI(targetUrl);
      return `<a href="${targetUrl}" target="_blank" rel="noopener noreferrer" style="color: var(--accent-color); text-decoration: none; font-weight: 500; transition: var(--transition-smooth);">${linkText}</a>`;
    });
    
    // Convert newlines to <br>
    html = html.replace(/\r?\n/g, '<br>');
    
    return html;
  }

  function updateMaxPagesLimitText() {
    const maxPagesLimitText = document.getElementById('maxPagesLimitText');
    const maxPagesInput = document.getElementById('maxPages');
    if (!maxPagesLimitText || !maxPagesInput) return;

    const isLocalhost = window.location.hostname === 'localhost' || 
                        window.location.hostname === '127.0.0.1' || 
                        window.location.hostname === '[::1]';
    const hasApiKey = credentialField && credentialField.value.trim() !== '';

    if (isLocalhost || hasApiKey || serverMaxCrawlPages === -1) {
      maxPagesLimitText.textContent = '(unrestricted)';
      maxPagesInput.removeAttribute('max');
    } else if (serverMaxCrawlPages === 0) {
      maxPagesLimitText.textContent = '(disabled for non-admins)';
      maxPagesInput.setAttribute('max', '25');
    } else {
      maxPagesLimitText.textContent = `(up to ${serverMaxCrawlPages} allowed)`;
      maxPagesInput.setAttribute('max', serverMaxCrawlPages);
    }
  }

  function updateCrawlModeVisibility() {
    const modeCrawlBtn = document.getElementById('mode-crawl');
    if (!modeCrawlBtn) return;

    const isLocalhost = window.location.hostname === 'localhost' || 
                        window.location.hostname === '127.0.0.1' || 
                        window.location.hostname === '[::1]';
    const hasApiKey = credentialField && credentialField.value.trim() !== '';

    if (serverMaxCrawlPages === 0 && !isLocalhost && !hasApiKey) {
      if (!serverHasApiKeysConfigured) {
        modeCrawlBtn.style.display = 'none';
      } else {
        modeCrawlBtn.style.display = '';
        modeCrawlBtn.classList.add('disabled');
        modeCrawlBtn.setAttribute('title', 'Site auditing is disabled on this server unless an administrator API Key is provided.');
      }
      setScanMode('single');
    } else {
      modeCrawlBtn.style.display = '';
      modeCrawlBtn.classList.remove('disabled');
      modeCrawlBtn.setAttribute('title', 'Site Audit');
    }
  }

  // Reflect the OIDC auth state from /api/status into the UI. When OIDC is
  // disabled the auth controls and gate stay hidden, so the page is unchanged.
  function applyAuthState(auth) {
    const controls = document.getElementById('authControls');
    const userMenu = document.getElementById('authUserMenu');
    const userName = document.getElementById('authUserName');
    const gate = document.getElementById('authGate');
    const searchContainer = document.querySelector('.search-container');
    const loginBtn = document.getElementById('loginBtn');
    const logoutBtn = document.getElementById('logoutBtn');

    if (!auth || !auth.oidcEnabled) {
      if (controls) controls.classList.add('hidden');
      if (gate) gate.classList.add('hidden');
      return; // OIDC off — leave the default public UI intact.
    }

    if (controls) controls.classList.remove('hidden');

    if (loginBtn) {
      const label = loginBtn.querySelector('span');
      if (label && auth.providerName) label.innerText = `Sign in with ${auth.providerName}`;
      loginBtn.onclick = () => { window.location.href = auth.loginUrl || '/auth/login'; };
    }

    if (logoutBtn) {
      logoutBtn.onclick = async () => {
        try {
          const res = await fetch(auth.logoutUrl || '/auth/logout', { method: 'POST' });
          const body = await res.json().catch(() => ({}));
          if (body && body.endSessionUrl) {
            window.location.href = body.endSessionUrl;
          } else {
            window.location.reload();
          }
        } catch (e) {
          window.location.reload();
        }
      };
    }

    if (auth.authenticated) {
      // Logged in: show the user menu, reveal the scan UI, hide the gate.
      if (userMenu) userMenu.classList.remove('hidden');
      if (userName && auth.user) userName.innerText = auth.user.name || auth.user.email || auth.user.sub || 'Signed in';
      if (gate) gate.classList.add('hidden');
      if (searchContainer) searchContainer.classList.remove('hidden');
    } else {
      // Not logged in: hide the user menu and scan UI, show the sign-in gate.
      if (userMenu) userMenu.classList.add('hidden');
      if (gate) gate.classList.remove('hidden');
      if (searchContainer) searchContainer.classList.add('hidden');
    }
  }

  // Load and display version from the backend status endpoint
  async function loadAppVersion() {
    try {
      const response = await fetch('/api/status');
      const data = await response.json();
      if (data && data.version) {
        const versionEl = document.getElementById('appVersion');
        if (versionEl) {
          versionEl.innerText = `v${data.version}`;
        }
        const creditsVersionEl = document.getElementById('creditsVersion');
        if (creditsVersionEl) {
          creditsVersionEl.innerText = `v${data.version}`;
        }
      }
      if (data && data.footerText !== undefined) {
        const footerCustomEl = document.getElementById('footerCustomText');
        if (footerCustomEl) {
          footerCustomEl.innerHTML = parseMarkdown(data.footerText);
        }
      }
      if (data && data.legalLink) {
        const link = document.getElementById('legalLink');
        const wrapper = document.getElementById('legalLinkWrapper');
        if (link && wrapper) {
          link.href = data.legalLink;
          wrapper.style.display = '';
        }
      }
      if (data && respectRobotsTxtGroup && respectRobotsTxtSelect) {
        if (data.forceRespectRobotsTxt) {
          respectRobotsTxtSelect.value = 'true';
          respectRobotsTxtSelect.disabled = true;
          const opt = respectRobotsTxtSelect.querySelector('option[value="true"]');
          if (opt) {
            opt.innerText = 'Yes (Enforced by server)';
          }
        } else {
          respectRobotsTxtGroup.classList.remove('hidden');
        }
      }
      if (data && data.maxCrawlPages !== undefined) {
        serverMaxCrawlPages = data.maxCrawlPages;
      }
      if (data && data.hasApiKeysConfigured !== undefined) {
        serverHasApiKeysConfigured = data.hasApiKeysConfigured;
      }
      if (data && data.auth) {
        applyAuthState(data.auth);
      }
      updateMaxPagesLimitText();
      updateCrawlModeVisibility();
    } catch (e) {
      console.warn('Failed to load application version from backend status endpoint.');
    }
  }

  loadAppVersion();

  // About & Credits Modal Behavior
  const creditsModal = document.getElementById('creditsModal');
  const openCreditsBtn = document.getElementById('openCreditsBtn');
  const closeCreditsModalBtn = document.getElementById('closeCreditsModalBtn');
  if (openCreditsBtn && creditsModal && closeCreditsModalBtn) {
    openCreditsBtn.addEventListener('click', (e) => {
      e.preventDefault();
      creditsModal.classList.remove('hidden');
    });
    closeCreditsModalBtn.addEventListener('click', () => {
      creditsModal.classList.add('hidden');
    });
    creditsModal.addEventListener('click', (e) => {
      if (e.target === creditsModal) {
        creditsModal.classList.add('hidden');
      }
    });
  }

  // License Modal Behavior
  const licenseModal = document.getElementById('licenseModal');
  const openLicenseBtn = document.getElementById('openLicenseBtn');
  const creditsLicenseLink = document.getElementById('creditsLicenseDetailsLink');
  const closeLicenseModalBtn = document.getElementById('closeLicenseModalBtn');

  function openLicense(e) {
    e.preventDefault();
    if (creditsModal) creditsModal.classList.add('hidden'); // Close credits modal if open
    if (licenseModal) licenseModal.classList.remove('hidden');
  }

  if (licenseModal) {
    if (openLicenseBtn) openLicenseBtn.addEventListener('click', openLicense);
    if (creditsLicenseLink) creditsLicenseLink.addEventListener('click', openLicense);
    if (closeLicenseModalBtn) {
      closeLicenseModalBtn.addEventListener('click', () => {
        licenseModal.classList.add('hidden');
      });
    }
    licenseModal.addEventListener('click', (e) => {
      if (e.target === licenseModal) {
        licenseModal.classList.add('hidden');
      }
    });
  }

  // Disclaimer Modal Behavior
  const disclaimerModal = document.getElementById('disclaimerModal');
  const openDisclaimerBtn = document.getElementById('openDisclaimerBtn');
  const creditsDisclaimerLink = document.getElementById('creditsDisclaimerLink');
  const closeDisclaimerModalBtn = document.getElementById('closeDisclaimerModalBtn');

  function openDisclaimer(e) {
    e.preventDefault();
    if (creditsModal) creditsModal.classList.add('hidden'); // Close credits modal if open
    if (disclaimerModal) disclaimerModal.classList.remove('hidden');
  }

  if (disclaimerModal) {
    if (openDisclaimerBtn) openDisclaimerBtn.addEventListener('click', openDisclaimer);
    if (creditsDisclaimerLink) creditsDisclaimerLink.addEventListener('click', openDisclaimer);
    if (closeDisclaimerModalBtn) {
      closeDisclaimerModalBtn.addEventListener('click', () => {
        disclaimerModal.classList.add('hidden');
      });
    }
    disclaimerModal.addEventListener('click', (e) => {
      if (e.target === disclaimerModal) {
        disclaimerModal.classList.add('hidden');
      }
    });
  }

  // --- Dictionaries Modal Behavior & Data Logic ---
  const dictsModal = document.getElementById('dictsModal');
  const openDictsBtn = document.getElementById('openDictsBtn');
  const closeDictsModalBtn = document.getElementById('closeDictsModalBtn');
  
  let dictsCache = null;
  let activeDictTab = 'tracking';
  
  if (openDictsBtn && dictsModal && closeDictsModalBtn) {
    openDictsBtn.addEventListener('click', (e) => {
      e.preventDefault();
      dictsModal.classList.remove('hidden');
      if (!dictsCache) {
        fetchDictionaries();
      } else {
        renderActiveDictionary();
      }
    });
    
    closeDictsModalBtn.addEventListener('click', () => {
      dictsModal.classList.add('hidden');
    });
    
    dictsModal.addEventListener('click', (e) => {
      if (e.target === dictsModal) {
        dictsModal.classList.add('hidden');
      }
    });
  }
  
  const dictSearchInput = document.getElementById('dictSearchInput');
  const dictTabNav = document.getElementById('dictTabNav');
  const dictRetryBtn = document.getElementById('dictRetryBtn');
  
  if (dictSearchInput) {
    dictSearchInput.addEventListener('input', () => {
      renderActiveDictionary();
    });
  }
  
  if (dictTabNav) {
    dictTabNav.addEventListener('click', (e) => {
      const btn = e.target.closest('.tab-btn');
      if (!btn) return;
      
      document.querySelectorAll('#dictTabNav .tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeDictTab = btn.getAttribute('data-dict-tab');
      renderActiveDictionary();
    });
  }
  
  if (dictRetryBtn) {
    dictRetryBtn.addEventListener('click', () => {
      fetchDictionaries();
    });
  }
  
  async function fetchDictionaries() {
    const loadingState = document.getElementById('dictLoadingState');
    const errorState = document.getElementById('dictErrorState');
    const dataContainer = document.getElementById('dictDataContainer');
    
    if (loadingState) loadingState.classList.remove('hidden');
    if (errorState) errorState.classList.add('hidden');
    if (dataContainer) dataContainer.classList.add('hidden');
    
    try {
      const res = await fetch('/api/dictionaries');
      const data = await res.json();
      
      if (data && data.success) {
        dictsCache = data;
        
        // Update Tab Counts
        const cmpCount = Object.keys(data.cmp_mapping || {}).length;
        const trackingCount = (data.tracking_patterns || []).length;
        const cdnCount = (data.public_cdns || []).length;
        const cookieCount = Object.keys(data.cookie_definitions || {}).length;
        const widgetCount = Object.keys(data.widget_mappings || {}).length;
        let heuristicsCount = 0;
        if (data.classification_rules) {
          Object.values(data.classification_rules).forEach(catRules => {
            Object.values(catRules).forEach(arr => {
              if (Array.isArray(arr)) {
                heuristicsCount += arr.length;
              }
            });
          });
        }
        
        const cmpCountEl = document.getElementById('dictCmpCount');
        const trackingCountEl = document.getElementById('dictTrackingCount');
        const cdnCountEl = document.getElementById('dictCdnCount');
        const cookieCountEl = document.getElementById('dictCookieCount');
        const widgetCountEl = document.getElementById('dictWidgetCount');
        const heuristicsCountEl = document.getElementById('dictHeuristicsCount');
        
        if (cmpCountEl) cmpCountEl.innerText = cmpCount;
        if (trackingCountEl) trackingCountEl.innerText = trackingCount;
        if (cdnCountEl) cdnCountEl.innerText = cdnCount;
        if (cookieCountEl) cookieCountEl.innerText = cookieCount;
        if (widgetCountEl) widgetCountEl.innerText = widgetCount;
        if (heuristicsCountEl) heuristicsCountEl.innerText = heuristicsCount;
        
        if (loadingState) loadingState.classList.add('hidden');
        if (dataContainer) dataContainer.classList.remove('hidden');
        
        renderActiveDictionary();
      } else {
        throw new Error(data.error || 'Invalid server response');
      }
    } catch (err) {
      console.error('Failed to load dictionaries:', err);
      if (loadingState) loadingState.classList.add('hidden');
      if (errorState) {
        errorState.classList.remove('hidden');
        const errorMsg = document.getElementById('dictErrorMessage');
        if (errorMsg) errorMsg.innerText = `Failed to load dictionaries: ${err.message}`;
      }
    }
  }
  
  function updateTabCounts(searchVal) {
    if (!dictsCache) return;
    
    let cmpMatchCount = 0;
    Object.entries(dictsCache.cmp_mapping || {}).forEach(([domain, name]) => {
      if (!searchVal || domain.toLowerCase().includes(searchVal) || name.toLowerCase().includes(searchVal)) {
        cmpMatchCount++;
      }
    });
    
    let trackingMatchCount = 0;
    (dictsCache.tracking_patterns || []).forEach(pattern => {
      if (!searchVal || pattern.toLowerCase().includes(searchVal)) {
        trackingMatchCount++;
      }
    });
    
    let cdnMatchCount = 0;
    (dictsCache.public_cdns || []).forEach(cdn => {
      if (!searchVal || cdn.toLowerCase().includes(searchVal)) {
        cdnMatchCount++;
      }
    });
 
    let cookieMatchCount = 0;
    Object.entries(dictsCache.cookie_definitions || {}).forEach(([cookie, info]) => {
      if (!searchVal || cookie.toLowerCase().includes(searchVal) || info.description.toLowerCase().includes(searchVal) || info.category.toLowerCase().includes(searchVal)) {
        cookieMatchCount++;
      }
    });
 
    let widgetMatchCount = 0;
    Object.entries(dictsCache.widget_mappings || {}).forEach(([pattern, info]) => {
      if (!searchVal || pattern.toLowerCase().includes(searchVal) || info.name.toLowerCase().includes(searchVal) || info.category.toLowerCase().includes(searchVal)) {
        widgetMatchCount++;
      }
    });

    let heuristicsMatchCount = 0;
    if (dictsCache.classification_rules) {
      Object.entries(dictsCache.classification_rules).forEach(([category, catRules]) => {
        Object.entries(catRules).forEach(([matchType, patterns]) => {
          if (Array.isArray(patterns)) {
            const matchTypeLabel = matchType === 'domains' ? 'Domain Match'
              : matchType === 'exact' ? 'Exact Match'
              : matchType === 'includes' ? 'Includes'
              : matchType === 'starts_with' ? 'Starts With'
              : matchType;
            patterns.forEach(pattern => {
              if (!searchVal || pattern.toLowerCase().includes(searchVal) || matchTypeLabel.toLowerCase().includes(searchVal) || category.toLowerCase().includes(searchVal)) {
                heuristicsMatchCount++;
              }
            });
          }
        });
      });
    }
    
    const cmpCountEl = document.getElementById('dictCmpCount');
    const trackingCountEl = document.getElementById('dictTrackingCount');
    const cdnCountEl = document.getElementById('dictCdnCount');
    const cookieCountEl = document.getElementById('dictCookieCount');
    const widgetCountEl = document.getElementById('dictWidgetCount');
    const heuristicsCountEl = document.getElementById('dictHeuristicsCount');
    
    if (cmpCountEl) cmpCountEl.innerText = cmpMatchCount;
    if (trackingCountEl) trackingCountEl.innerText = trackingMatchCount;
    if (cdnCountEl) cdnCountEl.innerText = cdnMatchCount;
    if (cookieCountEl) cookieCountEl.innerText = cookieMatchCount;
    if (widgetCountEl) widgetCountEl.innerText = widgetMatchCount;
    if (heuristicsCountEl) heuristicsCountEl.innerText = heuristicsMatchCount;
  }
  
  function renderActiveDictionary() {
    if (!dictsCache) return;
    
    const tableHeader = document.getElementById('dictTableHeader');
    const tableBody = document.getElementById('dictTableBody');
    const noResults = document.getElementById('dictNoResults');
    const tableEl = document.getElementById('dictTable');
    const searchInput = document.getElementById('dictSearchInput');
    const searchVal = searchInput ? searchInput.value.toLowerCase().trim() : '';
    
    // Update tab counts with search results
    updateTabCounts(searchVal);
    
    if (!tableHeader || !tableBody || !noResults || !tableEl) return;
    
    tableBody.innerHTML = '';
    
    let entries = [];
    let headersHTML = '';
    
    if (activeDictTab === 'cmp') {
      headersHTML = `
        <th>Domain</th>
        <th>Consent Management Platform (CMP)</th>
        <th class="center" style="width: 220px;">Classification</th>
      `;
      
      // Filter & Format
      Object.entries(dictsCache.cmp_mapping || {}).forEach(([domain, name]) => {
        if (!searchVal || domain.toLowerCase().includes(searchVal) || name.toLowerCase().includes(searchVal)) {
          entries.push({ key: domain, val: name, badge: 'badge-non-compliant', label: 'Consent CMP' });
        }
      });
    } else if (activeDictTab === 'tracking') {
      headersHTML = `
        <th>Tracker Hostname Pattern</th>
        <th class="center" style="width: 220px;">Classification</th>
      `;
      
      (dictsCache.tracking_patterns || []).forEach(pattern => {
        if (!searchVal || pattern.toLowerCase().includes(searchVal)) {
          entries.push({ key: pattern, badge: 'badge-non-compliant', label: 'Tracker / Marketing' });
        }
      });
    } else if (activeDictTab === 'cdn') {
      headersHTML = `
        <th>CDN Hostname Pattern</th>
        <th class="center" style="width: 220px;">Classification</th>
      `;
      
      (dictsCache.public_cdns || []).forEach(cdn => {
        if (!searchVal || cdn.toLowerCase().includes(searchVal)) {
          entries.push({ key: cdn, badge: 'badge-non-compliant', label: 'Public CDN / Assets' });
        }
      });
    } else if (activeDictTab === 'cookie') {
      headersHTML = `
        <th>Cookie / Storage Key</th>
        <th>Category</th>
        <th>Purpose / Description</th>
      `;
      
      Object.entries(dictsCache.cookie_definitions || {}).forEach(([cookie, info]) => {
        if (!searchVal || cookie.toLowerCase().includes(searchVal) || info.description.toLowerCase().includes(searchVal) || info.category.toLowerCase().includes(searchVal)) {
          const badgeClass = info.category === 'Strictly Necessary' ? 'badge-compliant' 
            : (info.category === 'Unknown' || info.category === 'Needs Verification' ? 'badge-warning' : 'badge-non-compliant');
          
          entries.push({ 
            key: cookie, 
            val: info.category, 
            desc: info.description, 
            badge: badgeClass, 
            label: info.category 
          });
        }
      });
    } else if (activeDictTab === 'widget') {
      headersHTML = `
        <th>Source Pattern</th>
        <th>Widget Provider</th>
        <th class="center" style="width: 220px;">Classification</th>
      `;
      
      Object.entries(dictsCache.widget_mappings || {}).forEach(([pattern, info]) => {
        if (!searchVal || pattern.toLowerCase().includes(searchVal) || info.name.toLowerCase().includes(searchVal) || info.category.toLowerCase().includes(searchVal)) {
          entries.push({ 
            key: pattern, 
            val: info.name, 
            badge: 'badge-non-compliant', 
            label: info.category 
          });
        }
      });
    } else if (activeDictTab === 'heuristics') {
      headersHTML = `
        <th>Pattern / Rule</th>
        <th>Match Type</th>
        <th class="center" style="width: 220px;">Target Classification</th>
      `;
      
      if (dictsCache.classification_rules) {
        Object.entries(dictsCache.classification_rules).forEach(([category, catRules]) => {
          Object.entries(catRules).forEach(([matchType, patterns]) => {
            if (Array.isArray(patterns)) {
              const matchTypeLabel = matchType === 'domains' ? 'Domain Match'
                : matchType === 'exact' ? 'Exact Match'
                : matchType === 'includes' ? 'Includes'
                : matchType === 'starts_with' ? 'Starts With'
                : matchType;
                
              patterns.forEach(pattern => {
                if (!searchVal || pattern.toLowerCase().includes(searchVal) || matchTypeLabel.toLowerCase().includes(searchVal) || category.toLowerCase().includes(searchVal)) {
                  const badgeClass = category === 'Strictly Necessary' ? 'badge-compliant'
                    : (category === 'Unknown' || category === 'Needs Verification' ? 'badge-warning' : 'badge-non-compliant');
                  
                  entries.push({
                    key: pattern,
                    matchType: matchTypeLabel,
                    badge: badgeClass,
                    label: category
                  });
                }
              });
            }
          });
        });
      }
    }
    
    tableHeader.innerHTML = headersHTML;
    
    if (entries.length === 0) {
      noResults.classList.remove('hidden');
      tableEl.classList.add('hidden');
      return;
    }
    
    noResults.classList.add('hidden');
    tableEl.classList.remove('hidden');
    
    // Sort entries alphabetically by domain/pattern key
    entries.sort((a, b) => a.key.localeCompare(b.key));
    
    entries.forEach(entry => {
      const tr = document.createElement('tr');
      if (activeDictTab === 'cmp') {
        tr.innerHTML = `
          <td class="font-bold">${escapeHtml(entry.key)}</td>
          <td>${escapeHtml(entry.val)}</td>
          <td class="center"><span class="${entry.badge}">${escapeHtml(entry.label)}</span></td>
        `;
      } else if (activeDictTab === 'cookie') {
        tr.innerHTML = `
          <td class="font-bold">${escapeHtml(entry.key)}</td>
          <td><span class="${entry.badge}">${escapeHtml(entry.label)}</span></td>
          <td style="max-width: 450px; word-break: break-word;">${escapeHtml(entry.desc)}</td>
        `;
      } else if (activeDictTab === 'widget') {
        tr.innerHTML = `
          <td class="font-bold">${escapeHtml(entry.key)}</td>
          <td>${escapeHtml(entry.val)}</td>
          <td class="center"><span class="${entry.badge}">${escapeHtml(entry.label)}</span></td>
        `;
      } else if (activeDictTab === 'heuristics') {
        tr.innerHTML = `
          <td class="font-bold">${escapeHtml(entry.key)}</td>
          <td>${escapeHtml(entry.matchType)}</td>
          <td class="center"><span class="${entry.badge}">${escapeHtml(entry.label)}</span></td>
        `;
      } else {
            tr.innerHTML = `
          <td class="font-bold">${escapeHtml(entry.key)}</td>
          <td class="center"><span class="${entry.badge}">${escapeHtml(entry.label)}</span></td>
        `;
      }
      tableBody.appendChild(tr);
    });
  }

  // --- CRAWL VISUAL SITEMAP / LINK GRAPH VIEW IMPLEMENTATION ---
  let graphAnimationId = null;
  let graphNodes = [];
  let graphLinks = [];
  let graphHoveredNode = null;
  let graphDragNode = null;
  let lastWidth = 0;
  let lastHeight = 0;
  
  // Pan and zoom state
  let graphPan = { x: 0, y: 0 };
  let graphZoom = 1.0;
  let isPanning = false;
  let panStart = { x: 0, y: 0 };
  
  // Canvas & Context
  let graphCanvas = null;
  let graphCtx = null;
  let eventsBound = false;
  
  // Physics cooling (Alpha decay)
  let graphAlpha = 1.0;

  function stopGraphAnimation() {
    if (graphAnimationId) {
      cancelAnimationFrame(graphAnimationId);
      graphAnimationId = null;
    }
    hideTooltip();
  }

  function reheatGraph() {
    graphAlpha = 1.0;
    if (!graphAnimationId && !crawlGraphContainer.classList.contains('hidden')) {
      runGraphTicker();
    }
  }

  function prepareCrawlGraph(data) {
    graphCanvas = document.getElementById('crawlGraphCanvas');
    if (!graphCanvas) return;
    graphCtx = graphCanvas.getContext('2d');
    
    // Stop any existing animation loop
    stopGraphAnimation();
    
    // Extract pages that are completed or failed
    const pages = data.pages || [];
    if (pages.length === 0) return;
    
    // Setup virtual dimensions for initial coordinates
    const width = 800;
    const height = 500;
    
    // Normalize URL helper
    function getNormalizedKey(urlStr) {
      try {
        const url = new URL(urlStr);
        url.hash = '';
        url.search = '';
        let pathname = url.pathname;
        if (pathname.endsWith('/') && pathname.length > 1) {
          pathname = pathname.slice(0, -1);
        }
        return `${url.host.toLowerCase()}${pathname.toLowerCase()}`;
      } catch (e) {
        return urlStr.toLowerCase().replace(/\/$/, '');
      }
    }
    
    // Create nodes
    graphNodes = pages.map((p, idx) => {
      // Circle layout initialization
      const angle = (idx / pages.length) * Math.PI * 2;
      const radius = 180; // Spread nodes out initially in a 180px radius circle
      
      // Determine compliance category
      let statusCategory = 'failed';
      let violationsCount = 0;
      let cookiesCount = 0;
      let requestsCount = 0;
      
      if (p.status === 'completed' && p.result) {
        violationsCount = p.result.violations ? p.result.violations.length : 0;
        cookiesCount = p.result.cookies ? p.result.cookies.length : 0;
        requestsCount = p.result.summary ? p.result.summary.thirdPartyRequests : 0;
        
        if (violationsCount > 0) {
          statusCategory = 'non-compliant';
        } else if (p.result.warnings && p.result.warnings.length > 0) {
          statusCategory = 'warning';
        } else {
          statusCategory = 'compliant';
        }
      }
      
      return {
        index: idx,
        url: p.url,
        resolvedUrl: p.resolvedUrl || p.url,
        displayPath: getDisplayPath(p.resolvedUrl || p.url),
        status: p.status,
        statusCategory, // 'compliant', 'warning', 'non-compliant', 'failed'
        violationsCount,
        cookiesCount,
        requestsCount,
        x: width / 2 + Math.cos(angle) * radius + (Math.random() - 0.5) * 40,
        y: height / 2 + Math.sin(angle) * radius + (Math.random() - 0.5) * 40,
        vx: 0,
        vy: 0,
        radius: 14 // Base node hit radius
      };
    });
    
    // Create node mapping for link resolution
    const nodeMap = {};
    graphNodes.forEach(node => {
      nodeMap[getNormalizedKey(node.url)] = node;
      nodeMap[getNormalizedKey(node.resolvedUrl)] = node;
    });
    
    // Build links
    graphLinks = [];
    const seenLinks = new Set();
    
    pages.forEach((p, sourceIdx) => {
      if (p.status !== 'completed' || !p.result || !p.result.discoveredLinks) return;
      
      p.result.discoveredLinks.forEach(linkUrl => {
        const targetNode = nodeMap[getNormalizedKey(linkUrl)];
        if (targetNode && targetNode.index !== sourceIdx) {
          const key = `${sourceIdx}->${targetNode.index}`;
          if (!seenLinks.has(key)) {
            seenLinks.add(key);
            graphLinks.push({
              source: graphNodes[sourceIdx],
              target: targetNode
            });
          }
        }
      });
    });
    
    // Reset Zoom and Pan to center
    resetGraphView();
    
    // Wire up events if they haven't been wired yet
    setupGraphEvents();
  }

  function resizeGraphCanvas() {
    if (!graphCanvas) return;
    const rect = graphCanvas.parentElement.getBoundingClientRect();
    graphCanvas.width = rect.width;
    graphCanvas.height = rect.height;
  }

  function resetGraphView() {
    if (!graphCanvas) return;
    graphZoom = 1.0;
    graphPan = { x: 0, y: 0 };
    
    // If we have nodes, center them
    if (graphNodes.length > 0) {
      // Find bounding box of nodes
      let minX = Infinity, maxX = -Infinity;
      let minY = Infinity, maxY = -Infinity;
      
      graphNodes.forEach(n => {
        if (n.x < minX) minX = n.x;
        if (n.x > maxX) maxX = n.x;
        if (n.y < minY) minY = n.y;
        if (n.y > maxY) maxY = n.y;
      });
      
      const graphW = maxX - minX || 1;
      const graphH = maxY - minY || 1;
      
      const graphCenterX = minX + graphW / 2;
      const graphCenterY = minY + graphH / 2;
      
      graphPan.x = graphCanvas.width / 2 - graphCenterX;
      graphPan.y = graphCanvas.height / 2 - graphCenterY;
    }
    hideTooltip();
    drawGraph();
  }

  function updateGraphPhysics() {
    if (graphNodes.length === 0) return;
    
    const width = graphCanvas.width || 800;
    const height = graphCanvas.height || 500;
    const centerX = width / 2;
    const centerY = height / 2;
    
    const repulsion = 600;
    const attraction = 0.01;
    const restLength = 150;
    const gravity = 0.002;
    const damping = 0.82;
    
    // 1. Repulsion force between all nodes (linear dropoff, protects overlap/div-by-zero)
    for (let i = 0; i < graphNodes.length; i++) {
      const nodeA = graphNodes[i];
      for (let j = i + 1; j < graphNodes.length; j++) {
        const nodeB = graphNodes[j];
        let dx = nodeB.x - nodeA.x;
        let dy = nodeB.y - nodeA.y;
        
        // Handle exact overlaps
        if (dx === 0 && dy === 0) {
          dx = Math.random() - 0.5;
          dy = Math.random() - 0.5;
        }
        
        const distSq = dx * dx + dy * dy;
        const dist = Math.sqrt(distSq) || 0.1;
        
        if (dist < 500) {
          const force = (repulsion / (dist + 10)) * graphAlpha;
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          
          nodeA.vx -= fx;
          nodeA.vy -= fy;
          nodeB.vx += fx;
          nodeB.vy += fy;
        }
      }
    }
    
    // 2. Attraction force along links
    for (let i = 0; i < graphLinks.length; i++) {
      const link = graphLinks[i];
      const dx = link.target.x - link.source.x;
      const dy = link.target.y - link.source.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 0.1;
      
      const force = (dist - restLength) * attraction * graphAlpha;
      const fx = (dx / dist) * force;
      const fy = (dy / dist) * force;
      
      link.source.vx += fx;
      link.source.vy += fy;
      link.target.vx -= fx;
      link.target.vy -= fy;
    }
    
    // 3. Gravity towards center & update positions
    for (let i = 0; i < graphNodes.length; i++) {
      const node = graphNodes[i];
      
      if (node === graphDragNode) {
        node.vx = 0;
        node.vy = 0;
        continue;
      }
      
      const dx = centerX - node.x;
      const dy = centerY - node.y;
      
      node.vx += dx * gravity * graphAlpha;
      node.vy += dy * gravity * graphAlpha;
      
      node.vx *= damping;
      node.vy *= damping;
      
      node.x += node.vx;
      node.y += node.vy;
    }

    // 4. Collision resolution: prevent overlap completely to solve density issues
    for (let i = 0; i < graphNodes.length; i++) {
      const nodeA = graphNodes[i];
      for (let j = i + 1; j < graphNodes.length; j++) {
        const nodeB = graphNodes[j];
        let dx = nodeB.x - nodeA.x;
        let dy = nodeB.y - nodeA.y;
        if (dx === 0 && dy === 0) {
          dx = Math.random() - 0.5;
          dy = Math.random() - 0.5;
        }
        const distSq = dx * dx + dy * dy;
        const dist = Math.sqrt(distSq) || 0.1;
        
        // Comfortable margin: radius of A + radius of B + extra margin
        const minDist = nodeA.radius + nodeB.radius + 36;
        if (dist < minDist) {
          const overlap = minDist - dist;
          const pushX = (dx / dist) * overlap * 0.5;
          const pushY = (dy / dist) * overlap * 0.5;
          
          if (nodeA !== graphDragNode) {
            nodeA.x -= pushX;
            nodeA.y -= pushY;
          }
          if (nodeB !== graphDragNode) {
            nodeB.x += pushX;
            nodeB.y += pushY;
          }
        }
      }
    }
  }

  function drawGraph() {
    if (!graphCanvas || !graphCtx) return;
    
    // Clear canvas
    graphCtx.clearRect(0, 0, graphCanvas.width, graphCanvas.height);
    
    // Apply Zoom & Pan
    graphCtx.save();
    graphCtx.translate(graphPan.x, graphPan.y);
    graphCtx.scale(graphZoom, graphZoom);
    
    // 1. Draw Links
    graphLinks.forEach(link => {
      graphCtx.beginPath();
      graphCtx.moveTo(link.source.x, link.source.y);
      graphCtx.lineTo(link.target.x, link.target.y);
      
      const isHighlighted = (graphHoveredNode && (link.source === graphHoveredNode || link.target === graphHoveredNode));
      
      if (isHighlighted) {
        graphCtx.strokeStyle = 'rgba(139, 92, 246, 0.45)';
        graphCtx.lineWidth = 2.5;
      } else {
        graphCtx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        graphCtx.lineWidth = 1.2;
      }
      graphCtx.stroke();
      
      // Draw directed arrowhead near the target node boundary
      drawArrowhead(graphCtx, link.source.x, link.source.y, link.target.x, link.target.y, link.target.radius + 4, isHighlighted);
    });
    
    // 2. Draw Nodes
    graphNodes.forEach(node => {
      const isHovered = (node === graphHoveredNode);
      
      // Node Color Mapping
      let nodeColor = '#6b7280'; // failed / default
      if (node.statusCategory === 'compliant') {
        nodeColor = 'hsl(145, 80%, 45%)';
      } else if (node.statusCategory === 'warning') {
        nodeColor = 'hsl(38, 92%, 50%)';
      } else if (node.statusCategory === 'non-compliant') {
        nodeColor = 'hsl(350, 85%, 60%)';
      }
      
      graphCtx.save();
      
      // Shadow / Glow effect for hovered or non-compliant nodes
      if (isHovered) {
        graphCtx.shadowBlur = 18;
        graphCtx.shadowColor = nodeColor;
      } else if (node.statusCategory === 'non-compliant') {
        graphCtx.shadowBlur = 8;
        graphCtx.shadowColor = nodeColor;
      }
      
      // Draw outer shell (circle border)
      graphCtx.beginPath();
      graphCtx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      graphCtx.fillStyle = isHovered ? '#0b0d19' : 'rgba(11, 13, 25, 0.9)';
      graphCtx.fill();
      graphCtx.strokeStyle = nodeColor;
      graphCtx.lineWidth = isHovered ? 3.5 : 2.0;
      graphCtx.stroke();
      
      // Draw inner core
      graphCtx.beginPath();
      graphCtx.arc(node.x, node.y, node.radius * 0.45, 0, Math.PI * 2);
      graphCtx.fillStyle = nodeColor;
      graphCtx.fill();
      
      graphCtx.restore();
      
      // Draw Path Label
      graphCtx.font = isHovered ? 'bold 11px Outfit, sans-serif' : '10px Outfit, sans-serif';
      graphCtx.fillStyle = isHovered ? '#ffffff' : 'rgba(243, 244, 246, 0.85)';
      graphCtx.textAlign = 'center';
      graphCtx.textBaseline = 'top';
      
      const displayLabel = node.displayPath === '/' ? '/' : node.displayPath;
      let truncated = displayLabel;
      if (truncated.length > 25) {
        truncated = truncated.slice(0, 22) + '...';
      }
      graphCtx.fillText(truncated, node.x, node.y + node.radius + 6);
    });
    
    graphCtx.restore();
  }

  function drawArrowhead(ctx, fromX, fromY, toX, toY, offset, isHighlighted) {
    const dx = toX - fromX;
    const dy = toY - fromY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 30) return; // too close
    
    const tX = toX - (dx / dist) * offset;
    const tY = toY - (dy / dist) * offset;
    
    const angle = Math.atan2(dy, dx);
    const arrowSize = isHighlighted ? 7 : 5;
    
    ctx.save();
    ctx.translate(tX, tY);
    ctx.rotate(angle);
    
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-arrowSize, -arrowSize * 0.6);
    ctx.lineTo(-arrowSize, arrowSize * 0.6);
    ctx.closePath();
    
    ctx.fillStyle = isHighlighted ? 'rgba(139, 92, 246, 0.6)' : 'rgba(255, 255, 255, 0.15)';
    ctx.fill();
    ctx.restore();
  }

  function findNodeAt(worldX, worldY) {
    for (let i = 0; i < graphNodes.length; i++) {
      const node = graphNodes[i];
      const dx = worldX - node.x;
      const dy = worldY - node.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= node.radius + 6) {
        return node;
      }
    }
    return null;
  }

  function updateTooltip(node, screenX, screenY) {
    const tooltip = document.getElementById('graphTooltip');
    if (!tooltip) return;
    
    const urlEl = document.getElementById('tooltipUrl');
    const statusEl = document.getElementById('tooltipStatus');
    const violationsEl = document.getElementById('tooltipViolations');
    const cookiesEl = document.getElementById('tooltipCookies');
    const requestsEl = document.getElementById('tooltipRequests');
    
    urlEl.textContent = node.displayPath === '/' ? node.url : node.displayPath;
    
    statusEl.className = 'tooltip-status';
    if (node.statusCategory === 'compliant') {
      statusEl.classList.add('status-compliant');
      statusEl.textContent = 'Compliant';
    } else if (node.statusCategory === 'warning') {
      statusEl.classList.add('status-warning');
      statusEl.textContent = 'Warnings';
    } else if (node.statusCategory === 'non-compliant') {
      statusEl.classList.add('status-non-compliant');
      statusEl.textContent = 'Non-compliant';
    } else {
      statusEl.classList.add('status-failed');
      statusEl.textContent = 'Failed';
    }
    
    violationsEl.textContent = node.violationsCount;
    cookiesEl.textContent = node.cookiesCount;
    requestsEl.textContent = node.requestsCount;
    
    tooltip.classList.remove('hidden');
    
    const wrapper = document.getElementById('graphViewportWrapper');
    const wrapperRect = wrapper.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();
    
    let left = screenX + 15;
    let top = screenY - tooltipRect.height - 15;
    
    if (left + tooltipRect.width > wrapperRect.width) {
      left = screenX - tooltipRect.width - 15;
    }
    if (top < 0) {
      top = screenY + 15;
    }
    
    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
  }
  
  function hideTooltip() {
    const tooltip = document.getElementById('graphTooltip');
    if (tooltip) {
      tooltip.classList.add('hidden');
    }
  }

  function setupGraphEvents() {
    if (eventsBound) return;
    eventsBound = true;
    
    const wrapper = document.getElementById('graphViewportWrapper');
    if (!wrapper || !graphCanvas) return;
    
    wrapper.addEventListener('wheel', (e) => {
      e.preventDefault();
      const zoomFactor = 1.1;
      
      const rect = graphCanvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      
      const worldX = (mouseX - graphPan.x) / graphZoom;
      const worldY = (mouseY - graphPan.y) / graphZoom;
      
      if (e.deltaY < 0) {
        graphZoom = Math.min(graphZoom * zoomFactor, 3.5);
      } else {
        graphZoom = Math.max(graphZoom / zoomFactor, 0.35);
      }
      
      graphPan.x = mouseX - worldX * graphZoom;
      graphPan.y = mouseY - worldY * graphZoom;
      drawGraph();
    }, { passive: false });
    
    graphCanvas.addEventListener('mousedown', (e) => {
      const rect = graphCanvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      
      const worldX = (mouseX - graphPan.x) / graphZoom;
      const worldY = (mouseY - graphPan.y) / graphZoom;
      
      const clickedNode = findNodeAt(worldX, worldY);
      if (clickedNode) {
        graphDragNode = clickedNode;
        clickedNode.fx = clickedNode.x;
        clickedNode.fy = clickedNode.y;
        reheatGraph();
      } else {
        isPanning = true;
        panStart.x = mouseX - graphPan.x;
        panStart.y = mouseY - graphPan.y;
      }
    });
    
    window.addEventListener('mousemove', (e) => {
      if (!graphCanvas || !crawlGraphContainer || crawlGraphContainer.classList.contains('hidden')) return;
      
      const rect = graphCanvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      
      const worldX = (mouseX - graphPan.x) / graphZoom;
      const worldY = (mouseY - graphPan.y) / graphZoom;
      
      if (graphDragNode) {
        graphDragNode.x = worldX;
        graphDragNode.y = worldY;
        graphDragNode.fx = worldX;
        graphDragNode.fy = worldY;
        updateTooltip(graphDragNode, mouseX, mouseY);
        reheatGraph();
      } else if (isPanning) {
        graphPan.x = mouseX - panStart.x;
        graphPan.y = mouseY - panStart.y;
        drawGraph();
      } else {
        const hovered = findNodeAt(worldX, worldY);
        if (hovered !== graphHoveredNode) {
          graphHoveredNode = hovered;
          if (hovered) {
            updateTooltip(hovered, mouseX, mouseY);
          } else {
            hideTooltip();
          }
          drawGraph();
        } else if (hovered) {
          updateTooltip(hovered, mouseX, mouseY);
        }
      }
    });
    
    window.addEventListener('mouseup', (e) => {
      if (graphDragNode) {
        graphDragNode.fx = null;
        graphDragNode.fy = null;
        graphDragNode = null;
      }
      isPanning = false;
    });
    
    graphCanvas.addEventListener('click', (e) => {
      const rect = graphCanvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      
      const worldX = (mouseX - graphPan.x) / graphZoom;
      const worldY = (mouseY - graphPan.y) / graphZoom;
      
      const clickedNode = findNodeAt(worldX, worldY);
      if (clickedNode) {
        window.drillIntoPage(clickedNode.index);
      }
    });
    
    if (resetGraphBtn) {
      resetGraphBtn.addEventListener('click', resetGraphView);
    }
    
    const resizeObserver = new ResizeObserver(() => {
      if (crawlGraphContainer && !crawlGraphContainer.classList.contains('hidden')) {
        const rect = graphCanvas.parentElement.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const sizeChangedFromZero = (lastWidth === 0 || lastHeight === 0);
          resizeGraphCanvas();
          if (sizeChangedFromZero) {
            resetGraphView();
          } else {
            drawGraph();
          }
          lastWidth = rect.width;
          lastHeight = rect.height;
        }
      }
    });
    resizeObserver.observe(wrapper);
  }

  function runGraphTicker() {
    if (crawlGraphContainer.classList.contains('hidden')) {
      stopGraphAnimation();
      return;
    }
    
    updateGraphPhysics();
    drawGraph();
    
    graphAlpha *= 0.975; // Settle decay - gentler
    if (graphAlpha > 0.005) {
      graphAnimationId = requestAnimationFrame(runGraphTicker);
    } else {
      graphAlpha = 0;
      graphAnimationId = null; // Cooled down successfully
    }
  }

  // View Toggle event listeners
  if (crawlViewTableBtn && crawlViewGraphBtn) {
    crawlViewTableBtn.addEventListener('click', () => {
      crawlViewTableBtn.classList.add('active');
      crawlViewGraphBtn.classList.remove('active');
      crawlDetailsLayout.classList.remove('hidden');
      crawlGraphContainer.classList.add('hidden');
      stopGraphAnimation();
    });
    
    crawlViewGraphBtn.addEventListener('click', () => {
      crawlViewGraphBtn.classList.add('active');
      crawlViewTableBtn.classList.remove('active');
      crawlDetailsLayout.classList.add('hidden');
      crawlGraphContainer.classList.remove('hidden');
      
      resizeGraphCanvas();
      resetGraphView();
      reheatGraph();
    });
  }
});
