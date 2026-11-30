import { designTokenVar } from "@shared/designSystem";

const HIGHLIGHT_ANIMATION_NAME = "attendance-highlight-animation";
const PULSE_ANIMATION_NAME = "attendance-pulse-animation";

const HIGHLIGHT_DURATION = designTokenVar(
  "component.highlightAnimation.duration",
  "2500ms",
);
const PULSE_DURATION = designTokenVar(
  "component.highlightAnimation.pulseDuration",
  "2000ms",
);
const HIGHLIGHT_TRANSITION_DURATION = designTokenVar(
  "component.highlightAnimation.transitionDuration",
  "200ms",
);
const HIGHLIGHT_BORDER_WIDTH = designTokenVar(
  "component.highlightAnimation.borderWidth",
  "2px",
);
const HIGHLIGHT_RADIUS = designTokenVar(
  "component.highlightAnimation.borderRadius",
  "4px",
);
const HIGHLIGHT_BACKGROUND = designTokenVar(
  "component.highlightAnimation.background",
  "#FFE082",
);
const HIGHLIGHT_BACKGROUND_SOFT = designTokenVar(
  "component.highlightAnimation.backgroundSoft",
  "#FFF9C4",
);
const HIGHLIGHT_BORDER_COLOR = designTokenVar(
  "component.highlightAnimation.borderColor",
  "#FFC107",
);
const HIGHLIGHT_SHADOW = designTokenVar(
  "component.highlightAnimation.shadow",
  "0 0 12px rgba(255, 193, 7, 0.6)",
);
const HIGHLIGHT_SHADOW_SOFT = designTokenVar(
  "component.highlightAnimation.shadowSoft",
  "0 0 8px rgba(255, 193, 7, 0.4)",
);
const HIGHLIGHT_PULSE_SHADOW = designTokenVar(
  "component.highlightAnimation.pulseShadow",
  "0 0 15px rgba(255, 193, 7, 0.7)",
);

/**
 * フラグON時に連動して値が設定される項目をハイライトするアニメーション
 * より視覚的に分かりやすくするため、背景色、ボーダー、ボックスシャドウを組み合わせる
 */
export const highlightAnimation = HIGHLIGHT_ANIMATION_NAME;

/**
 * パルス効果で2回点滅するアニメーション
 */
export const pulseAnimation = PULSE_ANIMATION_NAME;

/**
 * ハイライトアニメーションのスタイルオプション
 */
export const highlightAnimationStyles = {
  animation: `${highlightAnimation} ${HIGHLIGHT_DURATION} ease-in-out`,
  border: `${HIGHLIGHT_BORDER_WIDTH} solid transparent`,
  transition: `all ${HIGHLIGHT_TRANSITION_DURATION} ease-in-out`,
};

/**
 * パルスアニメーションのスタイルオプション（より目立つ効果）
 */
export const pulseAnimationStyles = {
  animation: `${pulseAnimation} ${PULSE_DURATION} ease-in-out`,
  borderRadius: HIGHLIGHT_RADIUS,
  transition: `all ${HIGHLIGHT_TRANSITION_DURATION} ease-in-out`,
};

export const highlightAnimationKeyframes = `
@keyframes ${HIGHLIGHT_ANIMATION_NAME} {
  0% {
    background-color: transparent;
    border-color: transparent;
    box-shadow: none;
    transform: scale(1);
  }
  15% {
    background-color: ${HIGHLIGHT_BACKGROUND};
    border-color: ${HIGHLIGHT_BORDER_COLOR};
    box-shadow: ${HIGHLIGHT_SHADOW};
    transform: scale(1.02);
  }
  50% {
    background-color: ${HIGHLIGHT_BACKGROUND};
    border-color: ${HIGHLIGHT_BORDER_COLOR};
    box-shadow: ${HIGHLIGHT_SHADOW};
    transform: scale(1.02);
  }
  85% {
    background-color: ${HIGHLIGHT_BACKGROUND_SOFT};
    border-color: ${HIGHLIGHT_BORDER_COLOR};
    box-shadow: ${HIGHLIGHT_SHADOW_SOFT};
    transform: scale(1.01);
  }
  100% {
    background-color: transparent;
    border-color: transparent;
    box-shadow: none;
    transform: scale(1);
  }
}
`;

export const pulseAnimationKeyframes = `
@keyframes ${PULSE_ANIMATION_NAME} {
  0%, 100% {
    background-color: transparent;
    box-shadow: none;
  }
  20%, 60% {
    background-color: ${HIGHLIGHT_BACKGROUND};
    box-shadow: ${HIGHLIGHT_PULSE_SHADOW};
  }
  40%, 80% {
    background-color: ${HIGHLIGHT_BACKGROUND_SOFT};
    box-shadow: ${HIGHLIGHT_SHADOW_SOFT};
  }
}
`;
