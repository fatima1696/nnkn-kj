export function buildCaptionTrack(story, timings) {
  const fps = timings?.fps || 30;
  const track = [];
  let cursor = 0;

  for (let i = 0; i < story.shots.length; i++) {
    const shot = story.shots[i];
    const tShot = timings?.shots?.[i];
    const startFrame = tShot ? tShot.startFrame : cursor;
    const frameCount = tShot ? tShot.frameCount : Math.round((shot.durationSec || 4) * fps);
    const endFrame = startFrame + frameCount - 1;
    cursor = endFrame + 1;

    let words = tShot?.words;
    if (!words || words.length === 0) {
      const tokens = shot.narration.trim().split(/\s+/);
      const speechDur = (frameCount / fps) * 0.92;
      const step = speechDur / Math.max(1, tokens.length);
      words = tokens.map((word, idx) => ({
        word,
        start: idx * step,
        end: (idx + 1) * step
      }));
    }

    track.push({
      shotIndex: i,
      shot,
      startFrame,
      endFrame,
      frameCount,
      words
    });
  }

  return { totalFrames: cursor, fps, segments: track };
}

export function renderCaptionOverlay(el, badgeEl, segment, localSec, maxWords = 4) {
  if (!segment) {
    el.innerHTML = '';
    badgeEl.style.display = 'none';
    return;
  }

  if (segment.shot.badge) {
    badgeEl.textContent = segment.shot.badge;
    badgeEl.style.display = 'block';
  } else {
    badgeEl.style.display = 'none';
  }

  const words = segment.words;
  let activeIdx = words.findIndex((w) => localSec >= w.start && localSec <= w.end + 0.08);
  if (activeIdx === -1) {
    activeIdx = words.reduce((acc, w, idx) => (localSec >= w.start ? idx : acc), 0);
  }

  const chunkIndex = Math.floor(activeIdx / maxWords);
  const chunkStart = chunkIndex * maxWords;
  const chunkWords = words.slice(chunkStart, chunkStart + maxWords);

  el.innerHTML = chunkWords
    .map((w, idx) => {
      const isCurrent = chunkStart + idx === activeIdx;
      return `<span class="${isCurrent ? 'cap-word active' : 'cap-word'}">${w.word}</span>`;
    })
    .join(' ');
}
