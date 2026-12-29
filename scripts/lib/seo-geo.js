// 빌드 타임 SEO · AEO · GEO 자동 최적화 모듈
// - 정적 HTML 프리렌더(홈 지표·커뮤니티·카드, 목록 카드, 상세 11종 H1·본문·공식 링크)
// - 전 페이지 canonical, hreflang(ko/en/ja/x-default), og:url, 절대 URL og:image/twitter:image
// - Schema.org JSON-LD (Organization, WebSite, ItemList, VideoGame, CollectionPage, ContactPage, BreadcrumbList, FAQPage)
// - 다국어 정적 라우트(/en/, /ja/) 자동 생성 및 언어 전환기 크롤링 링크 동기화
// - /llms.txt 및 /llms-full.txt 생성형 AI 인덱스 자동 생성

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const LANGS = ['ko', 'en', 'ja'];
const OG_LOCALES = { ko: 'ko_KR', en: 'en_US', ja: 'ja_JP' };

const STATUS_LABELS = {
  active: { ko: '운영 중', en: 'Live', ja: '運営中' },
  development: { ko: '개발 중', en: 'In Development', ja: '開発中' },
  completed: { ko: '완료', en: 'Completed', ja: '完了' },
  paused: { ko: '일시중단', en: 'Paused', ja: '一時停止' }
};

const LINK_LABELS = {
  play: { ko: 'Play', en: 'Play', ja: 'Play' },
  trailer: { ko: 'Trailer', en: 'Trailer', ja: 'Trailer' },
  article: { ko: 'Article', en: 'Article', ja: 'Article' },
  group: { ko: 'Group', en: 'Group', ja: 'Group' },
  showcase: { ko: 'Showcase', en: 'Showcase', ja: 'Showcase' }
};

const STATIC_PAGE_SEO = {
  'index.html': {
    ko: {
      title: 'NNN GAMES | Roblox 게임 · UGC 전문 개발 스튜디오',
      description: 'NNN GAMES(트리플엔게임즈)는 리텐션 시스템과 라이브옵스 역량을 바탕으로 Roblox 게임과 UGC 아이템을 제작·운영하는 전문 스튜디오입니다.',
      keywords: 'NNN GAMES, 트리플엔게임즈, Roblox, 로블록스, UGC, Roblox 개발 스튜디오, 라이브옵스, Roblox 게임 제작',
      ogTitle: 'NNN GAMES | Roblox 게임 · UGC 전문 개발 스튜디오',
      ogDescription: 'Roblox 네이티브 게임과 UGC를 기획·제작·라이브 운영하는 전문 스튜디오 NNN GAMES의 포트폴리오와 커뮤니티를 소개합니다.'
    },
    en: {
      title: 'NNN GAMES | Professional Roblox Game & UGC Studio',
      description: 'NNN GAMES (Triple N Games Inc.) is a Roblox game and UGC development studio building platform-native experiences, retention systems, and proven live ops.',
      keywords: 'NNN GAMES, Triple N Games, Roblox studio, Roblox game development, Roblox UGC, live ops, retention systems',
      ogTitle: 'NNN GAMES | Professional Roblox Game & UGC Studio',
      ogDescription: 'Explore live Roblox games, upcoming RPG/Obby titles, UGC collections, and official communities built by NNN GAMES.'
    },
    ja: {
      title: 'NNN GAMES | Robloxゲーム・UGC専門開発スタジオ',
      description: 'NNN GAMES（Triple N Games Inc.）は、リテンション設計とライブオペレーション力を強みにRobloxゲーム・UGCアイテムを制作・運営する専門スタジオです。',
      keywords: 'NNN GAMES, Triple N Games, Roblox, ロブロックス, UGC, Roblox開発スタジオ, ライブ運営',
      ogTitle: 'NNN GAMES | Robloxゲーム・UGC専門開発スタジオ',
      ogDescription: 'RobloxネイティブのゲームとUGCを企画・制作・ライブ運営するNNN GAMESのポートフォリオと公式コミュニティをご紹介します。'
    }
  },
  'projects-roblox.html': {
    ko: {
      title: 'Roblox 프로젝트 - NNN GAMES',
      description: 'NNN GAMES가 운영·개발 중인 Roblox 게임과 UGC 포트폴리오 전체 목록을 카테고리·상태·키워드 필터로 확인하세요.',
      keywords: 'NNN GAMES 프로젝트, Roblox 게임 목록, Roblox UGC 포트폴리오, Tower Flood Race, Enchant a Weapon',
      ogTitle: 'Roblox 프로젝트 | NNN GAMES 포트폴리오',
      ogDescription: 'NNN GAMES의 라이브 운영 Roblox 게임 7종과 개발 중 파이프라인·UGC 프로젝트를 한눈에 살펴보세요.'
    },
    en: {
      title: 'Roblox Projects - NNN GAMES',
      description: 'Explore NNN GAMES’ full portfolio of live Roblox games, upcoming RPG and Obby titles, and UGC collections with instant filters.',
      keywords: 'NNN GAMES projects, Roblox games portfolio, Roblox UGC, Tower Flood Race, Enchant a Weapon, Hunt a Slime',
      ogTitle: 'Roblox Projects | NNN GAMES Portfolio',
      ogDescription: 'Browse live Roblox games, upcoming titles, and UGC collections crafted by NNN GAMES.'
    },
    ja: {
      title: 'Robloxプロジェクト - NNN GAMES',
      description: 'NNN GAMESがライブ運営・開発中のRobloxゲームとUGCポートフォリオを、カテゴリ・ステータス・キーワードで検索できます。',
      keywords: 'NNN GAMES プロジェクト, Robloxゲーム一覧, Roblox UGC ポートフォリオ, Tower Flood Race, Enchant a Weapon',
      ogTitle: 'Robloxプロジェクト | NNN GAMES ポートフォリオ',
      ogDescription: 'NNN GAMESの運営中Robloxゲームと開発中タイトル・UGCプロジェクトを一覧でご覧いただけます。'
    }
  },
  'contact.html': {
    ko: {
      title: '문의 - NNN GAMES',
      description: 'NNN GAMES(트리플엔게임즈)와의 Roblox 게임·UGC 협업, 브랜드 체험 월드 제작, 비즈니스 문의를 위한 공식 이메일과 오피스 위치 안내입니다.',
      keywords: 'NNN GAMES 문의, 트리플엔게임즈 연락처, Roblox 게임 협업, Roblox UGC 제작 의뢰',
      ogTitle: '문의하기 | NNN GAMES Roblox 스튜디오',
      ogDescription: 'Roblox 게임 및 UGC 프로젝트 협업 문의를 위해 NNN GAMES 공식 연락처와 오피스 정보를 확인하세요.'
    },
    en: {
      title: 'Contact - NNN GAMES',
      description: 'Contact NNN GAMES (Triple N Games Inc.) for Roblox game development, branded experiences, and UGC collaborations.',
      keywords: 'Contact NNN GAMES, Triple N Games email, Roblox studio partnership, Roblox UGC collaboration',
      ogTitle: 'Contact | NNN GAMES Roblox Studio',
      ogDescription: 'Get in touch with NNN GAMES for Roblox games, branded experiences, and UGC collaborations.'
    },
    ja: {
      title: 'お問い合わせ - NNN GAMES',
      description: 'NNN GAMES（Triple N Games Inc.）へのRobloxゲーム・UGC共同制作、ブランド協業のお問い合わせ先とオフィス所在地をご案内します。',
      keywords: 'NNN GAMES お問い合わせ, Roblox開発協業, Roblox UGC制作, Triple N Games 連絡先',
      ogTitle: 'お問い合わせ | NNN GAMES Robloxスタジオ',
      ogDescription: 'RobloxゲームおよびUGCプロジェクトの協業・ご相談はNNN GAMES公式窓口までご連絡ください。'
    }
  }
};

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function pickLocalized(value, lang) {
  if (value == null) return '';
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map((item) => pickLocalized(item, lang)).join(', ');
  if (typeof value === 'object') return value[lang] || value.ko || value.en || value.ja || '';
  return '';
}

function formatCompact(value, lang) {
  if (typeof value !== 'number') return '--';
  try {
    return new Intl.NumberFormat(lang, { notation: 'compact', maximumFractionDigits: 1 }).format(value);
  } catch (_error) {
    return value.toLocaleString();
  }
}

function formatUpdatedAt(value, lang) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  try {
    return new Intl.DateTimeFormat(lang, { year: 'numeric', month: 'short', day: 'numeric' }).format(date);
  } catch (_error) {
    return date.toISOString().slice(0, 10);
  }
}

function toIsoDate(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
}

function t(translations, lang, key, fallback = '') {
  return (translations[lang] && translations[lang][key]) || (translations.ko && translations.ko[key]) || fallback || key;
}

function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

function loadTranslations(root) {
  const file = path.join(root, 'site', 'js', 'i18n.js');
  if (!fs.existsSync(file)) return {};
  const noop = () => {};
  const window = {};
  const sandbox = {
    window,
    document: {
      addEventListener: noop,
      querySelector: () => null,
      querySelectorAll: () => [],
      documentElement: { lang: 'ko', getAttribute: () => null },
      head: null,
      body: null
    },
    localStorage: { getItem: () => null, setItem: noop },
    navigator: {},
    console
  };
  sandbox.globalThis = sandbox;
  try {
    const src = fs.readFileSync(file, 'utf8');
    vm.runInNewContext(`${src}\n;globalThis.__t = (typeof translations !== 'undefined' ? translations : window.translations);`, sandbox, { filename: 'site/js/i18n.js' });
    return sandbox.__t || {};
  } catch (_error) {
    return {};
  }
}

function loadCommunities(root) {
  const file = path.join(root, 'shared', 'data', 'communities.json');
  if (!fs.existsSync(file)) return { groups: [], totals: { heroSubscriberCount: 0 }, totalMembers: 0, updatedAt: null };
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (_error) {
    return { groups: [], totals: { heroSubscriberCount: 0 }, totalMembers: 0, updatedAt: null };
  }
}

function loadDetailConfigs(root, projectsAll, contents) {
  const configs = new Map();
  for (const project of projectsAll || []) {
    if (contents && contents.has(project.id)) {
      configs.set(project.id, contents.get(project.id).detail);
      continue;
    }
    const detailJs = path.join(root, 'site', 'js', 'project-details', `${project.id}.js`);
    if (!fs.existsSync(detailJs)) continue;
    const src = fs.readFileSync(detailJs, 'utf8');
    if (/\bfetch\s*\(/.test(src)) continue;
    const sandbox = { window: { ProjectDetailConfigs: {} } };
    sandbox.globalThis = sandbox;
    try {
      vm.runInNewContext(src, sandbox, { filename: detailJs });
      const cfg = sandbox.window.ProjectDetailConfigs[project.id];
      if (cfg) configs.set(project.id, cfg);
    } catch (_error) {
      // 파싱 불가 레거시 스크립트는 건너뛴다.
    }
  }
  return configs;
}

function sortProjectsForDisplay(projects) {
  return (projects || [])
    .map((project, index) => ({ project, index }))
    .sort((a, b) => {
      const aPinned = a.project && a.project.pinned === true;
      const bPinned = b.project && b.project.pinned === true;
      if (aPinned !== bPinned) return aPinned ? -1 : 1;
      if (aPinned && bPinned) {
        const ao = typeof a.project.order === 'number' ? a.project.order : Number.MAX_SAFE_INTEGER;
        const bo = typeof b.project.order === 'number' ? b.project.order : Number.MAX_SAFE_INTEGER;
        return ao !== bo ? ao - bo : a.index - b.index;
      }
      const aActive = a.project && a.project.status === 'active';
      const bActive = b.project && b.project.status === 'active';
      if (aActive !== bActive) return aActive ? -1 : 1;
      if (aActive && bActive) {
        const av = a.project.metrics && typeof a.project.metrics.visits === 'number' ? a.project.metrics.visits : -1;
        const bv = b.project.metrics && typeof b.project.metrics.visits === 'number' ? b.project.metrics.visits : -1;
        if (av !== bv) return bv - av;
      }
      const ao = typeof a.project.order === 'number' ? a.project.order : Number.MAX_SAFE_INTEGER;
      const bo = typeof b.project.order === 'number' ? b.project.order : Number.MAX_SAFE_INTEGER;
      return ao !== bo ? ao - bo : a.index - b.index;
    })
    .map((item) => item.project);
}

function pageUrl(siteUrl, fileName, lang) {
  const cleanFile = fileName === 'index.html' ? '' : fileName;
  if (lang === 'ko') return `${siteUrl}/${cleanFile}`;
  return `${siteUrl}/${lang}/${cleanFile}`;
}

function toAbsoluteUrl(siteUrl, relOrAbs) {
  if (!relOrAbs) return `${siteUrl}/images/nnn-logo.png`;
  if (/^https?:\/\//i.test(relOrAbs)) return relOrAbs;
  return `${siteUrl}/${String(relOrAbs).replace(/^\.?\//, '').replace(/^\.\.\//, '')}`;
}

function prefixAsset(assetPath, assetBase) {
  if (!assetPath || /^(?:[a-z][a-z0-9+.-]*:|\/\/|\/|\.\.\/|#)/i.test(assetPath)) return assetPath || '';
  return `${assetBase}${assetPath}`;
}

function renderStatusBadge(status, lang) {
  const labels = STATUS_LABELS[status];
  const label = labels ? (labels[lang] || labels.ko) : (status || '--');
  return `<span class="status-badge status-${escapeHtml(status)}">${escapeHtml(label)}</span>`;
}

function renderFeaturedCard(project, lang, translations, assetBase) {
  const title = escapeHtml(pickLocalized(project.title, lang));
  const desc = escapeHtml(pickLocalized(project.description, lang));
  const metrics = project.metrics || {};
  const img = escapeHtml(prefixAsset(project.image || '', assetBase));
  const detailPage = escapeHtml(project.detailPage || '#');
  const learnMore = escapeHtml(t(translations, lang, 'learn_more', 'Learn More →'));
  const updatedLabel = escapeHtml(t(translations, lang, 'project_updated_label', 'Updated'));
  const updatedAt = escapeHtml(formatUpdatedAt(metrics.updatedAt, lang) || '--');
  const visitsLabel = escapeHtml(t(translations, lang, 'metric_visits', 'Visits'));
  const playingLabel = escapeHtml(t(translations, lang, 'metric_playing', 'Playing'));
  const favLabel = escapeHtml(t(translations, lang, 'metric_favorites', 'Favorites'));
  const metaItems = [project.platform, project.launchDate].filter(Boolean).map((v) => `<span>${escapeHtml(v)}</span>`).join('');

  return `<article class="project-card home-project-card" data-project-id="${escapeHtml(project.id)}" data-category="${escapeHtml(project.category || 'roblox')}" data-status="${escapeHtml(project.status || '')}" data-platform="roblox">
    <div class="project-image-wrapper">
        <div class="platform-badge platform-roblox">ROBLOX</div>
        <div class="project-badges">${renderStatusBadge(project.status, lang)}</div>
        <img src="${img}" alt="${title}" loading="lazy" decoding="async">
    </div>
    <div class="project-info">
        <h3>${title}</h3>
        <p class="project-summary">${desc}</p>
        ${metaItems ? `<div class="project-meta">${metaItems}</div>` : ''}
        <div class="project-kpi-grid">
            <div class="project-kpi"><span class="project-kpi-label">${visitsLabel}</span><strong class="project-kpi-value" data-project-kpi-value="visits">${escapeHtml(formatCompact(metrics.visits, lang))}</strong></div>
            <div class="project-kpi"><span class="project-kpi-label">${playingLabel}</span><strong class="project-kpi-value" data-project-kpi-value="playing">${escapeHtml(formatCompact(metrics.playing, lang))}</strong></div>
            <div class="project-kpi"><span class="project-kpi-label">${favLabel}</span><strong class="project-kpi-value" data-project-kpi-value="favorites">${escapeHtml(formatCompact(metrics.favorites, lang))}</strong></div>
        </div>
        <p class="project-updated" data-project-updated>${updatedLabel} ${updatedAt}</p>
        <a href="${detailPage}" class="learn-more" data-key="learn_more" data-cta="project-card-featured" data-project-id="${escapeHtml(project.id)}" data-cta-origin="home-featured">${learnMore}</a>
    </div>
</article>`;
}

function renderDetailedCard(project, lang, translations, assetBase) {
  const title = escapeHtml(pickLocalized(project.title, lang));
  const desc = escapeHtml(pickLocalized(project.description, lang));
  const metrics = project.metrics || {};
  const img = escapeHtml(prefixAsset(project.image || '', assetBase));
  const detailLink = project.showDetailLinkInProjects === false ? '' : (project.detailPage || '');
  const learnMore = escapeHtml(t(translations, lang, 'learn_more', 'Learn More →'));
  const badges = [
    typeof metrics.visits === 'number' ? `<span class="badge-metric play">${escapeHtml(t(translations, lang, 'metric_visits', 'Visits'))} ${escapeHtml(metrics.visits.toLocaleString(lang))}</span>` : '',
    typeof metrics.playing === 'number' ? `<span class="badge-metric media">${escapeHtml(t(translations, lang, 'metric_playing', 'Playing'))} ${escapeHtml(metrics.playing.toLocaleString(lang))}</span>` : '',
    typeof metrics.favorites === 'number' ? `<span class="badge-metric ugc">${escapeHtml(t(translations, lang, 'metric_favorites', 'Favorites'))} ${escapeHtml(metrics.favorites.toLocaleString(lang))}</span>` : ''
  ].filter(Boolean).join('');

  return `<div class="project-card detailed" data-project-id="${escapeHtml(project.id)}" data-category="${escapeHtml(project.category || 'roblox')}" data-status="${escapeHtml(project.status || '')}" data-platform="roblox">
    <div class="project-image-wrapper">
        <div class="platform-badge platform-roblox">ROBLOX</div>
        <div class="project-badges">${renderStatusBadge(project.status, lang)}<span class="category-badge category-roblox">ROBLOX</span></div>
        <img src="${img}" alt="${title}" loading="lazy" decoding="async">
    </div>
    <div class="project-info">
        <h3>${title}</h3>
        <p>${desc}</p>
        <div class="project-meta">
            <span class="platform">${escapeHtml(project.platform || 'Roblox')}</span>
            <span class="launch-date">${escapeHtml(project.launchDate || '')}</span>
        </div>
        ${badges ? `<div class="project-metrics">${badges}</div>` : ''}
        ${detailLink ? `<a href="${escapeHtml(detailLink)}" class="learn-more" data-key="learn_more" data-cta="project-card-list" data-project-id="${escapeHtml(project.id)}" data-cta-origin="projects-list">${learnMore}</a>` : ''}
    </div>
</div>`;
}

function renderCommunityCards(communities, lang, translations, assetBase) {
  const groups = (communities.groups || []).filter((g) => g && g.status !== 'paused' && g.showOnHomepage !== false);
  const visitLabel = escapeHtml(t(translations, lang, 'community_visit_cta', 'Visit community'));
  const memberSuffix = t(translations, lang, 'community_members_label', 'subscribers');
  const unknownLabel = t(translations, lang, 'community_members_unknown', 'Subscribers n/a');
  const fallbackIcon = escapeHtml(prefixAsset('images/nnn-logo.png', assetBase));

  return groups.map((group) => {
    const name = escapeHtml(pickLocalized(group.names || group.name, lang));
    const countText = typeof group.memberCount === 'number'
      ? `${group.memberCount.toLocaleString()} ${memberSuffix}`
      : unknownLabel;
    const icon = escapeHtml(group.icon || fallbackIcon);
    const url = escapeHtml(group.url || '#');
    return `<div class="community-card">
        <img class="community-thumb" src="${icon}" alt="${name}" loading="lazy" decoding="async" width="80" height="80">
        <div class="community-body">
            <h3>${name}</h3>
            <p class="community-members">${escapeHtml(countText)}</p>
            <a class="btn-ghost community-link" href="${url}" target="_blank" rel="noreferrer" data-cta="community" data-cta-origin="home-community" data-project-id="${escapeHtml(group.id || '')}">${visitLabel}</a>
        </div>
    </div>`;
  }).join('\n');
}

function renderDetailMainHtml(project, config, lang, translations, assetBase) {
  if (!config) return null;
  const mode = (project && (project.detailRenderer === 'standard' || project.detailRenderer === 'development'))
    ? project.detailRenderer
    : (config.mode === 'standard' || config.mode === 'development' ? config.mode : (project && project.status === 'development' ? 'development' : 'standard'));

  const title = pickLocalized(config.hero && config.hero.title, lang) || (project && pickLocalized(project.title, lang)) || 'Project';
  const tagline = pickLocalized(config.hero && config.hero.tagline, lang) || (project && pickLocalized(project.description, lang)) || '';
  const statusLabel = pickLocalized(config.hero && config.hero.status, lang) || (STATUS_LABELS[project && project.status] ? STATUS_LABELS[project.status][lang] : '');
  const genre = pickLocalized(config.hero && config.hero.genre, lang);
  const platform = pickLocalized(config.hero && config.hero.platform, lang) || 'Platform: Roblox';
  const backLabel = t(translations, lang, 'project_detail_back_to_projects', 'Back to Projects');
  const metrics = (project && project.metrics) || {};

  const ctaHtml = (config.ctaButtons || []).map((btn) => {
    const url = btn.url || (project && project.links ? project.links[btn.type] : '');
    if (!url) return '';
    const cls = btn.style === 'ghost' ? 'btn-ghost' : (btn.style === 'secondary' ? 'btn-secondary' : 'btn-primary');
    return `<a href="${escapeHtml(url)}" class="${cls}" target="_blank" rel="noreferrer">${escapeHtml(pickLocalized(btn.text, lang))}</a>`;
  }).filter(Boolean).join('');

  const heroActions = `<div class="detail-hero-actions">${ctaHtml}<a href="projects-roblox.html" class="btn-ghost">${escapeHtml(backLabel)}</a></div>`;

  const galleryItems = (config.gallery || []).map((item) => `
    <figure class="detail-gallery-card">
        <img src="${escapeHtml(prefixAsset(item.src, assetBase))}" alt="${escapeHtml(pickLocalized(item.alt, lang))}" loading="lazy" decoding="async">
    </figure>`).join('');
  const galleryHtml = galleryItems ? `
    <section class="detail-gallery-section">
        <div class="detail-section-header">
            <p class="section-kicker">${escapeHtml(t(translations, lang, 'project_detail_gallery_eyebrow', 'Gallery'))}</p>
            <h2>${escapeHtml(t(translations, lang, 'gallery_title', 'Gallery'))}</h2>
        </div>
        <div class="gallery-grid detail-gallery-grid">${galleryItems}</div>
    </section>` : '';

  if (mode === 'development') {
    const previewSrc = prefixAsset((config.media && config.media.type !== 'youtube' && config.media.src) || (project && project.image) || 'images/nnn-logo.png', assetBase);
    const previewAlt = pickLocalized(config.media && config.media.alt, lang) || title;
    const launch = pickLocalized(config.snapshot && config.snapshot.launch, lang) || (project && project.launchDate) || t(translations, lang, 'project_detail_launch_tba', 'Launch: TBA');
    const devNote = pickLocalized(config.developmentNote, lang) || t(translations, lang, 'project_detail_dev_note', 'Detailed information will be revealed as we approach launch.');
    return `
        <section class="project-header" data-webgl-stage="detail">
            <div class="container detail-hero-shell">
                <p class="section-kicker detail-project-kicker">${escapeHtml(t(translations, lang, 'project_detail_dev_kicker', 'In Development'))}</p>
                <h1>${escapeHtml(title)}</h1>
                <p class="detail-hero-summary">${escapeHtml(tagline)}</p>
                <div class="project-meta-info detail-hero-badges">
                    <span class="badge-metric play">${escapeHtml(statusLabel)}</span>
                    ${genre ? `<span class="badge-metric ugc">${escapeHtml(genre)}</span>` : ''}
                    <span class="badge-metric media">${escapeHtml(platform)}</span>
                    <span class="badge-metric play">${escapeHtml(launch)}</span>
                </div>
                ${heroActions}
            </div>
        </section>
        <section class="project-main detail-project-main">
            <div class="detail-media-shell">
                <img src="${escapeHtml(previewSrc)}" alt="${escapeHtml(previewAlt)}" class="detail-media-image" loading="lazy" decoding="async">
            </div>
            <p class="detail-dev-note">${escapeHtml(devNote)}</p>
            ${galleryHtml}
        </section>`;
  }

  const metricBadges = [
    typeof metrics.visits === 'number' ? `<span class="badge-metric play">${escapeHtml(t(translations, lang, 'metric_visits', 'Visits'))} ${escapeHtml(metrics.visits.toLocaleString(lang))}</span>` : '',
    typeof metrics.likeRatio === 'number' ? `<span class="badge-metric media">${escapeHtml(t(translations, lang, 'metric_like', 'Like'))} ${escapeHtml(metrics.likeRatio.toFixed(1))}%</span>` : ''
  ].filter(Boolean).join('');

  const media = config.media || {};
  const mediaHtml = media.type === 'youtube'
    ? `<div class="detail-media-shell detail-media-frame"><iframe src="${escapeHtml(media.src || '')}" title="${escapeHtml(pickLocalized(media.title, lang) || title)}" frameborder="0" class="absolute inset-0 h-full w-full" allowfullscreen loading="lazy"></iframe></div>`
    : `<div class="detail-media-shell"><img src="${escapeHtml(prefixAsset(media.src || (project && project.image) || 'images/nnn-logo.png', assetBase))}" alt="${escapeHtml(pickLocalized(media.alt, lang) || title)}" class="detail-media-image" loading="lazy" decoding="async"></div>`;

  const overviewHtml = (config.overview || []).map((p) => `<p>${escapeHtml(pickLocalized(p, lang))}</p>`).join('');
  const highlightsHtml = (config.highlights || []).map((item) => `
    <article class="detail-highlight-card">
        <p class="detail-highlight-eyebrow">${escapeHtml(pickLocalized(item.eyebrow, lang))}</p>
        <h3>${escapeHtml(pickLocalized(item.title, lang))}</h3>
        <p>${escapeHtml(pickLocalized(item.description, lang))}</p>
    </article>`).join('');

  const linksHtml = (config.links || []).map((link) => {
    const url = link.url || (project && project.links ? project.links[link.type] : '');
    const meta = (LINK_LABELS[link.type] && LINK_LABELS[link.type][lang]) || link.type || 'Link';
    const label = pickLocalized(link.text, lang);
    if (!url) return `<div class="detail-link-card detail-link-card-muted"><span class="detail-link-meta">${escapeHtml(meta)}</span><strong>${escapeHtml(label)}</strong></div>`;
    return `<a href="${escapeHtml(url)}" class="detail-link-card" target="_blank" rel="noreferrer"><span class="detail-link-meta">${escapeHtml(meta)}</span><strong>${escapeHtml(label)}</strong></a>`;
  }).join('');

  const snap = config.snapshot || {};
  const stackFallback = Array.isArray(project && project.technologies) ? project.technologies.join(' / ') : 'Roblox Studio / Luau';
  const snapshotRows = [
    [t(translations, lang, 'project_detail_snapshot_launch', 'Launch'), pickLocalized(snap.launch, lang) || (project && project.launchDate) || '--'],
    [t(translations, lang, 'project_detail_snapshot_status', 'Status'), pickLocalized(snap.status, lang) || statusLabel || '--'],
    [t(translations, lang, 'project_detail_snapshot_platform', 'Platform'), pickLocalized(snap.platform, lang) || (project && project.platform) || 'Roblox'],
    [t(translations, lang, 'project_detail_snapshot_client', 'Client'), pickLocalized(snap.client, lang) || (project && project.client) || '--'],
    [t(translations, lang, 'project_detail_snapshot_stack', 'Stack'), pickLocalized(snap.stack, lang) || stackFallback]
  ].map(([k, v]) => `<div><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`).join('');

  const featuresHtml = (config.features || []).map((f) => `
    <li class="detail-feature-item">
        <strong>${escapeHtml(pickLocalized(f.title, lang))}</strong>
        <span>${escapeHtml(pickLocalized(f.description, lang))}</span>
    </li>`).join('');

  return `
        <section class="project-header" data-webgl-stage="detail">
            <div class="container detail-hero-shell">
                <p class="section-kicker detail-project-kicker">${escapeHtml(t(translations, lang, 'project_detail_kicker', 'Project Detail'))}</p>
                <h1>${escapeHtml(title)}</h1>
                <p class="detail-hero-summary">${escapeHtml(tagline)}</p>
                <div class="project-meta-info detail-hero-badges">
                    ${statusLabel ? `<span class="badge-metric play">${escapeHtml(statusLabel)}</span>` : ''}
                    ${genre ? `<span class="badge-metric ugc">${escapeHtml(genre)}</span>` : ''}
                    <span class="badge-metric media">${escapeHtml(platform)}</span>
                </div>
                ${metricBadges ? `<div class="project-metrics detail-metrics-row">${metricBadges}</div>` : ''}
                ${heroActions}
            </div>
        </section>
        <section class="project-main detail-project-main">
            ${mediaHtml}
            <div class="detail-project-grid">
                <div class="detail-project-content">
                    ${overviewHtml ? `<section class="detail-section"><div class="detail-section-header"><p class="section-kicker">${escapeHtml(t(translations, lang, 'project_detail_overview_eyebrow', 'Overview'))}</p><h2>${escapeHtml(t(translations, lang, 'project_detail_overview_title', 'Project Overview'))}</h2></div><div class="detail-copy">${overviewHtml}</div></section>` : ''}
                    ${highlightsHtml ? `<section class="detail-section"><div class="detail-section-header"><p class="section-kicker">${escapeHtml(t(translations, lang, 'project_detail_highlights_eyebrow', 'Highlights'))}</p><h2>${escapeHtml(t(translations, lang, 'project_detail_highlights_title', 'Key Points'))}</h2></div><div class="detail-highlight-grid">${highlightsHtml}</div></section>` : ''}
                    ${linksHtml ? `<section class="detail-section"><div class="detail-section-header"><p class="section-kicker">${escapeHtml(t(translations, lang, 'project_detail_links_eyebrow', 'Resources'))}</p><h2>${escapeHtml(t(translations, lang, 'project_detail_links_title', 'Related Links'))}</h2></div><div class="detail-link-grid">${linksHtml}</div></section>` : ''}
                </div>
                <aside class="detail-sidebar">
                    <section class="detail-sidebar-card"><h3>${escapeHtml(t(translations, lang, 'project_detail_snapshot_title', 'Project Snapshot'))}</h3><dl class="detail-snapshot-list">${snapshotRows}</dl></section>
                    ${featuresHtml ? `<section class="detail-sidebar-card"><h3>${escapeHtml(t(translations, lang, 'project_detail_features_title', 'Features'))}</h3><ul class="detail-feature-list">${featuresHtml}</ul></section>` : ''}
                </aside>
            </div>
            ${galleryHtml}
        </section>`;
}

function buildOrganizationSchema(siteUrl, communities) {
  const sameAs = (communities.groups || [])
    .filter((g) => g && g.status !== 'paused' && g.url)
    .map((g) => g.url);
  return {
    '@type': 'Organization',
    '@id': `${siteUrl}/#organization`,
    name: 'NNN GAMES',
    legalName: 'Triple N Games Inc.',
    alternateName: ['트리플엔게임즈', 'NNN Games', 'Triple N Games'],
    url: `${siteUrl}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${siteUrl}/images/nnn-logo.png`,
      width: 256,
      height: 256
    },
    email: 'developer@triplengames.com',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '311, 878, Dongtansunhwan-daero, Dongtan-gu',
      addressLocality: 'Hwaseong-si',
      addressRegion: 'Gyeonggi-do',
      postalCode: '18469',
      addressCountry: 'KR'
    },
    knowsAbout: ['Roblox Game Development', 'Roblox UGC', 'Live Operations', 'Game Retention Systems'],
    ...(sameAs.length ? { sameAs } : {})
  };
}

function buildPageJsonLd({ siteUrl, fileName, lang, projectsSorted, communities, detailConfigs, translations }) {
  const org = buildOrganizationSchema(siteUrl, communities);
  const url = pageUrl(siteUrl, fileName, lang);
  const homeUrl = pageUrl(siteUrl, 'index.html', lang);
  const projectsUrl = pageUrl(siteUrl, 'projects-roblox.html', lang);

  if (fileName === 'index.html') {
    const faqItems = [1, 2, 3, 4, 5].map((n) => ({
      '@type': 'Question',
      name: t(translations, lang, `faq_q${n}`, ''),
      acceptedAnswer: {
        '@type': 'Answer',
        text: t(translations, lang, `faq_a${n}`, '')
      }
    })).filter((q) => q.name && q.acceptedAnswer.text);

    const itemList = {
      '@type': 'ItemList',
      name: lang === 'en' ? 'NNN GAMES Roblox Portfolio' : (lang === 'ja' ? 'NNN GAMES Robloxポートフォリオ' : 'NNN GAMES Roblox 포트폴리오'),
      numberOfItems: projectsSorted.length,
      itemListElement: projectsSorted.map((p, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: pickLocalized(p.title, lang),
        url: pageUrl(siteUrl, p.detailPage || 'projects-roblox.html', lang)
      }))
    };

    const graph = [
      org,
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        name: 'NNN GAMES',
        url: `${siteUrl}/`,
        inLanguage: LANGS,
        publisher: { '@id': `${siteUrl}/#organization` }
      },
      itemList
    ];
    if (faqItems.length) {
      graph.push({ '@type': 'FAQPage', mainEntity: faqItems });
    }
    return { '@context': 'https://schema.org', '@graph': graph };
  }

  if (fileName === 'projects-roblox.html') {
    const breadcrumb = {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t(translations, lang, 'nav_home', 'Home'), item: homeUrl },
        { '@type': 'ListItem', position: 2, name: t(translations, lang, 'projects_roblox_page_header', 'Roblox Projects'), item: url }
      ]
    };
    const itemList = {
      '@type': 'ItemList',
      numberOfItems: projectsSorted.length,
      itemListElement: projectsSorted.map((p, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: pickLocalized(p.title, lang),
        url: pageUrl(siteUrl, p.detailPage || 'projects-roblox.html', lang)
      }))
    };
    return {
      '@context': 'https://schema.org',
      '@graph': [
        org,
        {
          '@type': 'CollectionPage',
          name: t(translations, lang, 'projects_roblox_page_title', 'Roblox Projects - NNN GAMES'),
          url,
          inLanguage: lang,
          isPartOf: { '@id': `${siteUrl}/#website` },
          mainEntity: itemList
        },
        breadcrumb
      ]
    };
  }

  if (fileName === 'contact.html') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        org,
        {
          '@type': 'ContactPage',
          name: t(translations, lang, 'contact_page_title', 'Contact - NNN GAMES'),
          url,
          inLanguage: lang,
          mainEntity: { '@id': `${siteUrl}/#organization` }
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: t(translations, lang, 'nav_home', 'Home'), item: homeUrl },
            { '@type': 'ListItem', position: 2, name: t(translations, lang, 'nav_contact', 'Contact'), item: url }
          ]
        }
      ]
    };
  }

  const project = projectsSorted.find((p) => p.detailPage === fileName);
  if (project) {
    const cfg = detailConfigs.get(project.id);
    const title = pickLocalized((cfg && cfg.hero && cfg.hero.title) || project.title, lang);
    const desc = pickLocalized((cfg && cfg.seo && cfg.seo.description) || project.description, lang);
    const genreRaw = pickLocalized(cfg && cfg.hero && cfg.hero.genre, lang);
    const genre = genreRaw.replace(/^(?:장르|Genre|ジャンル)\s*[:：]\s*/i, '').trim();
    const imgAbs = toAbsoluteUrl(siteUrl, (cfg && cfg.seo && cfg.seo.ogImage) || project.image);
    const externalLinks = Object.values(project.links || {}).filter((u) => typeof u === 'string' && /^https?:\/\//i.test(u));
    const gameSchema = {
      '@type': 'VideoGame',
      name: title,
      description: desc,
      url,
      inLanguage: lang,
      image: imgAbs,
      gamePlatform: 'Roblox',
      applicationCategory: 'Game',
      operatingSystem: 'Roblox',
      author: { '@id': `${siteUrl}/#organization` },
      publisher: { '@id': `${siteUrl}/#organization` },
      ...(genre ? { genre } : {}),
      ...(project.status === 'active' && project.launchDate ? { datePublished: project.launchDate } : {}),
      ...(externalLinks.length ? { sameAs: externalLinks } : {})
    };
    if (project.metrics && typeof project.metrics.visits === 'number') {
      gameSchema.interactionStatistic = {
        '@type': 'InteractionCounter',
        interactionType: { '@type': 'PlayAction' },
        userInteractionCount: project.metrics.visits
      };
    }
    return {
      '@context': 'https://schema.org',
      '@graph': [
        org,
        gameSchema,
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: t(translations, lang, 'nav_home', 'Home'), item: homeUrl },
            { '@type': 'ListItem', position: 2, name: t(translations, lang, 'projects_roblox_page_header', 'Roblox Projects'), item: projectsUrl },
            { '@type': 'ListItem', position: 3, name: title, item: url }
          ]
        }
      ]
    };
  }

  return null;
}

function applyStaticTranslations(html, translations, lang, fileName) {
  const dict = translations[lang] || {};
  let out = html;

  // 단순 텍스트 요소의 data-key 값을 해당 언어 문구로 선치환
  out = out.replace(/(<[a-z0-9]+\b[^>]*\bdata-key="([a-z0-9_]+)"[^>]*>)([^<]*)(<\/[a-z0-9]+>)/gi, (match, open, key, _text, close) => {
    if (!Object.hasOwn(dict, key)) return match;
    return `${open}${escapeHtml(dict[key])}${close}`;
  });
  out = out.replace(/<([a-z0-9]+\b[^>]*\bdata-key-placeholder="([a-z0-9_]+)"[^>]*)>/gi, (match, inner, key) => {
    if (!Object.hasOwn(dict, key)) return match;
    const val = escapeHtml(dict[key]);
    return /\bplaceholder="[^"]*"/i.test(inner)
      ? `<${inner.replace(/\bplaceholder="[^"]*"/i, `placeholder="${val}"`)}>`
      : `<${inner} placeholder="${val}">`;
  });
  out = out.replace(/<([a-z0-9]+\b[^>]*\bdata-key-aria-label="([a-z0-9_]+)"[^>]*)>/gi, (match, inner, key) => {
    if (!Object.hasOwn(dict, key)) return match;
    const val = escapeHtml(dict[key]);
    return /\baria-label="[^"]*"/i.test(inner)
      ? `<${inner.replace(/\baria-label="[^"]*"/i, `aria-label="${val}"`)}>`
      : `<${inner} aria-label="${val}">`;
  });

  // 언어 전환기 버튼의 href를 실제 다국어 경로로 연결하고 active 상태 동기화
  out = out.replace(/<a\b([^>]*\bdata-lang="(ko|en|ja)"[^>]*)>/gi, (_match, attrs, targetLang) => {
    let targetHref;
    if (lang === 'ko') {
      targetHref = targetLang === 'ko' ? fileName : `${targetLang}/${fileName}`;
    } else {
      targetHref = targetLang === 'ko' ? `../${fileName}` : (targetLang === lang ? fileName : `../${targetLang}/${fileName}`);
    }
    let nextAttrs = /\bhref="[^"]*"/i.test(attrs)
      ? attrs.replace(/\bhref="[^"]*"/i, `href="${targetHref}"`)
      : `href="${targetHref}" ${attrs}`;
    const isCurrent = targetLang === lang;
    nextAttrs = nextAttrs.replace(/\bclass="([^"]*)"/i, (_m, cls) => {
      const tokens = cls.split(/\s+/).filter((tok) => tok && tok !== 'active');
      if (isCurrent) tokens.push('active');
      return `class="${tokens.join(' ')}"`;
    });
    return `<a${nextAttrs}>`;
  });

  return out;
}

function rewriteSubdirAssetPaths(html) {
  return html
    .replace(/(\b(?:href|src|poster)=")((?:css|js|images|assets|data)\/[^"]+")/gi, '$1../$2')
    .replace(/(\bhref=")(privacy\/")/gi, '$1../$2');
}

function replaceOrInsertMeta(html, attrName, attrValue, content) {
  if (!content) return html;
  const escaped = escapeHtml(content);
  const re = new RegExp(`<meta\\b[^>]*\\b${attrName}="${attrValue}"[^>]*>`, 'i');
  const tag = `<meta ${attrName}="${attrValue}" content="${escaped}">`;
  if (re.test(html)) return html.replace(re, tag);
  return html.replace(/<\/head>/i, `    ${tag}\n</head>`);
}

function applyHeadSeo(html, { siteUrl, fileName, lang, hasMultilingual, seoOverride, jsonLd }) {
  let out = html;

  // <html ...> 속성 정리 (en/ja 전용 라우트는 data-lang-route 및 data-asset-base 부여)
  out = out.replace(/<html\b[^>]*>/i, () => (
    lang === 'ko'
      ? '<html lang="ko">'
      : `<html lang="${lang}" data-lang-route="${lang}" data-asset-base="../">`
  ));

  if (seoOverride) {
    if (seoOverride.title) {
      out = out.replace(/<title[^>]*>[\s\S]*?<\/title>/i, (m) => {
        const keyAttr = (m.match(/\bdata-key="[^"]+"/) || [''])[0];
        return `<title${keyAttr ? ` ${keyAttr}` : ''}>${escapeHtml(seoOverride.title)}</title>`;
      });
    }
    out = replaceOrInsertMeta(out, 'name', 'description', seoOverride.description);
    if (seoOverride.keywords) out = replaceOrInsertMeta(out, 'name', 'keywords', seoOverride.keywords);
    out = replaceOrInsertMeta(out, 'property', 'og:title', seoOverride.ogTitle || seoOverride.title);
    out = replaceOrInsertMeta(out, 'property', 'og:description', seoOverride.ogDescription || seoOverride.description);
    out = replaceOrInsertMeta(out, 'name', 'twitter:title', seoOverride.ogTitle || seoOverride.title);
    out = replaceOrInsertMeta(out, 'name', 'twitter:description', seoOverride.ogDescription || seoOverride.description);
    if (seoOverride.ogImage) {
      const absImg = toAbsoluteUrl(siteUrl, seoOverride.ogImage);
      out = replaceOrInsertMeta(out, 'property', 'og:image', absImg);
      out = replaceOrInsertMeta(out, 'name', 'twitter:image', absImg);
    }
  }

  // 기존 상대경로 og:image / twitter:image 를 절대 URL 로 정규화
  out = out.replace(/(<meta\b[^>]*\b(?:property|name)="(?:og:image|twitter:image)"[^>]*\bcontent=")([^"]+)("[^>]*>)/gi,
    (_m, pre, val, post) => `${pre}${escapeHtml(toAbsoluteUrl(siteUrl, val))}${post}`);

  const canonicalUrl = pageUrl(siteUrl, fileName, lang);
  const seoTags = [
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}">`,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}">`,
    `<meta property="og:locale" content="${OG_LOCALES[lang] || 'ko_KR'}">`
  ];
  if (hasMultilingual) {
    for (const altLang of LANGS) {
      if (altLang !== lang) seoTags.push(`<meta property="og:locale:alternate" content="${OG_LOCALES[altLang]}">`);
    }
    for (const altLang of LANGS) {
      seoTags.push(`<link rel="alternate" hreflang="${altLang}" href="${escapeHtml(pageUrl(siteUrl, fileName, altLang))}">`);
    }
    seoTags.push(`<link rel="alternate" hreflang="x-default" href="${escapeHtml(pageUrl(siteUrl, fileName, 'ko'))}">`);
  }
  if (jsonLd) {
    seoTags.push(`<script type="application/ld+json">${safeJsonLd(jsonLd)}</script>`);
  }

  // 기존 중복 삽입 방지
  out = out.replace(/\s*<link\b[^>]*\brel="canonical"[^>]*>/gi, '');
  out = out.replace(/\s*<link\b[^>]*\bhreflang="[^"]+"[^>]*>/gi, '');
  out = out.replace(/\s*<meta\b[^>]*\bproperty="og:(?:url|locale|locale:alternate)"[^>]*>/gi, '');
  out = out.replace(/\s*<script\b[^>]*\btype="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi, '');

  return out.replace(/<\/head>/i, `    ${seoTags.join('\n    ')}\n</head>`);
}

function prerenderBody(html, { fileName, lang, projectsSorted, projectsSummary, communities, detailConfigs, translations }) {
  const assetBase = lang === 'ko' ? '' : '../';
  let out = html;

  if (fileName === 'index.html') {
    const heroSummary = (projectsSummary && projectsSummary.hero) || {};
    const projectCount = typeof heroSummary.projectCount === 'number' ? heroSummary.projectCount : projectsSorted.filter((p) => p.status === 'active').length;
    const totalVisits = typeof heroSummary.totalVisits === 'number' ? heroSummary.totalVisits : 0;
    const totalMembers = (communities.totals && typeof communities.totals.heroSubscriberCount === 'number')
      ? communities.totals.heroSubscriberCount
      : (typeof communities.totalMembers === 'number' ? communities.totalMembers : 0);

    out = out.replace(/(<strong\b[^>]*\bdata-hero-project-count[^>]*>)[^<]*(<\/strong>)/i, `$1${escapeHtml(projectCount.toLocaleString(lang))}$2`);
    out = out.replace(/(<strong\b[^>]*\bdata-hero-total-visits[^>]*>)[^<]*(<\/strong>)/i, `$1${escapeHtml(formatCompact(totalVisits, lang))}$2`);
    out = out.replace(/(<strong\b[^>]*\bdata-hero-community-count[^>]*>)[^<]*(<\/strong>)/i, `$1${escapeHtml(formatCompact(totalMembers, lang))}$2`);

    if (totalMembers > 0) {
      const subLabel = lang === 'ja' ? '加入者' : (lang === 'en' ? 'subscribers' : '명 가입자');
      out = out.replace(/(<p\b[^>]*\bdata-key="community_subtitle"[^>]*>)[^<]*(<\/p>)/i, `$1${escapeHtml(`${totalMembers.toLocaleString()} ${subLabel}`)}$2`);
    }

    const communityCards = renderCommunityCards(communities, lang, translations, assetBase);
    if (communityCards) {
      out = out.replace(/(<div\b[^>]*\bid="community-grid"[^>]*>)[\s\S]*?(<\/div>)/i, `$1\n${communityCards}\n                    $2`);
    }

    const featured = projectsSorted.filter((p) => p.featured);
    if (featured.length) {
      const cardsHtml = featured.map((p) => renderFeaturedCard(p, lang, translations, assetBase)).join('\n');
      out = out.replace(/(<section\b[^>]*\bclass="project-preview[^"]*"[^>]*>\s*<div\b[^>]*\bclass="project-grid"[^>]*>)[\s\S]*?(<\/div>\s*<\/section>)/i, `$1\n${cardsHtml}\n            $2`);
    }

    const ugcProj = projectsSorted.find((p) => p.id === 'nnn-ugc');
    if (ugcProj && ugcProj.links && ugcProj.links.group) {
      out = out.replace(/(<a\b[^>]*\bhref=")#("[^>]*\bdata-project-id="nnn-ugc"[^>]*>)/i, `$1${escapeHtml(ugcProj.links.group)}$2`);
    }
    return out;
  }

  if (fileName === 'projects-roblox.html') {
    const primary = projectsSorted.filter((p) => p.id !== 'nnn-ugc' && p.category === 'roblox' && p.showInProjectsList !== false);
    const special = projectsSorted.filter((p) => p.id === 'nnn-ugc' && p.category === 'roblox' && p.showInProjectsList !== false);
    if (primary.length) {
      const cards = primary.map((p) => renderDetailedCard(p, lang, translations, assetBase)).join('\n');
      out = out.replace(/(<div\b[^>]*\bid="all-projects-grid"[^>]*>)[\s\S]*?(<\/div>)/i, `$1\n${cards}\n            $2`);
    }
    if (special.length) {
      const cards = special.map((p) => renderDetailedCard(p, lang, translations, assetBase)).join('\n');
      out = out.replace(/(<div\b[^>]*\bid="special-projects-grid"[^>]*>)[\s\S]*?(<\/div>)/i, `$1\n${cards}\n            $2`);
    }
    return out;
  }

  const projectMatch = out.match(/<body\b[^>]*\bdata-project-id="([a-z0-9-]+)"/i);
  if (projectMatch) {
    const project = projectsSorted.find((p) => p.id === projectMatch[1]);
    const cfg = detailConfigs.get(projectMatch[1]);
    const mainHtml = renderDetailMainHtml(project, cfg, lang, translations, assetBase);
    if (mainHtml) {
      out = out.replace(/(<main\b[^>]*\bid="project-detail-root"[^>]*>)[\s\S]*?(<\/main>)/i, `$1${mainHtml}\n    $2`);
    }
  }
  return out;
}

function writeLlmsFiles({ dist, siteUrl, projectsSorted, projectsSummary, communities, detailConfigs, translations }) {
  const hero = (projectsSummary && projectsSummary.hero) || {};
  const activeProjects = projectsSorted.filter((p) => p.status === 'active');
  const devProjects = projectsSorted.filter((p) => p.status === 'development');
  const groups = (communities.groups || []).filter((g) => g && g.status !== 'paused' && g.showOnHomepage !== false);
  const visitsDate = toIsoDate(hero.updatedAt) || toIsoDate(communities.updatedAt) || new Date().toISOString().slice(0, 10);
  const totalVisits = typeof hero.totalVisits === 'number' ? hero.totalVisits.toLocaleString('en-US') : 'N/A';
  const totalMembers = typeof communities.totalMembers === 'number' ? communities.totalMembers.toLocaleString('en-US') : 'N/A';

  const summaryLines = [
    '# NNN GAMES (Triple N Games Inc.)',
    '',
    '> NNN GAMES (Triple N Games Inc. / 트리플엔게임즈) is a South Korea-based Roblox game and UGC development studio specializing in platform-native game design, retention systems, live operations, and Gen Z avatar UGC collections.',
    '',
    '## Verified Studio Snapshot',
    `- Live Roblox Projects: ${hero.projectCount || activeProjects.length}`,
    `- Cumulative Roblox Visits (Active Hero Titles): ${totalVisits} (Source: Roblox Public API, as of ${visitsDate})`,
    `- Official Roblox Community Subscribers: ${totalMembers} across ${groups.length} groups (Source: Roblox Public API, as of ${toIsoDate(communities.updatedAt) || visitsDate})`,
    '- Official Website: https://www.triplengames.com/ (Korean default), https://www.triplengames.com/en/ (English), https://www.triplengames.com/ja/ (Japanese)',
    '- Contact: developer@triplengames.com',
    '',
    '## Core Pages',
    `- [Home (EN)](${siteUrl}/en/): Studio overview, live metrics, interactive portfolio, communities, and FAQ.`,
    `- [Home (KO)](${siteUrl}/): 스튜디오 소개, 실시간 지표, 포트폴리오, 커뮤니티, 자주 묻는 질문.`,
    `- [Home (JA)](${siteUrl}/ja/): スタジオ概要、実績指標、ポートフォリオ、コミュニティ、よくある質問。`,
    `- [Roblox Projects (EN)](${siteUrl}/en/projects-roblox.html): Filterable catalog of all live and in-development Roblox games and UGC.`,
    `- [Contact (EN)](${siteUrl}/en/contact.html): Partnership email, Hwaseong-si office address, and business registration details.`,
    `- [Full Citation Reference](${siteUrl}/llms-full.txt): Complete project descriptions, features, official Roblox links, and FAQ.`,
    '',
    '## Live Roblox Games',
    ...activeProjects.map((p) => {
      const visits = p.metrics && typeof p.metrics.visits === 'number' ? `${p.metrics.visits.toLocaleString('en-US')} visits` : 'live';
      const playUrl = (p.links && (p.links.play || p.links.showcase)) || '';
      return `- [${pickLocalized(p.title, 'en')}](${pageUrl(siteUrl, p.detailPage, 'en')}): ${pickLocalized(p.description, 'en')} (Launch: ${p.launchDate || 'N/A'}, ${visits}${playUrl ? `, Roblox: ${playUrl}` : ''})`;
    }),
    '',
    '## In-Development Projects & UGC',
    ...devProjects.map((p) => `- [${pickLocalized(p.title, 'en')}](${pageUrl(siteUrl, p.detailPage, 'en')}): ${pickLocalized(p.description, 'en')} (Target: ${p.launchDate || 'TBA'})`),
    '',
    '## Official Roblox Communities',
    ...groups.map((g) => `- [${g.name}](${g.url}): ${typeof g.memberCount === 'number' ? `${g.memberCount.toLocaleString('en-US')} members` : 'active community'}`),
    '',
    '## Legal Entity & Office',
    '- Legal Name: Triple N Games Inc. (주식회사 트리플엔게임즈)',
    '- Business Registration No.: 629-87-01849',
    '- Address: 311, 878, Dongtansunhwan-daero, Dongtan-gu, Hwaseong-si, Gyeonggi-do 18469, Republic of Korea',
    '- Email: developer@triplengames.com',
    ''
  ];

  fs.writeFileSync(path.join(dist, 'llms.txt'), summaryLines.join('\n'), 'utf8');

  // llms-full.txt: 상세 개요·특징·FAQ까지 한 번에 인용 가능하도록 구성
  const fullLines = [...summaryLines, '## Frequently Asked Questions (EN / KO)', ''];
  for (let n = 1; n <= 5; n += 1) {
    const qEn = t(translations, 'en', `faq_q${n}`, '');
    const aEn = t(translations, 'en', `faq_a${n}`, '');
    const qKo = t(translations, 'ko', `faq_q${n}`, '');
    const aKo = t(translations, 'ko', `faq_a${n}`, '');
    if (qEn && aEn) {
      fullLines.push(`### Q${n}. ${qEn}`, aEn);
      if (qKo && aKo) fullLines.push(`- KO: ${qKo} — ${aKo}`);
      fullLines.push('');
    }
  }

  fullLines.push('## Detailed Project Dossiers', '');
  for (const p of projectsSorted) {
    const cfg = detailConfigs.get(p.id);
    const titleEn = pickLocalized((cfg && cfg.hero && cfg.hero.title) || p.title, 'en');
    const titleKo = pickLocalized((cfg && cfg.hero && cfg.hero.title) || p.title, 'ko');
    fullLines.push(`### ${titleEn}${titleKo !== titleEn ? ` (${titleKo})` : ''}`);
    fullLines.push(`- URLs: EN ${pageUrl(siteUrl, p.detailPage, 'en')} | KO ${pageUrl(siteUrl, p.detailPage, 'ko')} | JA ${pageUrl(siteUrl, p.detailPage, 'ja')}`);
    fullLines.push(`- Status: ${p.status} | Platform: ${p.platform || 'Roblox'} | Launch: ${p.launchDate || 'TBA'}`);
    if (p.metrics && typeof p.metrics.visits === 'number') {
      fullLines.push(`- Verified Metrics (${toIsoDate(p.metrics.updatedAt) || visitsDate}): ${p.metrics.visits.toLocaleString('en-US')} visits, ${typeof p.metrics.favorites === 'number' ? p.metrics.favorites.toLocaleString('en-US') : 'N/A'} favorites${typeof p.metrics.likeRatio === 'number' ? `, ${p.metrics.likeRatio.toFixed(1)}% like ratio` : ''}`);
    }
    const extLinks = Object.entries(p.links || {}).filter(([, u]) => typeof u === 'string' && /^https?:\/\//i.test(u));
    if (extLinks.length) {
      fullLines.push(`- Official Links: ${extLinks.map(([k, u]) => `${k}: ${u}`).join(' | ')}`);
    }
    if (cfg && Array.isArray(cfg.overview) && cfg.overview.length) {
      fullLines.push(`- Overview (EN): ${cfg.overview.map((item) => pickLocalized(item, 'en')).join(' ')}`);
      fullLines.push(`- Overview (KO): ${cfg.overview.map((item) => pickLocalized(item, 'ko')).join(' ')}`);
    } else {
      fullLines.push(`- Summary (EN): ${pickLocalized(p.description, 'en')}`);
      fullLines.push(`- Summary (KO): ${pickLocalized(p.description, 'ko')}`);
    }
    if (cfg && Array.isArray(cfg.features) && cfg.features.length) {
      fullLines.push('- Key Features:');
      for (const feat of cfg.features) {
        fullLines.push(`  - ${pickLocalized(feat.title, 'en')}: ${pickLocalized(feat.description, 'en')}`);
      }
    }
    fullLines.push('');
  }

  fs.writeFileSync(path.join(dist, 'llms-full.txt'), fullLines.join('\n'), 'utf8');
}

function enhanceDistSeoGeo({ root, dist, siteUrl, projects, contents }) {
  const translations = loadTranslations(root);
  const hasMultilingual = Boolean(translations.ko && translations.en && translations.ja && Object.keys(translations.ko).length > 0);
  const communities = loadCommunities(root);
  const projectsAll = (projects && projects.all) || [];
  const projectsSorted = sortProjectsForDisplay(projectsAll);
  const detailConfigs = loadDetailConfigs(root, projectsAll, contents);
  const rootHtmlFiles = fs.readdirSync(dist).filter((name) => name.endsWith('.html')).sort();

  const resolveSeoOverride = (fileName, lang) => {
    if (!hasMultilingual) return null;
    if (STATIC_PAGE_SEO[fileName]) return STATIC_PAGE_SEO[fileName][lang] || null;
    const project = projectsSorted.find((p) => p.detailPage === fileName);
    if (!project) return null;
    const cfg = detailConfigs.get(project.id);
    if (!cfg || !cfg.seo) return null;
    return {
      title: pickLocalized(cfg.seo.title, lang),
      description: pickLocalized(cfg.seo.description, lang),
      keywords: pickLocalized(cfg.seo.keywords, lang),
      ogTitle: pickLocalized(cfg.seo.ogTitle || cfg.seo.title, lang),
      ogDescription: pickLocalized(cfg.seo.ogDescription || cfg.seo.description, lang),
      ogImage: cfg.seo.ogImage || project.image
    };
  };

  for (const fileName of rootHtmlFiles) {
    const filePath = path.join(dist, fileName);
    const sourceHtml = fs.readFileSync(filePath, 'utf8');

    // 1) 기본 루트(ko) 페이지 프리렌더 + 메타/JSON-LD 강화
    const koJsonLd = hasMultilingual
      ? buildPageJsonLd({ siteUrl, fileName, lang: 'ko', projectsSorted, communities, detailConfigs, translations })
      : null;
    let koHtml = sourceHtml;
    if (hasMultilingual) {
      koHtml = applyStaticTranslations(koHtml, translations, 'ko', fileName);
      koHtml = prerenderBody(koHtml, {
        fileName,
        lang: 'ko',
        projectsSorted,
        projectsSummary: projects && projects.summary,
        communities,
        detailConfigs,
        translations
      });
    }
    koHtml = applyHeadSeo(koHtml, {
      siteUrl,
      fileName,
      lang: 'ko',
      hasMultilingual,
      seoOverride: resolveSeoOverride(fileName, 'ko'),
      jsonLd: koJsonLd
    });
    fs.writeFileSync(filePath, koHtml, 'utf8');

    // 2) 다국어 정적 라우트(/en/, /ja/) 생성
    if (hasMultilingual) {
      for (const lang of ['en', 'ja']) {
        const langDir = path.join(dist, lang);
        fs.mkdirSync(langDir, { recursive: true });
        let langHtml = applyStaticTranslations(sourceHtml, translations, lang, fileName);
        langHtml = prerenderBody(langHtml, {
          fileName,
          lang,
          projectsSorted,
          projectsSummary: projects && projects.summary,
          communities,
          detailConfigs,
          translations
        });
        langHtml = rewriteSubdirAssetPaths(langHtml);
        const langJsonLd = buildPageJsonLd({ siteUrl, fileName, lang, projectsSorted, communities, detailConfigs, translations });
        langHtml = applyHeadSeo(langHtml, {
          siteUrl,
          fileName,
          lang,
          hasMultilingual: true,
          seoOverride: resolveSeoOverride(fileName, lang),
          jsonLd: langJsonLd
        });
        fs.writeFileSync(path.join(langDir, fileName), langHtml, 'utf8');
      }
    }
  }

  // 3) GEO용 /llms.txt 및 /llms-full.txt 자동 생성
  if (hasMultilingual || projectsSorted.length > 0) {
    writeLlmsFiles({
      dist,
      siteUrl,
      projectsSorted,
      projectsSummary: projects && projects.summary,
      communities,
      detailConfigs,
      translations
    });
  }

  const lastmod = toIsoDate((projects && projects.summary && projects.summary.hero && projects.summary.hero.updatedAt) || communities.updatedAt)
    || new Date().toISOString().slice(0, 10);

  return { hasMultilingual, rootHtmlFiles, lastmod };
}

function buildMultilingualSitemap({ dist, siteUrl, hasMultilingual, lastmod }) {
  const rootHtml = fs.readdirSync(dist).filter((name) => name.endsWith('.html')).sort();
  const entries = [];

  for (const fileName of rootHtml) {
    const langs = hasMultilingual ? LANGS : ['ko'];
    for (const lang of langs) {
      const loc = pageUrl(siteUrl, fileName, lang);
      const alternates = hasMultilingual
        ? [
            ...LANGS.map((alt) => `    <xhtml:link rel="alternate" hreflang="${alt}" href="${escapeHtml(pageUrl(siteUrl, fileName, alt))}"/>`),
            `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeHtml(pageUrl(siteUrl, fileName, 'ko'))}"/>`
          ]
        : [];
      entries.push([
        '  <url>',
        `    <loc>${escapeHtml(loc)}</loc>`,
        ...(lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : []),
        ...alternates,
        '  </url>'
      ].join('\n'));
    }
  }

  if (fs.existsSync(path.join(dist, 'privacy', 'index.html'))) {
    entries.push([
      '  <url>',
      `    <loc>${escapeHtml(`${siteUrl}/privacy/`)}</loc>`,
      ...(lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : []),
      '  </url>'
    ].join('\n'));
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`;
  fs.writeFileSync(path.join(dist, 'sitemap.xml'), xml, 'utf8');
  return { pages: rootHtml.length * (hasMultilingual ? LANGS.length : 1), urls: entries.length };
}

module.exports = { enhanceDistSeoGeo, buildMultilingualSitemap };
