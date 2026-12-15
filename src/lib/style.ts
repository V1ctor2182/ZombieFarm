/**
 * Pixel Border Styles for Zombie Farm UI
 *
 * Adapted from Sunflowerland's pixel-art border system.
 * Currently using CSS fallback borders until pixel-art border images are created.
 *
 * Color palette from tailwind.config.js:
 * - zombie-toxic-500: #1FBF1F (bright toxic green)
 * - zombie-blood-500: #3A0303 (dark blood red)
 * - soul-500: #0EA5E9 (ethereal blue)
 * - necro-500: #5B21B6 (dark purple)
 * - dark-border: #333333
 * - dark-panel: #242424
 */

import { PIXEL_SCALE } from './constants';

/**
 * Base pixelized border style (CSS fallback)
 */
const pixelizedBorderStyle: React.CSSProperties = {
  borderStyle: 'solid',
  borderWidth: `${PIXEL_SCALE * 2}px`,
  imageRendering: 'pixelated',
  borderRadius: `${PIXEL_SCALE * 5}px`,
};

/**
 * Dark border (default panel border)
 */
export const pixelDarkBorderStyle: React.CSSProperties = {
  ...pixelizedBorderStyle,
  borderColor: '#333333', // dark-border
};

/**
 * Light border (inner panels)
 */
export const pixelLightBorderStyle: React.CSSProperties = {
  ...pixelizedBorderStyle,
  borderColor: '#242424', // dark-panel
};

/**
 * Toxic green border (success states, highlights)
 */
export const pixelGreenBorderStyle: React.CSSProperties = {
  ...pixelizedBorderStyle,
  borderColor: '#1FBF1F', // zombie-toxic-500
};

/**
 * Blood red border (danger states, errors)
 */
export const pixelRedBorderStyle: React.CSSProperties = {
  ...pixelizedBorderStyle,
  borderColor: '#3A0303', // zombie-blood-500
};

/**
 * Soul blue border (info states, boosts)
 */
export const pixelBlueBorderStyle: React.CSSProperties = {
  ...pixelizedBorderStyle,
  borderColor: '#0EA5E9', // soul-500
};

/**
 * Necro purple border (special/vibrant states)
 */
export const pixelVibrantBorderStyle: React.CSSProperties = {
  ...pixelizedBorderStyle,
  borderColor: '#5B21B6', // necro-500
};

/**
 * Orange border (warning states)
 */
export const pixelOrangeBorderStyle: React.CSSProperties = {
  ...pixelizedBorderStyle,
  borderColor: '#F09100', // warning orange
};

/**
 * Gray border (default/neutral states)
 */
export const pixelGrayBorderStyle: React.CSSProperties = {
  ...pixelizedBorderStyle,
  borderColor: '#999999', // dark-textDim
};

/**
 * Progress bar border
 */
export const progressBarBorderStyle: React.CSSProperties = {
  ...pixelizedBorderStyle,
  borderLeftWidth: `${PIXEL_SCALE * 2}px`,
  borderRightWidth: `${PIXEL_SCALE * 2}px`,
  borderTopWidth: `${PIXEL_SCALE * 2}px`,
  borderBottomWidth: `${PIXEL_SCALE * 3}px`,
};

/**
 * Calm/neutral border (flesh tones)
 */
export const pixelCalmBorderStyle: React.CSSProperties = {
  ...pixelizedBorderStyle,
  borderColor: '#5A6A4D', // zombie-flesh
};

/**
 * Formula/dark border (for special panels)
 */
export const pixelFormulaBorderStyle: React.CSSProperties = {
  ...pixelizedBorderStyle,
  borderColor: '#3c4665', // dark formula color
};
