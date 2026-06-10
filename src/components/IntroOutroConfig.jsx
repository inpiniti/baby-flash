import React from 'react';

export default function IntroOutroConfig({
  introConfig,
  setIntroConfig,
  outroConfig,
  setOutroConfig
}) {
  const gradients = [
    { name: '러블리 핑크', value: 'linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)' },
    { name: '에메랄드 가든', value: 'linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)' },
    { name: '선셋 로망스', value: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 99%, #fecfef 100%)' },
    { name: '모던 퍼플', value: 'linear-gradient(135deg, #cfd9df 0%, #e2ebf0 100%)' },
  ];

  const darkColors = [
    { name: '차콜 블랙', value: '#121212' },
    { name: '네이비 딥', value: '#0a192f' },
    { name: '포레스트 그린', value: '#0f1f15' },
    { name: '와인 레드', value: '#1f0f0f' },
  ];

  return (
    <div className="space-y-6">
      {/* 인트로 설정 */}
      <div className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-md">
        <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">1</span>
          오프닝 인트로 (오프닝 타이틀)
        </h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">인트로 타이틀 문구</label>
            <input
              type="text"
              value={introConfig.text}
              onChange={(e) => setIntroConfig({ ...introConfig, text: e.target.value })}
              className="w-full h-10 px-3 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-blue-600 transition"
              placeholder="예: 준우의 첫 걸음마 D+100"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">재생 시간(초)</label>
              <select
                value={introConfig.duration}
                onChange={(e) => setIntroConfig({ ...introConfig, duration: parseFloat(e.target.value) })}
                className="w-full h-10 px-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-blue-600"
              >
                <option value="2">2.0초 (빠름)</option>
                <option value="3">3.0초 (보통)</option>
                <option value="4">4.0초 (여유)</option>
                <option value="5">5.0초 (김)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-2">배경 테마 그라데이션</label>
            <div className="grid grid-cols-2 gap-2">
              {gradients.map((grad, idx) => (
                <button
                  key={idx}
                  onClick={() => setIntroConfig({ ...introConfig, backgroundColor: grad.value })}
                  className={`flex flex-col items-center justify-center p-2.5 rounded-lg border text-left transition ${
                    introConfig.backgroundColor === grad.value
                      ? 'border-blue-600 bg-zinc-800/40'
                      : 'border-zinc-800 bg-zinc-950 hover:border-zinc-700'
                  }`}
                >
                  <div
                    className="w-full h-6 rounded-md mb-1.5"
                    style={{ background: grad.value }}
                  />
                  <span className="text-[11px] font-semibold text-zinc-300">{grad.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 아웃트로 설정 */}
      <div className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-md">
        <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">2</span>
          엔딩 아웃트로 (엔드 카드)
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">엔딩 클로징 문구</label>
            <textarea
              value={outroConfig.text}
              onChange={(e) => setOutroConfig({ ...outroConfig, text: e.target.value })}
              rows={2}
              className="w-full p-3 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-blue-600 transition resize-none"
              placeholder="예: 오늘도 무럭무럭 자랍니다.&#10;사랑해 아들!"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">재생 시간(초)</label>
              <select
                value={outroConfig.duration}
                onChange={(e) => setOutroConfig({ ...outroConfig, duration: parseFloat(e.target.value) })}
                className="w-full h-10 px-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-blue-600"
              >
                <option value="3">3.0초 (짧음)</option>
                <option value="5">5.0초 (보통)</option>
                <option value="7">7.0초 (여유)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-2">엔딩 배경 컬러</label>
            <div className="grid grid-cols-2 gap-2">
              {darkColors.map((color, idx) => (
                <button
                  key={idx}
                  onClick={() => setOutroConfig({ ...outroConfig, backgroundColor: color.value })}
                  className={`flex flex-col items-center justify-center p-2.5 rounded-lg border text-left transition ${
                    outroConfig.backgroundColor === color.value
                      ? 'border-blue-600 bg-zinc-800/40'
                      : 'border-zinc-800 bg-zinc-950 hover:border-zinc-700'
                  }`}
                >
                  <div
                    className="w-full h-6 rounded-md mb-1.5"
                    style={{ backgroundColor: color.value }}
                  />
                  <span className="text-[11px] font-semibold text-zinc-300">{color.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
