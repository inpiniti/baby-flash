/**
 * 목소리가 없는 무음 영상의 프레임 정보나 상황 설명을 분석하여,
 * 화면 속 상황에 적절한 리액션/예능/감성형 10자 이내의 자막을 자동 생성합니다.
 * 
 * @param {string} videoFileName 영상 파일명 (날짜, 시각, 대략적인 컨텍스트 유추용)
 * @param {number} motionScore 모션 분석 점수 (에너제틱 수준 판정용)
 * @param {string} style 테마 스타일 ('fun': 예능 통통, 'emotional': 감성 브이로그, 'action': 효과음 위주)
 * @returns {Promise<string>}
 */
async function generateAutoSubtitle(videoFileName, motionScore, style = 'fun', imageBase64 = '') {
  const prompt = `
당신은 아기 성장 비디오(브이로그) 전문 영상 편집 감독이자 예능 자막 작가입니다.
목소리가 나지 않고 아기가 혼자 노는 1초짜리 짧은 컷 영상 클립이 있습니다.
${imageBase64 ? '함께 첨부한 스크린샷 이미지(아기 영상 클립의 한 장면)를 눈으로 직접 보고 상황을 파악해 주세요.' : ''}

[클립 정보]
- 원본 파일명: "${videoFileName}"
- 움직임 강도(모션 점수): ${motionScore} (점수가 높을수록 과격하고 활발한 움직임)
- 요청된 자막 스타일: "${style === 'fun' ? '재치 있고 유쾌한 한국 예능 스타일' : style === 'emotional' ? '잔잔하고 따뜻한 감성 브이로그 스타일' : '생동감 넘치는 효과음(의성어/의태어) 위주 스타일'}"

위 정보를 참고하여, 이 1초 컷에 딱 들어맞는 자막을 다음 규칙에 맞춰 작성해 주세요:
1. **반드시 10자 이내**로 작성하십시오. (매우 핵심적인 문구)
2. 완성된 자막 문장 한 줄만 답변해 주십시오. 다른 설명이나 큰따옴표는 절대 포함하지 마십시오.
3. 예시:
   - fun(예능): "어라라..?", "눈웃음 발사!", "아장아장 발걸음"
   - emotional(감성): "너의 작은 하루", "따스한 햇살 아래", "사랑 가득한 미소"
   - action(효과음): "우당탕탕!", "반짝반짝", "방긋방긋!"
`;

  // 멀티모달 contents 바디 조립 (이미지 데이터가 있을 경우 인라인 주입)
  const parts = [{ text: prompt }];
  if (imageBase64) {
    parts.push({
      inlineData: {
        mimeType: 'image/jpeg',
        data: imageBase64
      }
    });
  }
  const payloadContents = [{ parts }];

  // 1. bitcoin-simulation 프로젝트의 Gemini 프록시 API 호출 시도
  // 환경변수에 GEMINI_PROXY_URL이 정의되어 있으면 사용하고, 없으면 로컬 기본 포트(5173) 사용
  const proxyUrl = process.env.GEMINI_PROXY_URL || 'http://localhost:5173/api/gemini';
  
  try {
    console.log(`[subtitleGenerator] Calling Gemini proxy (Vision: ${!!imageBase64}): ${proxyUrl}`);
    const response = await fetch(proxyUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: payloadContents
      })
    });

    if (response.ok) {
      const text = await response.text();
      const cleanedText = text?.trim();
      if (cleanedText) {
        console.log(`[subtitleGenerator] Proxy generation success: "${cleanedText}"`);
        return cleanedText.replace(/^["']|["']$/g, '');
      }
    }
    throw new Error(`Proxy response not OK (Status: ${response.status})`);
  } catch (proxyErr) {
    console.warn(`[subtitleGenerator] Gemini proxy call failed: ${proxyErr.message}. Falling back to direct API...`);
    
    // 2. 프록시 실패 시 직접 Google Gemini API 호출 폴백 (Gemini 3.5 Flash)
    const geminiApiKey = process.env.GEMINI_API_KEY || '';
    if (geminiApiKey) {
      const directUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${geminiApiKey}`;
      try {
        const response = await fetch(directUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: payloadContents,
            generationConfig: { temperature: 0.7, maxOutputTokens: 20 }
          })
        });

        if (response.ok) {
          const data = await response.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (text) {
            console.log(`[subtitleGenerator] Direct generation success: "${text}"`);
            return text.replace(/^["']|["']$/g, '');
          }
        }
      } catch (directErr) {
        console.error(`[subtitleGenerator] Direct API also failed:`, directErr.message);
      }
    }
  }

  // 3. 모든 API 호출 실패 시 로컬 폴백 데이터셋 매핑
  console.log('[subtitleGenerator] All API endpoints failed, using local offline dataset.');
  return getFallbackSubtitle(motionScore, style);
}

/**
 * 로컬 폴백 자막 데이터셋 추출기
 */
function getFallbackSubtitle(motionScore, style) {
  const dataset = {
    fun: [
      "뭐가 그리 신날까? 😄",
      "심쿵 유발 미소 💖",
      "눈빛으로 대화 중 👀",
      "호기심 폭발! 🔍",
      "오늘도 바쁜 하루 🏃‍♂️",
      "세상 진지한 표정 🤔",
      "나 잡아봐라~ 😝",
      "특급 귀요미 등극 ✨",
      "어라라..? 😮",
      "장난끼 발동! 😈"
    ],
    emotional: [
      "너의 모든 순간 🌸",
      "따스한 눈길로 🌱",
      "작은 손, 큰 기쁨 🙌",
      "기억하고 싶은 오늘 📅",
      "소중한 너의 기록 📝",
      "조용히 쌓이는 추억 ☁️",
      "언제나 사랑해 💕",
      "천사 같은 미소 👼",
      "평화로운 오후 ☀️",
      "예쁜 꿈을 꾸듯 🌙"
    ],
    action: [
      "우당탕탕! 💥",
      "아장아장 👣",
      "바동바동~ 👋",
      "방긋방긋 😄",
      "씰룩씰룩 엉덩이 🍑",
      "쿵짝쿵짝! 🎶",
      "반짝반짝 ✨",
      "파닥파닥 👐",
      "꽈당! 🤕",
      "꺄르르~ 😆"
    ]
  };

  const selectedList = dataset[style] || dataset.fun;
  
  // 모션 점수 크기에 따라 과격한 움직임(High Motion)은 꽈당, 우당탕탕, 장난끼 발동 등으로 유도 매핑
  if (motionScore > 100000) {
    if (style === 'action') return "번쩍번쩍! ⚡";
    if (style === 'fun') return "비글미 폭발! 🔥";
    return "활기찬 오늘 🌟";
  }

  const randomIndex = Math.floor(Math.random() * selectedList.length);
  return selectedList[randomIndex];
}

module.exports = {
  generateAutoSubtitle
};
