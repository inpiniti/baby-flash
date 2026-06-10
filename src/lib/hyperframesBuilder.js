/**
 * 90개 컷 편집 정보, BGM, 인트로/아웃트로 설정을 조율하여
 * 헤이젠(HeyGen) 하이퍼프레임스(HyperFrames) 렌더링용 index.html 규격을 생성합니다.
 * 
 * @param {Array<{videoUrl: string, startTime: number, duration: number, subtitle: string}>} clips 타임라인 조각 리스트
 * @param {object} introConfig 인트로 타이틀 설정
 * @param {object} outroConfig 아웃트로 엔딩 설정
 * @param {object} bgmConfig BGM 및 비트 매칭 설정
 * @returns {string} 완성된 HyperFrames HTML 마크업 문자열
 */
function buildHyperFramesHtml(clips = [], introConfig = {}, outroConfig = {}, bgmConfig = {}) {
  const introText = introConfig.text || "우리 아기의 특별한 하루";
  const introBg = introConfig.backgroundColor || "linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)";
  const introDuration = introConfig.duration || 3.0; // 기본 3초

  const outroText = outroConfig.text || "오늘도 무럭무럭 자랍니다.\n구독과 좋아요 꾹!";
  const outroBg = outroConfig.backgroundColor || "#121212";
  const outroDuration = outroConfig.duration || 5.0; // 기본 5초

  const bgmUrl = bgmConfig.url || "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"; // 임시 BGM 주소
  const beatInterval = bgmConfig.beatInterval || 1.0; // 비트 매칭 간격 (1초 단위 전환)

  // 1. 영상 클립 마크업 동적 빌드
  // HyperFrames 표준에 따라 비디오 소스와 트리거 시간(data-start, data-duration)을 세팅합니다.
  let currentVideoOffset = introDuration; // 비디오 시작 시점은 인트로 종료 직후
  const clipElements = clips.map((clip, index) => {
    const el = `
    <!-- Clip ${index + 1}: ${pathBasename(clip.videoUrl)} -->
    <video 
      class="video-clip" 
      src="${clip.videoUrl}" 
      data-start="${clip.startTime}" 
      data-duration="${clip.duration}"
      style="display: none; position: absolute; width: 100%; height: 100%; object-fit: cover;"
    ></video>
    
    <!-- Subtitle for Clip ${index + 1} -->
    <div 
      class="clip-subtitle" 
      id="subtitle-${index}"
      style="display: none; position: absolute; bottom: 12%; left: 5%; right: 5%; text-align: center; font-family: 'GmarketSansBold', 'Arial', sans-serif; font-size: 42px; color: #ffffff; text-shadow: 3px 3px 0px #000, -2px -2px 0px #000, 2px -2px 0px #000, -2px 2px 0px #000; z-index: 10;"
    >
      ${clip.subtitle}
    </div>
    `;
    currentVideoOffset += clip.duration;
    return el;
  }).join('\n');

  // 총 영상 재생 길이 계산
  const totalDuration = introDuration + (clips.length * beatInterval) + outroDuration;

  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <title>Baby Flash Video Output</title>
  <!-- GSAP 및 HyperFrames에 내장된 모션 그래픽 라이브러리 연동 -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js"></script>
  <style>
    @font-face {
      font-family: 'GmarketSansBold';
      src: url('https://fastly.jsdelivr.net/gh/projectnoonnu/noonfonts_2001@1.1/GmarketSansBold.woff') format('woff');
      font-weight: normal;
      font-style: normal;
    }

    * { margin: 0; padding: 0; box-sizing: border-box; }
    body, html { width: 1920px; height: 1080px; overflow: hidden; background: #000; font-family: sans-serif; }
    
    #video-container {
      position: relative;
      width: 1920px;
      height: 1080px;
    }

    /* 인트로 레이어 */
    #intro-layer {
      position: absolute;
      top: 0; left: 0;
      width: 100%; height: 100%;
      background: ${introBg};
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      z-index: 100;
    }

    #intro-title {
      font-family: 'GmarketSansBold', sans-serif;
      font-size: 80px;
      color: #ffffff;
      text-shadow: 4px 4px 10px rgba(0,0,0,0.25);
      opacity: 0;
      transform: scale(0.9);
    }

    /* 아웃트로 레이어 */
    #outro-layer {
      position: absolute;
      top: 0; left: 0;
      width: 100%; height: 100%;
      background: ${outroBg};
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      z-index: 90;
      opacity: 0;
    }

    #outro-title {
      font-family: 'GmarketSansBold', sans-serif;
      font-size: 60px;
      color: #ffffff;
      text-align: center;
      line-height: 1.5;
      white-space: pre-line;
      transform: translateY(30px);
    }
  </style>
</head>
<body>

  <!-- BGM 오디오 파일 연동 -->
  <audio id="bgm" src="${bgmUrl}" preload="auto"></audio>

  <div id="video-container">
    <!-- 1. 오프닝 인트로 레이블 -->
    <div id="intro-layer">
      <h1 id="intro-title">${introText}</h1>
    </div>

    <!-- 2. 교차 편집 영상 및 자막 컷 트랙 -->
    ${clipElements}

    <!-- 3. 엔딩 아웃트로 레이블 -->
    <div id="outro-layer">
      <h2 id="outro-title">${outroText}</h2>
    </div>
  </div>

  <script>
    // HyperFrames 호환 렌더링 타임라인 정의 (GSAP 기반)
    const tl = gsap.timeline();
    const clips = document.querySelectorAll('.video-clip');
    const subtitles = document.querySelectorAll('.clip-subtitle');
    const bgm = document.getElementById('bgm');

    const introDur = ${introDuration};
    const beatInt = ${beatInterval};
    const outroDur = ${outroDuration};

    // 0초: BGM 재생 개시
    tl.call(() => {
      bgm.currentTime = 0;
      bgm.play().catch(e => console.log("Audio play deferred for user click"));
    }, null, 0);

    // [Step A] 인트로 모션 효과 빌드
    tl.to('#intro-title', { opacity: 1, scale: 1, duration: 1.0, ease: 'back.out(1.7)' }, 0.5);
    tl.to('#intro-layer', { opacity: 0, duration: 0.5, pointerEvents: 'none' }, introDur - 0.5);

    // [Step B] 교차 비디오 컷 전환 타임라인 조립
    let elapsed = introDur;
    clips.forEach((clip, index) => {
      const sub = document.getElementById('subtitle-' + index);
      const nextTime = elapsed + beatInt;

      // 해당 컷 도달 시 비디오 활성화 및 자막 페이드인
      tl.call(() => {
        // 모든 비디오 일시 정지 후 타겟만 활성화
        clips.forEach(c => { c.style.display = 'none'; c.pause(); });
        subtitles.forEach(s => { s.style.display = 'none'; });

        clip.style.display = 'block';
        clip.currentTime = parseFloat(clip.getAttribute('data-start'));
        clip.play().catch(e => {});

        if (sub) {
          sub.style.display = 'block';
          // 통통 튀는 애니메이션 리액션
          gsap.fromTo(sub, { scale: 0.8, opacity: 0 }, { scale: 1.0, opacity: 1, duration: 0.25, ease: 'bounce.out' });
        }
      }, null, elapsed);

      elapsed = nextTime;
    });

    // [Step C] 아웃트로 엔딩 연출
    tl.to('#outro-layer', { opacity: 1, duration: 0.6 }, elapsed - 0.2);
    tl.to('#outro-title', { y: 0, duration: 1.2, ease: 'power2.out' }, elapsed + 0.3);

    // BGM 페이드아웃 및 중지
    tl.to(bgm, { volume: 0, duration: 1.5 }, ${totalDuration} - 1.5);
    tl.call(() => {
      bgm.pause();
    }, null, ${totalDuration});

    // 헤이젠 렌더러(HyperFrames)가 사용할 총 듀레이션 정보 제공 규격 바인딩
    window.videoDuration = ${totalDuration};
  </script>
</body>
</html>`;
}

function pathBasename(filePath) {
  if (!filePath) return '';
  const parts = filePath.split(/[\\/]/);
  return parts[parts.length - 1];
}

module.exports = {
  buildHyperFramesHtml
};
