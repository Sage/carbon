import type { BoxProps } from "carbon-react/lib/components/box";
import type { ButtonProps } from "carbon-react/lib/components/button/index";
import type { CardProps } from "carbon-react/lib/components/card";
import type { IconType } from "carbon-react/lib/components/icon/icon-type";
import type Locale from "carbon-react/lib/locales";
import frFR from "carbon-react/lib/locales/fr-fr";
import { sageTheme, type ThemeObject } from "carbon-react/lib/style/themes";

export const box: BoxProps = {
  borderRadius: "borderRadius100",
  boxShadow: "boxShadow100",
};
export const button: ButtonProps = { children: "Smoke test" };
export const icon: IconType = "home";
export const card: CardProps = {
  children: "Content",
  boxShadow: "boxShadow100",
};
export const locale: Partial<Locale> = frFR;
export const theme: Partial<ThemeObject> = sageTheme;

// This check also fails if declaration resolution silently widens to any.
// @ts-expect-error Keep the design-token union through declaration imports.
export const invalidRadius: BoxProps["borderRadius"] = "not-a-design-token";
