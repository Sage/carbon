import type { BoxProps } from "carbon-react/lib/components/box";
import type { ButtonProps } from "carbon-react/lib/components/button/index";
import type { CardProps } from "carbon-react/lib/components/card";
import type { OptionProps } from "carbon-react/lib/components/select";
import type Locale from "carbon-react/lib/locales";
import frFR from "carbon-react/lib/locales/fr-fr";
import { sageTheme, type ThemeObject } from "carbon-react/lib/style/themes";

export const box: BoxProps = {
  borderRadius: "borderRadius100",
  boxShadow: "boxShadow100",
};
export const button: ButtonProps = { children: "Smoke test" };
export const card: CardProps = {
  children: "Content",
  boxShadow: "boxShadow100",
};
export const option: OptionProps = {
  inert: true,
  text: "Option",
  value: "one",
};
export const locale: Partial<Locale> = frFR;
export const theme: Partial<ThemeObject> = sageTheme;

// These checks also fail if declaration resolution silently widens to any.
// Keep this migration check while Option supports its deprecated inert prop.
// @ts-expect-error Option's inert prop deliberately accepts booleans only.
export const invalidInert: OptionProps["inert"] = "";
// @ts-expect-error Keep the design-token union through declaration imports.
export const invalidRadius: BoxProps["borderRadius"] = "not-a-design-token";
