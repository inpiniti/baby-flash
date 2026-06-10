const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

/**
 * ffprobe를 사용하여 영상 파일에서 프레임별 모션 강도(움직임 크기)를 분석하고,
 * 가장 움직임이 크고 역동적인 1초(duration) 구간의 시작 지점(start_time)을 검출합니다.
 * 
 * @param {string} videoPath 비디오 파일 절대 경로
 * @param {number} targetDuration 추출할 하이라이트 길이 (초) - 기본 1초
 * @returns {Promise<{startTime: number, duration: number, motionScore: number}>}
 */
function analyzeVideoMotion(videoPath, targetDuration = 1.0) {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(videoPath)) {
      return reject(new Error(`비디오 파일이 존재하지 않습니다: ${videoPath}`));
    }

    // ffprobe를 사용해 각 패킷의 크기(size)와 타임스탬프(dts_time)를 추출하여 프레임 변화량을 모션 변화의 대용으로 활용
    // 추가적으로 -show_entries frame=pict_type,pkt_size,pkt_dts_time 필터를 통해 프레임 정보 추출
    const cmd = `ffprobe -v error -select_streams v:0 -show_entries frame=pict_type,pkt_size,pkt_dts_time -of json "${videoPath}"`;

    exec(cmd, { maxBuffer: 1024 * 1024 * 10 }, (error, stdout, stderr) => {
      if (error) {
        console.error(`[motionAnalyzer] ffprobe error: ${error.message}`);
        // 분석 실패 시 폴백으로 임의의 1초 구간을 설정
        return resolve({
          startTime: 1.0,
          duration: targetDuration,
          motionScore: 0
        });
      }

      try {
        const info = JSON.parse(stdout);
        const frames = info.frames || [];
        
        if (frames.length === 0) {
          return resolve({ startTime: 0, duration: targetDuration, motionScore: 0 });
        }

        // 전체 비디오 총 길이 탐색 (마지막 프레임의 dts_time 또는 기본값 10초)
        const totalDuration = parseFloat(frames[frames.length - 1].pkt_dts_time || 10);

        // 프레임별 모션 점수 계산 (주변 프레임과의 pkt_size 차이 및 I-프레임(Keyframe) 가중치 부여)
        const motionScores = frames.map((f, idx) => {
          const size = parseInt(f.pkt_size || 0, 10);
          const time = parseFloat(f.pkt_dts_time || 0);
          const isIFrame = f.pict_type === 'I';
          
          let delta = 0;
          if (idx > 0) {
            const prevSize = parseInt(frames[idx - 1].pkt_size || 0, 10);
            delta = Math.abs(size - prevSize);
          }
          
          // I-프레임 가중치 및 사이즈 변화량을 조합한 모션 점수 계산
          const score = delta + (isIFrame ? size * 0.1 : 0);
          
          return { time, score };
        });

        // 1초(targetDuration)짜리 슬라이딩 윈도우를 돌려 가장 합산 모션 점수가 높은 최적의 시작점 탐색
        let bestStartTime = 0;
        let maxWindowScore = -1;
        const windowSizeSeconds = targetDuration;

        // 비디오의 시작 10%와 끝 10%는 급격한 페이드나 흔들림이 있을 수 있어 중앙 80% 영역을 집중 분석하되 범위 유효성 체크
        const startLimit = totalDuration * 0.05;
        const endLimit = Math.max(0, totalDuration - windowSizeSeconds - (totalDuration * 0.05));

        // 슬라이딩 윈도우 평가 (0.2초 간격으로 스캔)
        for (let t = startLimit; t <= endLimit; t += 0.2) {
          const windowScore = motionScores
            .filter(f => f.time >= t && f.time < t + windowSizeSeconds)
            .reduce((sum, f) => sum + f.score, 0);

          if (windowScore > maxWindowScore) {
            maxWindowScore = windowScore;
            bestStartTime = t;
          }
        }

        // 안전 장치: 검출된 시작점이 유효하지 않을 경우 디폴트 0초 근방 설정
        if (bestStartTime < 0 || bestStartTime > totalDuration) {
          bestStartTime = 0;
        }

        resolve({
          startTime: Math.round(bestStartTime * 100) / 100, // 소수점 둘째자리 반올림
          duration: targetDuration,
          motionScore: Math.round(maxWindowScore)
        });
      } catch (err) {
        console.error(`[motionAnalyzer] JSON parse error: ${err.message}`);
        resolve({
          startTime: 0,
          duration: targetDuration,
          motionScore: 0
        });
      }
    });
  });
}

module.exports = {
  analyzeVideoMotion
};
