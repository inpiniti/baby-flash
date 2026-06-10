import React from 'react';
import { X, Play, Download, ExternalLink, Loader2, Video, CheckCircle2 } from 'lucide-react';

export default function RenderModal({ isOpen, onClose, renderStatus, renderResult }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* 모달 닫기 */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-white transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* 렌더링 중 상태 */}
        {renderStatus === 'loading' && (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
            <h3 className="text-lg font-bold text-white mb-2">비디오 렌더링 진행 중</h3>
            <p className="text-sm text-zinc-400 max-w-sm">
              인코딩 및 오디오 비트 싱크 교차 매칭을 적용하여 90컷의 하이라이트 영상을 조립하고 있습니다. 잠시만 기다려주세요...
            </p>
            
            <div className="w-full bg-zinc-950 rounded-full h-1.5 mt-6 border border-zinc-800 max-w-xs overflow-hidden">
              <div className="bg-blue-600 h-full rounded-full animate-pulse" style={{ width: '70%' }}></div>
            </div>
          </div>
        )}

        {/* 렌더링 성공 상태 */}
        {renderStatus === 'success' && renderResult && (
          <div className="flex flex-col items-center justify-center py-4 text-center">
            <CheckCircle2 className="w-14 h-14 text-green-500 mb-3" />
            <h3 className="text-xl font-bold text-white mb-1.5">비디오 렌더링 완료!</h3>
            <p className="text-xs text-zinc-500 font-semibold mb-6">
              총 비디오 길이: {renderResult.totalDuration?.toFixed(1)}초
            </p>

            <div className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-4 mb-6 text-left">
              <div className="flex items-center gap-2 mb-2">
                <Video className="w-4 h-4 text-blue-500" />
                <span className="text-xs font-bold text-zinc-300">출력 빌드 정보</span>
              </div>
              <div className="space-y-1 text-xs">
                <p className="text-zinc-400">빌드 ID: <span className="font-mono text-zinc-300">{renderResult.buildId}</span></p>
                <p className="text-zinc-400">출력 파일: <span className="text-zinc-300">MP4 H.264 / ACC Audio</span></p>
                <p className="text-zinc-400">영상 해상도: <span className="text-zinc-300">1920 x 1080 (FHD 1080p)</span></p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 w-full">
              {/* 비디오 다운로드 */}
              <a
                href={renderResult.videoUrl}
                download
                className="flex-1 flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-sm font-bold text-white transition-colors"
              >
                <Download className="w-4 h-4" />
                최종 MP4 다운로드
              </a>

              {/* HyperFrames HTML 라이브러리 프리뷰 */}
              <a
                href={renderResult.htmlUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 flex h-11 items-center justify-center gap-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-sm font-semibold text-zinc-300 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                HyperFrames 코드 확인
              </a>
            </div>
          </div>
        )}

        {/* 에러 상태 */}
        {renderStatus === 'error' && (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-500 border border-red-500/20 mb-4">
              <X className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">렌더링 중 오류 발생</h3>
            <p className="text-sm text-red-400 max-w-sm">
              비디오 조립 작업에 실패했습니다. 입력한 시작 시간이 비디오의 재생 범위를 벗어났거나 FFmpeg 상태를 점검해 주세요.
            </p>
          </div>
        )}
        
      </div>
    </div>
  );
}
