// Atelier Paint 소개 구역: data/atelier.json 을 읽어 아이콘 칩, Google Play 배지, 영상을 그린다.
// 출시 전(released:false)에는 배지를 링크 없이 보여 주고 "곧 출시" 상태를 붙인다. 출시 때는 json 의 released 만 true 로 바꾼다.
window.Atelier = (() => {
  const BADGE = { ko: 'ko', en: 'en', ja: 'ja', 'zh-TW': 'zh-TW' }; // 언어별 공식 배지 파일 (assets/img/badge/google-play-<언어>.png)
  let cfg = null;

  async function load() {
    const res = await fetch(I18N.root + 'data/atelier.json', { cache: 'no-cache' }); // 출시 전환이 바로 보이도록 매번 재검증
    if (!res.ok) throw new Error('[atelier] atelier.json 을 불러오지 못함 (' + res.status + ')');
    const d = await res.json();
    if (d.version !== 1) throw new Error('[atelier] 지원하지 않는 버전: ' + d.version);
    if (typeof d.released !== 'boolean') throw new Error('[atelier] released 는 true/false');
    if (d.released && !d.playUrl) throw new Error('[atelier] 출시 상태에는 playUrl 이 필요함');
    if (!d.videoId || typeof d.videoId !== 'object') throw new Error('[atelier] videoId 는 언어별 객체');
    (d.features || []).forEach(f => { if (!f.id || !f.icon) throw new Error('[atelier] features 항목에 id, icon 필요'); });
    cfg = d;
    return d;
  }

  function render() {
    const t = I18N.t, lang = I18N.lang;
    if (!BADGE[lang]) throw new Error('[atelier] 배지 파일이 없는 언어: ' + lang);

    document.getElementById('atelier-feats').innerHTML = cfg.features.map(f =>
      `<li class="feat"><svg class="ico"><use href="#${f.icon}"/></svg><span>${t('atelier.f.' + f.id)}</span></li>`).join('');

    const img = `<img src="assets/img/badge/google-play-${BADGE[lang]}.png" alt="${t('atelier.badgeAlt')}" height="56" loading="lazy">`;
    const badge = cfg.released
      ? `<a class="play-badge" href="${cfg.playUrl}" target="_blank" rel="noopener">${img}</a>`
      : `<span class="play-badge off" role="img" aria-label="${t('atelier.badgeAlt')}">${img}</span>`;
    const status = cfg.released
      ? `<span class="status hatched">${t('atelier.released')}</span>`
      : `<span class="status incubating"><svg class="mini-egg"><use href="#i-egg"/></svg>${t('atelier.soon')}</span>`;
    document.getElementById('atelier-play').innerHTML = badge + status;

    // 영상 ID 가 비어 있으면 영상만 그리지 않는다 (구역은 그대로)
    const id = cfg.videoId[lang], media = document.getElementById('atelier-media'), sec = document.getElementById('atelier');
    if (id) {
      media.innerHTML = `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1" title="${t('atelier.video')}" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
        <a class="yt-link" href="${cfg.channelUrl}" target="_blank" rel="noopener"><svg class="ico"><use href="#i-youtube"/></svg>${t('atelier.channel')}</a>`;
    } else media.innerHTML = '';
    sec.classList.toggle('no-video', !id);
    document.getElementById('foot-yt').href = cfg.channelUrl;
  }

  function reveal() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const trig = { trigger: '#atelier', start: 'top 70%' };
    gsap.from('.atelier-icon', { y: 40, rotate: -6, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: trig });
    gsap.from('.atelier-title, .atelier-tag', { yPercent: 50, opacity: 0, duration: 1, stagger: .08, ease: 'expo.out', delay: .1, scrollTrigger: trig });
    gsap.from('#atelier .feat', { y: 24, opacity: 0, duration: .8, stagger: .07, ease: 'expo.out', delay: .3, scrollTrigger: trig });
    gsap.from('#atelier .play', { y: 20, opacity: 0, duration: .8, ease: 'expo.out', delay: .7, scrollTrigger: trig });
    gsap.from('#atelier .video', { clipPath: 'inset(0 100% 0 0)', duration: 1.2, ease: 'expo.out', delay: .2, scrollTrigger: trig });
  }

  document.addEventListener('langchange', () => { if (cfg) render(); });
  return { load, render, reveal };
})();
