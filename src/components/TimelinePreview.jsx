import React from 'react';
import { Film, Edit3, Settings, Play } from 'lucide-react';

export default function TimelinePreview({ clips, setClips, activeIndex, setActiveIndex }) {
  
  // 자막 텍스트 즉시 편집 핸들러
  const handleSubtitleChange = (index, value) => {
    const updated = [...clips];
    updated[index].subtitle = value;
    setClips(updated);
  };

  // 1초 하이라이트 시작 시간 미세 조절
  const handleStartTimeChange = (index, value) => {
    const updated = [...clips];
    updated[index].startTime = Math.max(0, parseFloat(value) || 0);
    setClips(updated);
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-500" />
            타임라인 컷 편집기 (총 {clips.length}개 세그먼트)
          </h3>
          <p className="text-xs text-zinc-500 mt-1">각 1초 하이라이트 컷의 시작시간 및 자동 분석된 AI 예능 자막을 더블클릭하여 수정하세요.</p>
        </div>
      </div>

      {clips.length === 0 ? (
        <div className="py-16 border-2 border-dashed border-zinc-800 rounded-xl flex flex-col items-center justify-center text-center">
          <Film className="w-12 h-12 text-zinc-800 mb-3" />
          <p className="text-sm font-semibold text-zinc-600">활성화된 타임라인이 없습니다.</p>
          <p className="text-xs text-zinc-700 mt-1">원본 영상을 업로드하고 분석 요청을 하면 90개의 교차 컷 편집 트랙이 이곳에 나열됩니다.</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
          {clips.map((clip, idx) => (
            <div
              key={clip.id}
              onClick={() => setActiveIndex(idx)}
              className={`p-3 rounded-xl border transition flex flex-col md:flex-row items-start md:items-center justify-between gap-4 cursor-pointer ${
                activeIndex === idx
                  ? 'border-blue-600 bg-zinc-800/40'
                  : 'border-zinc-800 bg-zinc-950 hover:border-zinc-700'
              }`}
            >
              {/* 왼쪽: 클립 정보 */}
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="flex h-7 w-7 items-center justify-center rounded bg-blue-600/10 text-blue-400 font-mono text-xs font-bold border border-blue-500/20">
                  {idx + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold text-zinc-200 truncate">{pathBasename(clip.videoUrl)}</p>
                    <span className="text-[10px] bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded font-mono">
                      {clip.duration}s
                    </span>
                  </div>
                  
                  {/* 자막 편집 인풋 */}
                  <div className="flex items-center gap-2 mt-1.5">
                    <Edit3 className="w-3.5 h-3.5 text-zinc-500" />
                    <input
                      type="text"
                      value={clip.subtitle}
                      onChange={(e) => handleSubtitleChange(idx, e.target.value)}
                      onClick={(e) => e.stopPropagation()} // 클릭 버블링 방지
                      className="flex-1 h-7 px-2 text-xs rounded bg-zinc-900 border border-zinc-800 text-zinc-200 focus:outline-none focus:border-blue-600 transition"
                      placeholder="자막 입력"
                    />
                  </div>
                </div>
              </div>

              {/* 오른쪽: 시작 구간 튜닝 */}
              <div className="flex items-center gap-3 self-end md:self-auto" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-zinc-400 font-semibold font-mono">시작(초)</span>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={clip.startTime}
                    onChange={(e) => handleStartTimeChange(idx, e.target.value)}
                    className="w-16 h-7 text-center text-xs font-bold rounded bg-zinc-900 border border-zinc-800 text-zinc-200 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="flex items-center gap-1.5 text-[10px] font-bold text-orange-400 bg-orange-950/20 px-2 py-1 rounded border border-orange-500/20">
                  ⚡ 모션 {clip.motionScore.toLocaleString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function pathBasename(filePath) {
  if (!filePath) return '';
  const parts = filePath.split(/[\\/]/);
  return parts[parts.length - 1];
}
