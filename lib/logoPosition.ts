// Vertical center of the hero logo, as a fraction of the screen height.
// Portrait screens have more empty space above the name, so it sits lower.
const LOGO_Y_LANDSCAPE = 0.34;
const LOGO_Y_PORTRAIT = 0.4;

export const getLogoY = (width: number, height: number) =>
  height > width ? LOGO_Y_PORTRAIT : LOGO_Y_LANDSCAPE;
