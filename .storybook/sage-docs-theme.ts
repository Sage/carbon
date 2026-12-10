import { create } from "storybook/theming/create";

export const darkTheme = create({
  base: "dark",
  fontBase: '"Sage UI", sans-serif',
  fontCode: "monospace",
  colorPrimary: "#00d639",
  colorSecondary: "#00d639",
  brandTitle: "Carbon by Sage",
  brandUrl: "https://carbon.sage.com",
});

export default create({
  base: "light",

  colorPrimary: "#007e45",
  colorSecondary: "#007e45",

  // UI
  appBg: "#FFFFFF",
  appContentBg: "#f2f5f6",
  appBorderColor: "#CCD1D2",
  appBorderRadius: 4,

  // Typography
  fontBase: '"Sage UI", sans-serif',
  fontCode: "monospace",

  // Text colors
  textColor: "rgba(0,0,0,1)",
  textInverseColor: "rgba(255,255,255,1)",

  // Toolbar default and active colors
  barSelectedColor: "#007e45",

  brandTitle: "Carbon by Sage",
  brandUrl: "https://carbon.sage.com",
  brandImage: "carbon-by-sage-logo.png",
});
