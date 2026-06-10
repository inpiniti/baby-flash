'use client';

import React, { useState } from 'react';
import { Upload, Sparkles, Video, Play, Music, Layout, Sliders, AlertTriangle } from 'lucide-react';
import VideoList from '../components/VideoList';
import TimelinePreview from '../components/TimelinePreview';
import IntroOutroConfig from '../components/IntroOutroConfig';
import RenderModal from '../components/RenderModal';

export default function Dashboard() {
  const [files, setFiles] = useState([]);
  const [analyzedClips, setAnalyzedClips] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // 편집 상태 및 구성 파라미터
  const [styleTheme, setStyleTheme] = useState('fun'); // fun, emotional, action
  const [introConfig, setIntroConfig] = useState({
    text: "사랑스러운 우리 아기의 D+100일 하루 🍼",
    backgroundColor: "linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)",
    duration: 3.0
  });
  const [outroConfig, setOutroConfig] = useState({
    text: "오늘도 건강하게 자라줘서 고마워!\n내일도 신나게 놀자 💖",
    backgroundColor: "#121212",
    duration: 5.0
  });
  const [bgmConfig, setBgmConfig] = useState({
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    beatInterval: 1.0 // 1.0초 단위 화면 교차
  });

  const [activeIndex, setActiveIndex] = useState(0);
  
  // 렌더 모달 관련
  const [isRenderOpen, setIsRenderOpen] = useState(false);
  const [renderStatus, setRenderStatus] = useState('loading'); // loading, success, error
  const [renderResult, setRenderResult] = useState(null);

  // 드래그 앤 드롭 파일 탐색 등록
  const handleFileChange = (e) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      setFiles((prev) => [...prev, ...selectedFiles]);
    }
  };

  const handleRemoveFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    // 분석된 조각 중 해당 원본 이름에 매칭되는 데이터 클리닝
    const fileName = files[index]?.name;
    if (fileName) {
      setAnalyzedClips((prev) => prev.filter(c => c.originalName !== fileName));
    }
  };

  // 1초 컷 분할 및 AI 자막 자동 분석 요청
  const handleStartAnalysis = async () => {
    if (files.length === 0) return;
    setIsAnalyzing(true);
    
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });
    formData.append('style', styleTheme);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData
      });
      
      const data = await response.json();
      if (data.status === 'ok') {
        setAnalyzedClips(data.clips);
        setActiveIndex(0);
      } else {
        alert(data.message || '분석 과정 중 오류가 발생했습니다.');
      }
    } catch (err) {
      console.error(err);
      alert('서버와의 통신 오류가 발생했습니다.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 최종 HyperFrames 빌드 및 렌더링 요청
  const handleTriggerRender = async () => {
    if (analyzedClips.length === 0) return;
    setIsRenderOpen(true);
    setRenderStatus('loading');
    setRenderResult(null);

    try {
      const response = await fetch('/api/render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clips: analyzedClips,
          introConfig,
          outroConfig,
          bgmConfig
        })
      });

      const data = await response.json();
      if (data.status === 'ok') {
        setRenderStatus('success');
        setRenderResult(data);
      } else {
        setRenderStatus('error');
      }
    } catch (err) {
      console.error(err);
      setRenderStatus('error');
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans">
      {/* 글로벌 상단 헤더 */}
      <header className="sticky top-0 z-40 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-900 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-500/20">
            <Video className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-white flex items-center gap-2">
              Baby Flash
              <span className="text-[10px] font-bold bg-blue-600/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded-full">
                HyperFrames Engine
              </span>
            </h1>
            <p className="text-[10px] text-zinc-400">아기 성장 브이로그 자동 컷 편집 & AI 자막 생성 시스템</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {analyzedClips.length > 0 && (
            <button
              onClick={handleTriggerRender}
              className="flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 text-xs font-bold text-white shadow-lg shadow-blue-600/20 transition-all hover:scale-[1.02]"
            >
              <Sparkles className="w-4 h-4" />
              1.5분 하이라이트 영상 빌드하기
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* 왼쪽 영역: 파일 드래그앤드롭 및 타임라인 편집 */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* 드래그 앤 드롭 업로더 */}
          <div className="relative group border-2 border-dashed border-zinc-800 hover:border-zinc-700 rounded-3xl p-8 bg-zinc-900/40 backdrop-blur-sm transition flex flex-col items-center justify-center text-center">
            <input
              type="file"
              multiple
              accept="video/*"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-900 border border-zinc-800 text-zinc-400 group-hover:text-white transition group-hover:border-zinc-700 mb-4 shadow-inner">
              <Upload className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-white mb-1">하루 아들 원본 영상 등록하기</h3>
            <p className="text-xs text-zinc-500 mb-3">10개 ~ 15개 가량의 아기 영상 파일을 끌어다 놓으세요.</p>
            <span className="text-[10px] font-semibold text-blue-500 bg-blue-950/30 px-3 py-1 rounded-full border border-blue-500/20">
              최대 90개 컷 (1분 30초) 교차 하이라이트 자동 빌드 가능
            </span>
          </div>

          {/* 소스 비디오 리스트 컴포넌트 */}
          <VideoList
            files={files}
            analyzedClips={analyzedClips}
            onRemove={handleRemoveFile}
          />

          {/* 타임라인 프리뷰 조작기 */}
          <TimelinePreview
            clips={analyzedClips}
            setClips={setAnalyzedClips}
            activeIndex={activeIndex}
            setActiveIndex={setActiveIndex}
          />

        </div>

        {/* 오른쪽 영역: 템플릿 제어 및 BGM 등 구성 설정 */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* 자막 테마 및 스타일 설정 카드 */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-lg">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2 mb-4">
              <Sliders className="w-4.5 h-4.5 text-blue-500" />
              AI 자막 톤앤매너 테마 선택
            </h3>
            
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'fun', label: '예능 리액션', desc: '통통 튀는 효과' },
                { id: 'emotional', label: '감성 브이로그', desc: '따뜻한 일상' },
                { id: 'action', label: '액션 효과음', desc: '의성어/의태어' }
              ].map((theme) => (
                <button
                  key={theme.id}
                  onClick={() => setStyleTheme(theme.id)}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition ${
                    styleTheme === theme.id
                      ? 'border-blue-600 bg-blue-950/20 text-white'
                      : 'border-zinc-800 bg-zinc-950 hover:border-zinc-700 text-zinc-400'
                  }`}
                >
                  <span className="text-xs font-bold">{theme.label}</span>
                  <span className="text-[9px] text-zinc-500 mt-1 font-medium">{theme.desc}</span>
                </button>
              ))}
            </div>

            <button
              onClick={handleStartAnalysis}
              disabled={files.length === 0 || isAnalyzing}
              className={`w-full h-11 rounded-xl font-bold text-xs mt-4 flex items-center justify-center gap-2 transition ${
                files.length === 0 || isAnalyzing
                  ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-750'
                  : 'bg-white hover:bg-zinc-200 text-black shadow-md shadow-white/5'
              }`}
            >
              {isAnalyzing ? (
                <>소스를 컷 분할 및 분석 중...</>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 fill-current" />
                  컷 편집 및 상황 자막 생성하기
                </>
              )}
            </button>
          </div>

          {/* BGM 사운드 설정 */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-lg">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2 mb-4">
              <Music className="w-4.5 h-4.5 text-blue-500" />
              배경음악 및 템플릿 비트 싱크
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">BGM 프리셋 선택</label>
                <select
                  value={bgmConfig.url}
                  onChange={(e) => setBgmConfig({ ...bgmConfig, url: e.target.value })}
                  className="w-full h-10 px-2 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-blue-600"
                >
                  <option value="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3">신나는 뽀로로 비트 (Bpm 120)</option>
                  <option value="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3">차분한 로파이 감성송 (Bpm 80)</option>
                  <option value="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3">웅장하고 활기찬 시네마틱 (Bpm 110)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">교차 화면 전환 비트 간격</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: '0.8초 (다이내믹)', value: 0.8 },
                    { label: '1.0초 (표준)', value: 1.0 },
                    { label: '1.2초 (차분함)', value: 1.2 }
                  ].map((beat) => (
                    <button
                      key={beat.value}
                      onClick={() => setBgmConfig({ ...bgmConfig, beatInterval: beat.value })}
                      className={`h-9 rounded-lg border text-[11px] font-bold transition ${
                        bgmConfig.beatInterval === beat.value
                          ? 'border-blue-500 bg-zinc-850 text-white'
                          : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700'
                      }`}
                    >
                      {beat.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 인트로 / 아웃트로 커스텀 컴포넌트 */}
          <IntroOutroConfig
            introConfig={introConfig}
            setIntroConfig={setIntroConfig}
            outroConfig={outroConfig}
            setOutroConfig={setOutroConfig}
          />

        </div>
      </main>

      {/* 렌더링 상황 모달 */}
      <RenderModal
        isOpen={isRenderOpen}
        onClose={() => setIsRenderOpen(false)}
        renderStatus={renderStatus}
        renderResult={renderResult}
      />
    </div>
  );
}
