#!/usr/bin/env node
/**
 * 프로젝트 JSON(shared/assets/www-*\/content.json)의 발표 이미지·문구를
 * decks/<slug>/index.html · slides.js 소스에 동기화한다.
 *
 * 이렇게 동기화해 두면 로컬 서버 없이 decks/<slug>/index.html 을 file:// 로 직접 열어도
 * 이미지와 다국어 전환이 빌드 산출물(dist/)과 동일하게 동작한다.
 *
 * Usage: node scripts/sync-decks.js
 */

const fs = require('fs');
const path = require('path');
const { loadProjectContents, compileDeckScript, compileProjectHtml } = require('./lib/project-content');

const ROOT = path.join(__dirname, '..');

function syncDecks(root = ROOT) {
  const registryPath = path.join(root, 'decks', 'decks.json');
  const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
  const decks = (registry.decks || []).filter((deck) => deck && typeof deck.slug === 'string');
  const { contents } = loadProjectContents(root);
  const updated = [];

  for (const deck of decks) {
    const deckDir = path.join(root, 'decks', deck.slug);
    const htmlPath = path.join(deckDir, 'index.html');
    if (fs.existsSync(htmlPath)) {
      const current = fs.readFileSync(htmlPath, 'utf8');
      const next = compileProjectHtml(current, contents, deck.slug, { mode: 'source' });
      if (next !== current) {
        fs.writeFileSync(htmlPath, next);
        updated.push(path.relative(root, htmlPath));
      }
    }
    const slidesPath = path.join(deckDir, 'slides.js');
    if (fs.existsSync(slidesPath)) {
      const current = fs.readFileSync(slidesPath, 'utf8');
      const next = compileDeckScript(current, contents, deck.slug);
      if (next !== current) {
        fs.writeFileSync(slidesPath, next);
        updated.push(path.relative(root, slidesPath));
      }
    }
  }
  return updated;
}

if (require.main === module) {
  const updated = syncDecks(ROOT);
  if (updated.length) {
    console.log(`덱 소스 동기화 완료 (${updated.length}개 파일):`);
    for (const file of updated) console.log(`  - ${file}`);
  } else {
    console.log('덱 소스가 이미 최신 상태입니다.');
  }
}

module.exports = { syncDecks };
