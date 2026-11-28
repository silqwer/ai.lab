// 브레이크 코너의 물리 모델. 페이지의 수치·바늘·간극이 모두 이 함수 하나에서 나온다.
// 단위: 힘 N, 면적 mm², 압력 bar, 클램프력·마찰력 kN, 토크 kN·m.

export const SPEC = {
  pedalRatio: 3.6, // 페달 레버비: 패드에 가한 힘 → 푸시로드 힘
  boost: 4.5, // 진공 부스터 배력비
  mcBore: 23.81, // 마스터 실린더 보어 Ø (15/16 in)
  pistonBore: 57, // 캘리퍼 피스톤 Ø (단일 피스톤 플로팅 캘리퍼)
  mu: 0.4, // 패드–로터 마찰계수
  rEff: 0.122, // 유효 반경 m: 패드 중심이 로터 중심에서 떨어진 거리
  pedalMax: 300, // 페달 답력 상한 N (강한 제동)
  touch: 6, // 패드 간극이 닫히는 압력 bar
};

export const MC_AREA = Math.PI * (SPEC.mcBore / 2) ** 2;
export const PISTON_AREA = Math.PI * (SPEC.pistonBore / 2) ** 2;

export function brake(force) {
  const push = force * SPEC.pedalRatio * SPEC.boost;
  const mpa = push / MC_AREA;
  const bar = mpa * 10;
  const clamp = (mpa * PISTON_AREA) / 1000;
  const friction = 2 * SPEC.mu * clamp;
  const torque = friction * SPEC.rEff;
  return { push, bar, clamp, friction, torque };
}
