# Pill: Inverse

```tsx
import React from "react";
import Pill from "carbon-react/lib/components/pill";

const darkGreyBackground: React.CSSProperties = {
  padding: "var(--global-space-layout-2-xs)",
  display: "flex",
  gap: "var(--global-space-layout-3-xs)",
  backgroundColor: "rgb(38, 38, 38)",
};

export const PillInverseOnDarkBackgroundExample = () => {
  const args = {
    children: "Label",
    variant: "blue",
    size: "M",
    onDelete: undefined,
    icon: undefined,
  } as const;
  return (
    <div style={darkGreyBackground}>
      <Pill {...args} inverse>
        {args.children}
      </Pill>
      <Pill {...args} inverse fill>
        {args.children}
      </Pill>
    </div>
  );
};
```
