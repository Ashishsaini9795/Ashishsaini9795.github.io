/* =========================================================================
   DrPhysioIQ — Lightweight Animated SVG Physiotherapy Exercise Guides
   Clean clinical line-art CSS animations with Play/Pause & Rep/Set cues
   ========================================================================= */

window.DrExerciseAnim = (function () {
  'use strict';

  const EXERCISES = {
    'chin-tuck': {
      kicker: 'Cervical Mobility',
      title: 'Chin Tuck (Retraction)',
      reps: '10 reps',
      sets: '3 sets',
      hold: '5s hold',
      cue: 'Gently glide your chin straight back as if making a double chin, keeping your eyes level.',
      steps: ['1. Look straight ahead', '2. Slide chin backward', '3. Hold 5s & relax'],
      svg:
        '<svg viewBox="0 0 280 160" role="img" aria-label="Animated chin tuck cervical retraction exercise">' +
          '<line x1="20" y1="142" x2="260" y2="142" stroke="var(--line-strong)" stroke-width="1.5"/>' +
          '<line x1="140" y1="18" x2="140" y2="142" stroke="var(--accent)" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.7"/>' +
          '<path d="M138 142 L138 92 Q138 82 152 82 L162 82" stroke="var(--ink-muted)" stroke-width="5" stroke-linecap="round" fill="none"/>' +
          '<line x1="144" y1="86" x2="144" y2="62" stroke="var(--ink-faint)" stroke-width="6" stroke-linecap="round"/>' +
          '<g class="ex-anim-chin">' +
            '<circle cx="150" cy="46" r="20" fill="var(--brand-soft)" stroke="var(--brand)" stroke-width="2.5"/>' +
            '<circle cx="136" cy="42" r="2.2" fill="var(--brand)"/>' +
            '<path d="M132 53 Q138 56 144 54" stroke="var(--brand)" stroke-width="2" fill="none" stroke-linecap="round"/>' +
            '<path d="M112 46 L94 46 M101 40 L94 46 L101 52" stroke="var(--accent)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
          '</g>' +
          '<text x="16" y="24" font-size="9.5" fill="var(--ink-faint)" font-family="DM Sans, sans-serif">Neutral axis</text>' +
        '</svg>'
    },
    'sciatic-glide': {
      kicker: 'Neurodynamic Glide',
      title: 'Seated Knee Extension',
      reps: '10 reps',
      sets: '2 sets',
      hold: '2s hold',
      cue: 'Sit tall, smoothly straighten one knee while gently flexing the ankle up, then lower slowly.',
      steps: ['1. Sit upright', '2. Extend knee + toes up', '3. Lower with control'],
      svg:
        '<svg viewBox="0 0 280 160" role="img" aria-label="Animated seated knee extension nerve glide exercise">' +
          '<path d="M46 142 L46 98 L108 98" stroke="var(--line-strong)" stroke-width="3" fill="none" stroke-linecap="round"/>' +
          '<line x1="20" y1="142" x2="260" y2="142" stroke="var(--line-strong)" stroke-width="1.5"/>' +
          '<circle cx="72" cy="34" r="12" fill="var(--brand-soft)" stroke="var(--brand)" stroke-width="2.2"/>' +
          '<path d="M72 47 L72 98 L118 98" stroke="var(--brand)" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
          '<g class="ex-anim-shin">' +
            '<line x1="118" y1="98" x2="118" y2="142" stroke="var(--brand)" stroke-width="5.5" stroke-linecap="round"/>' +
            '<g class="ex-anim-foot">' +
              '<line x1="118" y1="142" x2="142" y2="142" stroke="var(--accent)" stroke-width="4.5" stroke-linecap="round"/>' +
            '</g>' +
          '</g>' +
          '<circle cx="118" cy="98" r="5" fill="var(--accent)"/>' +
          '<path d="M134 114 Q162 110 174 88" stroke="var(--accent)" stroke-width="1.8" stroke-dasharray="3 3" fill="none"/>' +
        '</svg>'
    },
    'shoulder-pendulum': {
      kicker: 'Shoulder Mobility',
      title: 'Pendulum Swing',
      reps: '20 swings',
      sets: '2 sets',
      hold: 'Relaxed',
      cue: 'Lean slightly forward with one hand resting on a table. Let the sore arm hang heavy and swing gently.',
      steps: ['1. Hinge forward', '2. Relax shoulder', '3. Swing softly'],
      svg:
        '<svg viewBox="0 0 280 160" role="img" aria-label="Animated shoulder pendulum mobility exercise">' +
          '<line x1="20" y1="142" x2="260" y2="142" stroke="var(--line-strong)" stroke-width="1.5"/>' +
          '<rect x="176" y="88" width="52" height="54" rx="4" fill="none" stroke="var(--line-strong)" stroke-width="2"/>' +
          '<path d="M110 142 L106 96 L122 58" stroke="var(--ink-muted)" stroke-width="5" stroke-linecap="round" fill="none"/>' +
          '<path d="M122 58 L192 88" stroke="var(--ink-muted)" stroke-width="4" stroke-linecap="round" fill="none"/>' +
          '<circle cx="144" cy="40" r="11" fill="var(--brand-soft)" stroke="var(--brand)" stroke-width="2.2"/>' +
          '<g class="ex-anim-arm">' +
            '<line x1="122" y1="58" x2="122" y2="112" stroke="var(--brand)" stroke-width="5" stroke-linecap="round"/>' +
            '<circle cx="122" cy="115" r="4" fill="var(--accent)"/>' +
          '</g>' +
          '<path d="M96 122 Q122 134 148 122" stroke="var(--accent)" stroke-width="1.8" stroke-dasharray="3 3" fill="none"/>' +
        '</svg>'
    },
    'quad-extension': {
      kicker: 'Knee Strength',
      title: 'Seated Quad Extension',
      reps: '12 reps',
      sets: '3 sets',
      hold: '3s hold',
      cue: 'Tighten your thigh muscle to slowly lift your lower leg straight. Pause briefly at the top before lowering.',
      steps: ['1. Brace thigh', '2. Lift to straight', '3. Slow 3s lower'],
      svg:
        '<svg viewBox="0 0 280 160" role="img" aria-label="Animated seated quadriceps extension exercise">' +
          '<path d="M46 142 L46 98 L112 98" stroke="var(--line-strong)" stroke-width="3" fill="none" stroke-linecap="round"/>' +
          '<line x1="20" y1="142" x2="260" y2="142" stroke="var(--line-strong)" stroke-width="1.5"/>' +
          '<circle cx="72" cy="34" r="12" fill="var(--brand-soft)" stroke="var(--brand)" stroke-width="2.2"/>' +
          '<path d="M72 47 L72 98 L118 98" stroke="var(--brand)" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
          '<g class="ex-anim-shin">' +
            '<line x1="118" y1="98" x2="118" y2="142" stroke="var(--brand)" stroke-width="5.5" stroke-linecap="round"/>' +
            '<line x1="118" y1="142" x2="142" y2="142" stroke="var(--brand)" stroke-width="4.5" stroke-linecap="round"/>' +
          '</g>' +
          '<ellipse cx="96" cy="91" rx="14" ry="5" fill="var(--accent)" opacity="0.45"/>' +
          '<circle cx="118" cy="98" r="4.5" fill="var(--accent)"/>' +
        '</svg>'
    },
    'calf-raise': {
      kicker: 'Ankle & Foot Rehab',
      title: 'Standing Heel Raise',
      reps: '12 reps',
      sets: '3 sets',
      hold: '2s pause',
      cue: 'Hold a wall or counter for balance. Rise smoothly onto the balls of your feet, pause, and lower slowly.',
      steps: ['1. Feet hip-width', '2. Lift heels smoothly', '3. Lower slowly'],
      svg:
        '<svg viewBox="0 0 280 160" role="img" aria-label="Animated standing calf heel raise exercise">' +
          '<line x1="20" y1="144" x2="260" y2="144" stroke="var(--line-strong)" stroke-width="1.5"/>' +
          '<g class="ex-anim-calf">' +
            '<circle cx="140" cy="28" r="11" fill="var(--brand-soft)" stroke="var(--brand)" stroke-width="2.2"/>' +
            '<line x1="140" y1="40" x2="140" y2="90" stroke="var(--brand)" stroke-width="5.5" stroke-linecap="round"/>' +
            '<line x1="140" y1="90" x2="140" y2="132" stroke="var(--brand)" stroke-width="5.5" stroke-linecap="round"/>' +
            '<g class="ex-anim-ankle">' +
              '<line x1="138" y1="136" x2="162" y2="142" stroke="var(--accent)" stroke-width="4.5" stroke-linecap="round"/>' +
            '</g>' +
          '</g>' +
          '<path d="M188 124 L188 94 M182 100 L188 94 L194 100" stroke="var(--accent)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>'
    },
    'wrist-stretch': {
      kicker: 'Elbow & Wrist',
      title: 'Wrist Flexor Stretch',
      reps: '4 reps',
      sets: '2 sets',
      hold: '20s hold',
      cue: 'Keep your elbow comfortably straight and gently guide the palm back until you feel a mild forearm stretch.',
      steps: ['1. Extend elbow', '2. Gently bend wrist', '3. Hold without pain'],
      svg:
        '<svg viewBox="0 0 280 160" role="img" aria-label="Animated wrist flexor stretch exercise">' +
          '<line x1="20" y1="132" x2="260" y2="132" stroke="var(--line-strong)" stroke-width="1.5"/>' +
          '<line x1="56" y1="96" x2="146" y2="96" stroke="var(--brand)" stroke-width="8" stroke-linecap="round"/>' +
          '<g class="ex-anim-hand">' +
            '<line x1="146" y1="96" x2="188" y2="96" stroke="var(--accent)" stroke-width="6.5" stroke-linecap="round"/>' +
            '<circle cx="192" cy="96" r="4" fill="var(--accent)"/>' +
          '</g>' +
          '<circle cx="146" cy="96" r="5" fill="var(--bg-surface)" stroke="var(--brand)" stroke-width="2.5"/>' +
          '<path d="M168 62 Q186 72 188 90" stroke="var(--accent)" stroke-width="1.8" stroke-dasharray="3 3" fill="none"/>' +
        '</svg>'
    },
    'breathing-balance': {
      kicker: 'Neuro & Respiratory',
      title: 'Diaphragmatic Breathing',
      reps: '8 breaths',
      sets: '3 sets',
      hold: '4s in / 6s out',
      cue: 'Breathe slowly through your nose so your ribs and abdomen gently expand, then exhale softly through pursed lips.',
      steps: ['1. Inhale gently 4s', '2. Expand ribs softly', '3. Exhale slowly 6s'],
      svg:
        '<svg viewBox="0 0 280 160" role="img" aria-label="Animated diaphragmatic breathing exercise">' +
          '<circle cx="140" cy="30" r="12" fill="var(--brand-soft)" stroke="var(--brand)" stroke-width="2.2"/>' +
          '<path d="M116 138 L116 74 Q116 54 140 54 Q164 54 164 74 L164 138" stroke="var(--ink-muted)" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
          '<circle class="ex-anim-lung" cx="140" cy="88" r="24" fill="var(--brand)" opacity="0.5"/>' +
          '<circle cx="140" cy="88" r="10" fill="none" stroke="var(--accent)" stroke-width="1.8" stroke-dasharray="3 3"/>' +
          '<text x="192" y="84" font-size="9.5" fill="var(--ink-muted)" font-family="DM Sans, sans-serif">4s inhale</text>' +
          '<text x="192" y="99" font-size="9.5" fill="var(--ink-faint)" font-family="DM Sans, sans-serif">6s exhale</text>' +
        '</svg>'
    }
  };

  function matchKey(post) {
    const t = ((post.title || '') + ' ' + (post.category || '') + ' ' + (post.labels || []).join(' ')).toLowerCase();
    if (/neck|cervical|dowager|text neck|spondylosis|spurling/.test(t)) return 'chin-tuck';
    if (/frozen|shoulder|rotator|impingement|calcific/.test(t)) return 'shoulder-pendulum';
    if (/carpal|wrist|tennis elbow|golfer|de quervain|tinel|phalen/.test(t)) return 'wrist-stretch';
    if (/ankle|achilles|plantar|heel|shin splint|flat feet|morton/.test(t)) return 'calf-raise';
    if (/acl|tkr|knee|meniscus|patellar|jumper|runner|it band|osgood/.test(t)) return 'quad-extension';
    if (/sciatica|slr|slump|low back|lumbar|piriformis|disc|spine|ankylosing/.test(t)) return 'sciatic-glide';
    return 'breathing-balance';
  }

  function renderCard(key, isInline) {
    const ex = EXERCISES[key] || EXERCISES['breathing-balance'];
    const uid = 'ex-' + key + '-' + Math.random().toString(36).slice(2, 7);
    const titleTag = isInline ? 'h4' : 'h3';
    return (
      '<div class="ex-card' + (isInline ? ' ex-card-inline' : '') + '" id="' + uid + '">' +
        '<div class="ex-head">' +
          '<div>' +
            '<span class="ex-kicker">' + ex.kicker + '</span>' +
            '<' + titleTag + '>' + ex.title + '</' + titleTag + '>' +
          '</div>' +
          '<button type="button" class="ex-toggle" data-ex-toggle="' + uid + '" aria-label="Pause animation">' +
            '<svg class="ico ico-sm" viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>' +
            '<span>Pause</span>' +
          '</button>' +
        '</div>' +
        '<div class="ex-stage">' + ex.svg + '</div>' +
        '<div class="ex-meta">' +
          '<span class="ex-pill">' + ex.reps + '</span>' +
          '<span class="ex-pill">' + ex.sets + '</span>' +
          '<span class="ex-pill">' + ex.hold + '</span>' +
        '</div>' +
        '<p class="ex-cue">' + ex.cue + '</p>' +
        (isInline ? '<div class="ex-steps">' + ex.steps.map(function (s) { return '<span class="ex-step">' + s + '</span>'; }).join('') + '</div>' : '') +
      '</div>'
    );
  }

  function bindToggles(root) {
    (root || document).addEventListener('click', function (e) {
      const btn = e.target.closest('[data-ex-toggle]');
      if (!btn) return;
      const card = document.getElementById(btn.getAttribute('data-ex-toggle'));
      if (!card) return;
      const paused = card.classList.toggle('ex-paused');
      btn.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
      btn.innerHTML = paused
        ? '<svg class="ico ico-sm" viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4"/></svg><span>Play</span>'
        : '<svg class="ico ico-sm" viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg><span>Pause</span>';
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { bindToggles(document); });
  } else {
    bindToggles(document);
  }

  return {
    EXERCISES: EXERCISES,
    matchKey: matchKey,
    renderCard: renderCard
  };
})();
