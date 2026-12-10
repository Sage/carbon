import { create } from "storybook/theming/create";

export const darkTheme = create({
  base: "dark",
  fontBase: '"Sage UI", sans-serif',
  fontCode: "monospace",
  brandTitle: "Carbon by Sage",
  brandUrl: "https://carbon.sage.com",
  colorPrimary: "#00d639",
  colorSecondary: "#00d639",
});

export default create({
  base: "light",

  // Typography
  fontBase: '"Sage UI", sans-serif',
  fontCode: "monospace",

  brandTitle: "Carbon by Sage",
  brandUrl: "https://carbon.sage.com",
  brandImage: "carbon-by-sage-logo.png",

  colorPrimary: "#3A10E5",
  colorSecondary: "#007e45",
});
