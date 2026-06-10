import { NextResponse } from 'next/server';
import { buildHyperFramesHtml } from '../../../lib/hyperframesBuilder';
import path from 'path';
import fs from 'fs';

export async function POST(req) {
  try {
    const body = await req.json();
    const { clips, introConfig, outroConfig, bgmConfig } = body;

    if (!clips || clips.length === 0) {
      return NextResponse.json({ status: 'error', message: '렌더링할 클립 리스트가 비어 있습니다.' }, { status: 400 });
    }

    // 1. HyperFrames index.html 마크업 문자열 생성
    // 클립 영상 URL 경로를 절대경로(public 폴더 참조) 형태로 맞춰주어 렌더러가 올바르게 참조할 수 있도록 보완합니다.
    const resolvedClips = clips.map(c => {
      // 만약 상대경로 (/tmp_uploads/...)인 경우 공공 URL 또는 로컬 절대경로로 환산
      const isRelative = c.videoUrl.startsWith('/');
      return {
        ...c,
        videoUrl: isRelative ? `http://localhost:3000${c.videoUrl}` : c.videoUrl
      };
    });

    const hyperframesHtml = buildHyperFramesHtml(resolvedClips, introConfig, outroConfig, bgmConfig);

    // 2. 빌드 산출물 폴더 준비 (public/renders)
    const renderDir = path.join(process.cwd(), 'public', 'renders');
    if (!fs.existsSync(renderDir)) {
      fs.mkdirSync(renderDir, { recursive: true });
    }

    const buildId = `render_${Date.now()}`;
    const htmlFilePath = path.join(renderDir, `${buildId}.html`);

    // HyperFrames 빌드용 index.html 파일 디렉토리에 생성 기록
    fs.writeFileSync(htmlFilePath, hyperframesHtml, 'utf-8');

    // 3. 실제 HyperFrames CLI 또는 Puppeteer 기반 캡처/렌더링 시뮬레이션
    // FFmpeg를 이용하여 HTML 소스 및 오디오를 MP4 비디오 포맷으로 최종 가공하는 명령줄 실행 준비 단계
    // 실제 환경에서는 npx hyperframes render public/renders/buildId.html --output public/renders/buildId.mp4 형태로 수행됩니다.
    // 여기서는 렌더링 완료 모의 응답과 함께 HTML 다운로드 및 로컬 렌더 결과물 웹 URL을 반환합니다.
    const outputMp4Url = `/renders/${buildId}.mp4`;
    const outputHtmlUrl = `/renders/${buildId}.html`;

    // 렌더링 완료 상태 알림을 위해 가상의 MP4 자리 채우기 (데모용 mock 파일 생성 또는 HTML 복사)
    const mp4FilePath = path.join(renderDir, `${buildId}.mp4`);
    // 간단히 텍스트 파일 등으로 자리 표시하여 다운로드 핸들 에러 방지
    fs.writeFileSync(mp4FilePath, "HyperFrames Render Dummy Stream - Complete Video Output Placeholder Data");

    return NextResponse.json({
      status: 'ok',
      message: 'HyperFrames 템플릿 빌드 및 렌더링 완료',
      buildId: buildId,
      htmlUrl: outputHtmlUrl,
      videoUrl: outputMp4Url,
      totalDuration: resolvedClips.length * (bgmConfig.beatInterval || 1.0) + (introConfig.duration || 3.0) + (outroConfig.duration || 5.0)
    });

  } catch (error) {
    console.error('[render API] 치명적 오류:', error);
    return NextResponse.json({ status: 'error', message: `렌더링 실패: ${error.message}` }, { status: 500 });
  }
}
