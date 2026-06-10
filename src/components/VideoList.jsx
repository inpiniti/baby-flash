import React from 'react';
import { Film, CheckCircle, Clock, Trash2, Zap } from 'lucide-react';

export default function VideoList({ files, analyzedClips, onRemove }) {
  const getMotionBadgeColor = (score) => {
    if (score > 100000) return 'bg-red-500/20 text-red-400 border-red-500/30';
    if (score > 50000) return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
    return 'bg-green-500/20 text-green-400 border-green-500/30';
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Film className="w-5 h-5 text-blue-500" />
          업로드된 소스 영상 목록 ({files.length}개)
        </h3>
        <span className="text-xs text-zinc-400 font-semibold bg-zinc-800 px-2.5 py-1 rounded-full border border-zinc-700">
          총 90컷 생성 대기 중
        </span>
      </div>

      {files.length === 0 ? (
        <div className="py-12 border-2 border-dashed border-zinc-800 rounded-xl flex flex-col items-center justify-center text-center">
          <Film className="w-10 h-10 text-zinc-700 mb-3" />
          <p className="text-sm font-semibold text-zinc-500">대기 중인 원본 영상이 없습니다.</p>
          <p className="text-xs text-zinc-600 mt-1">상단 업로드 박스에 영상들을 끌어다 놓으세요.</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-[290px] overflow-y-auto pr-1">
          {files.map((file, idx) => {
            // 이 원본 비디오 파일에 대해 분석이 진행되었는지 탐색
            const clipsForFile = analyzedClips.filter(c => c.originalName === file.name);
            const isAnalyzed = clipsForFile.length > 0;
            const motionScore = isAnalyzed ? Math.max(...clipsForFile.map(c => c.motionScore)) : 0;

            return (
              <div
                key={idx}
                className="flex items-center justify-between p-3 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-zinc-700 transition"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400">
                    <Film className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-zinc-200 truncate">{file.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] text-zinc-500 font-semibold">
                        {(file.size / (1024 * 1024)).toFixed(1)} MB
                      </span>
                      <span className="text-zinc-700 text-[10px]">•</span>
                      {isAnalyzed ? (
                        <span className="text-[10px] text-zinc-400 font-semibold flex items-center gap-1">
                          <CheckCircle className="w-3 h-3 text-green-500" />
                          하이라이트 {clipsForFile.length}개 컷 추출됨
                        </span>
                      ) : (
                        <span className="text-[10px] text-zinc-500 font-semibold flex items-center gap-1 animate-pulse">
                          <Clock className="w-3 h-3 text-zinc-500" />
                          분석 대기 중
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {isAnalyzed && (
                    <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full border text-[9px] font-bold ${getMotionBadgeColor(motionScore)}`}>
                      <Zap className="w-2.5 h-2.5 fill-current" />
                      모션 {motionScore.toLocaleString()}
                    </div>
                  )}
                  
                  <button
                    onClick={() => onRemove(idx)}
                    className="p-1.5 rounded-md hover:bg-zinc-900 text-zinc-500 hover:text-red-400 transition"
                    title="목록에서 삭제"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
