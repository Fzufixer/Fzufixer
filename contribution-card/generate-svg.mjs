/**
 * GitHub 기여 데이터를 SVG 카드로 생성
 *
 * @source https://github.com/dbwls99706/OpenSource-contribution-card
 */

const themes = {
  light: {
    bgGradient: ['#e8f4fc', '#f0e6fa'],
    cardBg: '#1e2130',
    cardBorder: '#2a2f45',
    iconBg: '#2d3348',
    title: '#1a1a2e',
    subtitle: '#22c55e',
    cardTitle: '#ffffff',
    cardText: '#a0a3b1',
    badge: '#22c55e',
    badgeText: '#ffffff',
    date: '#6b7280',
    dateIcon: '#22c55e',
    prNumber: '#60a5fa'
  },
  dark: {
    bgGradient: ['#1a1b26', '#24283b'],
    cardBg: '#2d3348',
    cardBorder: '#414868',
    iconBg: '#414868',
    title: '#c0caf5',
    subtitle: '#9ece6a',
    cardTitle: '#c0caf5',
    cardText: '#a9b1d6',
    badge: '#9ece6a',
    badgeText: '#1a1b26',
    date: '#565f89',
    dateIcon: '#9ece6a',
    prNumber: '#7aa2f7'
  },
  nord: {
    bgGradient: ['#2e3440', '#3b4252'],
    cardBg: '#434c5e',
    cardBorder: '#4c566a',
    iconBg: '#4c566a',
    title: '#eceff4',
    subtitle: '#a3be8c',
    cardTitle: '#eceff4',
    cardText: '#d8dee9',
    badge: '#a3be8c',
    badgeText: '#2e3440',
    date: '#d8dee9',
    dateIcon: '#a3be8c',
    prNumber: '#88c0d0'
  },
  dracula: {
    bgGradient: ['#282a36', '#44475a'],
    cardBg: '#44475a',
    cardBorder: '#6272a4',
    iconBg: '#6272a4',
    title: '#f8f8f2',
    subtitle: '#50fa7b',
    cardTitle: '#f8f8f2',
    cardText: '#bd93f9',
    badge: '#50fa7b',
    badgeText: '#282a36',
    date: '#6272a4',
    dateIcon: '#50fa7b',
    prNumber: '#8be9fd'
  },
  tokyo: {
    bgGradient: ['#1a1b26', '#16161e'],
    cardBg: '#24283b',
    cardBorder: '#414868',
    iconBg: '#414868',
    title: '#c0caf5',
    subtitle: '#73daca',
    cardTitle: '#c0caf5',
    cardText: '#9aa5ce',
    badge: '#73daca',
    badgeText: '#1a1b26',
    date: '#565f89',
    dateIcon: '#73daca',
    prNumber: '#7dcfff'
  }
};

const icons = {
  check: `<path fill-rule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clip-rule="evenodd"/>`,
  github: `<path fill-rule="evenodd" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>`,
  calendar: `<path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clip-rule="evenodd"/>`
};

const FONT_STACK = `-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif`;

function escapeXml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// Code-point 기반 truncate (이모지와 non-BMP 문자 안전)
function truncate(str, len) {
  if (!str) return '';
  const chars = [...str];
  return chars.length > len ? chars.slice(0, len).join('') + '...' : str;
}

// Intl.DateTimeFormat 기반 로케일 지원 날짜 포맷
function formatDate(dateStr, locale = 'en-US') {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return '';
  try {
    return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric' }).format(date);
  } catch {
    return new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric' }).format(date);
  }
}

function getContributionType(labels) {
  if (!labels || labels.length === 0) return 'Merged';
  const lowerLabels = labels.map(l => l.toLowerCase());
  if (lowerLabels.some(l => l.includes('bug') || l.includes('fix'))) return 'Bug Fix';
  if (lowerLabels.some(l => l.includes('feat') || l.includes('enhancement'))) return 'Feature';
  if (lowerLabels.some(l => l.includes('doc'))) return 'Docs';
  if (lowerLabels.some(l => l.includes('test'))) return 'Tests';
  if (lowerLabels.some(l => l.includes('refactor'))) return 'Refactor';
  return 'Merged';
}

// 여러 SVG가 한 문서에 inline 임베드되어도 ID/class가 충돌하지 않도록 고유 prefix 생성
function generateIdPrefix() {
  return 'c' + Math.random().toString(36).substring(2, 10);
}

// rootClass 하위로 scope한 테마 CSS 생성 — autoTheme/static을 같은 마크업으로 통합
function buildThemeCss(rootClass, theme, autoTheme) {
  const baseColors = themes[theme] || themes.light;
  const lightColors = themes.light;
  const darkColors = themes.dark;

  const classBlock = (c) => `
    .${rootClass} .bg-start { stop-color: ${c.bgGradient[0]}; }
    .${rootClass} .bg-end { stop-color: ${c.bgGradient[1]}; }
    .${rootClass} .card-bg { fill: ${c.cardBg}; }
    .${rootClass} .card-border { stroke: ${c.cardBorder}; }
    .${rootClass} .icon-bg { fill: ${c.iconBg}; }
    .${rootClass} .title-text { fill: ${c.title}; }
    .${rootClass} .subtitle-text { fill: ${c.subtitle}; }
    .${rootClass} .subtitle-icon { fill: ${c.subtitle}; }
    .${rootClass} .card-title { fill: ${c.cardTitle}; }
    .${rootClass} .pr-number { fill: ${c.prNumber}; }
    .${rootClass} .card-text { fill: ${c.cardText}; }
    .${rootClass} .badge-bg { fill: ${c.badge}; }
    .${rootClass} .badge-text { fill: ${c.badgeText}; }
    .${rootClass} .date-icon { fill: ${c.dateIcon}; }
    .${rootClass} .date-text { fill: ${c.date}; }`;

  if (autoTheme) {
    return `${classBlock(lightColors)}
    @media (prefers-color-scheme: dark) {${classBlock(darkColors)}
    }`;
  }
  return classBlock(baseColors);
}

/**
 * SVG 카드 생성 - 카드 그리드 스타일
 * @param {Object} data - 기여 데이터
 * @param {Object} options - 옵션
 * @param {string} options.theme - 테마 (light, dark, nord, dracula, tokyo)
 * @param {boolean} options.autoTheme - GitHub 테마 자동 감지 (light/dark)
 * @param {number} options.maxRepos - 최대 표시 PR 수
 * @param {number} options.width - SVG 너비
 * @param {string} options.title - 커스텀 타이틀
 * @param {string} options.sortBy - 정렬 기준 (date, count)
 * @param {number} options.monthsAgo - N개월 이내 기여만 표시
 * @param {string} options.locale - 날짜 표시 로케일 (e.g. 'en-US', 'ko-KR')
 * @param {boolean} options.hideTitle - 헤더 숨김
 * @param {boolean} options.hideBorder - 카드 테두리 숨김
 */
export function generateSVG(data, options = {}) {
  const { theme = 'light', autoTheme = false, maxRepos = 20,
    width: rawWidth = 600, title = 'Open-Source Contributions',
    sortBy = 'date', hideTitle = false, hideBorder = false } = options;
  const width = Math.max(420, rawWidth);
  const list = [...data.contributions]
    .filter(repo => repo.prs.length > 0)
    .sort((a,b) => sortBy === 'count' ? b.prs.length - a.prs.length :
      (b.latestMerge || '').localeCompare(a.latestMerge || '') || a.name.localeCompare(b.name));
  const repos = list.slice(0, maxRepos);
  if (!repos.length) return generateEmptySVG(data.username, {theme, autoTheme, width, title});

  const idPrefix = 'project-wall';
  const rootClass = 'oss-card-project-wall';
  const bgGradId = 'bgGrad-project-wall';
  const cols = 2, padding = 16, gap = 10, cardHeight = 66;
  const cardWidth = Math.floor((width - padding * 2 - gap) / cols);
  const headerHeight = hideTitle ? 0 : 53;
  const totalHeight = headerHeight + Math.ceil(repos.length / cols) * (cardHeight + gap) - gap + padding * 2;
  const css = buildThemeCss(rootClass, theme, autoTheme);
  const header = hideTitle ? '' : `
    <text class="title-text" x="${padding}" y="30" font-size="19" font-weight="700">${escapeXml(title)}</text>
    <text class="subtitle-text" x="${padding}" y="51" font-size="12" font-weight="600">${list.length} verified open-source project${list.length === 1 ? '' : 's'}</text>`;
  const cards = repos.map((repo, i) => {
    const x = padding + (i % cols) * (cardWidth + gap);
    const y = padding + headerHeight + Math.floor(i / cols) * (cardHeight + gap);
    const [owner, name] = repo.name.split('/');
    const avatar = typeof repo.avatarBase64 === 'string' && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(repo.avatarBase64)
      ? `<image href="${repo.avatarBase64}" xlink:href="${repo.avatarBase64}" width="40" height="40" clip-path="url(#avatar-${i})"/>`
      : `<text x="20" y="26" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">${escapeXml(owner[0].toUpperCase())}</text>`;
    const border = hideBorder ? '' : `<rect class="card-border" width="${cardWidth}" height="${cardHeight}" rx="10" fill="none"/>`;
    return `<g transform="translate(${x},${y})">
      <title>${escapeXml(repo.name)}</title>
      <rect class="card-bg" width="${cardWidth}" height="${cardHeight}" rx="10"/>
      ${border}
      <g transform="translate(12,13)">
        <defs><clipPath id="avatar-${i}"><rect width="40" height="40" rx="9"/></clipPath></defs>
        <rect class="icon-bg" width="40" height="40" rx="9"/>
        ${avatar}
      </g>
      <text class="card-title" x="64" y="29" font-size="15" font-weight="700">${escapeXml(truncate(name, Math.max(10, Math.floor((cardWidth-76)/8))))}</text>
      <text class="card-text" x="64" y="47" font-size="11">${escapeXml(truncate(owner, Math.max(10, Math.floor((cardWidth-76)/6.5))))}</text>
    </g>`;
  }).join('');
  const desc = `${repos.length} contributed projects: ${repos.map(r=>r.name).join(', ')}`;
  return `<svg width="${width}" height="${totalHeight}" viewBox="0 0 ${width} ${totalHeight}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" role="img" aria-label="${escapeXml(desc)}" class="${rootClass}" font-family="${FONT_STACK}">
    <title>${escapeXml(title)}</title><desc>${escapeXml(desc)}</desc>
    <style>${css}</style>
    <defs><linearGradient id="${bgGradId}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" class="bg-start"/><stop offset="100%" class="bg-end"/>
    </linearGradient></defs>
    <rect width="${width}" height="${totalHeight}" rx="14" fill="url(#${bgGradId})"/>
    ${header}${cards}
  </svg>`;
}

/**
 * 기여가 없을 때의 SVG
 */
export function generateEmptySVG(username, options = {}) {
  const { theme = 'light', autoTheme = false, width = 480, title = 'Open-Source Contributions' } = options;
  const idPrefix = generateIdPrefix();
  const rootClass = `oss-card-${idPrefix}`;
  const bgGradId = `bgGrad-${idPrefix}`;
  const height = 150;

  const themeCss = buildThemeCss(rootClass, theme, autoTheme);
  const ariaLabel = `${escapeXml(title)}: no contributions yet`;

  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${ariaLabel}" class="${rootClass}" font-family="${FONT_STACK}">
  <title>${escapeXml(title)}</title>
  <desc>No open-source contributions found for ${escapeXml(username)}</desc>
  <style>${themeCss}
  </style>
  <defs>
    <linearGradient id="${bgGradId}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" class="bg-start"/>
      <stop offset="100%" class="bg-end"/>
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#${bgGradId})" rx="16"/>
  <text class="title-text" x="30" y="45" font-size="22" font-weight="700">
    ${escapeXml(title)}
  </text>
  <text class="card-text" x="${width / 2}" y="100" font-size="14" text-anchor="middle">
    No contributions yet. Start contributing
  </text>
</svg>`;
}

