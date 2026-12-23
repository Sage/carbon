---
name: carbon-component-progress-tracker
description: Carbon ProgressTracker component props and usage examples.
---

# ProgressTracker

## Import
`import ProgressTracker from "carbon-react/lib/components/progress-tracker";`

## Source
- Export: `./components/progress-tracker`
- Props interface: `ProgressTrackerProps`

## Props
| Name | Type | Required | Literals | Deprecated | Deprecation reason | Description | Default |
| --- | --- | --- | --- | --- | --- | --- | --- |
| currentProgressLabel | string \| undefined | No |  |  |  | Value to display as current progress on the bar or ring. |  |
| customValuePreposition | string \| undefined | No |  |  |  | Text between the current and maximum value labels on the bar or ring. |  |
| description | string \| undefined | No |  |  |  | Description displayed with the bar or ring. |  |
| labelsPosition | "left" \| "bottom" \| "top" \| undefined | No | left \| bottom \| top |  |  | Position of the bar's value labels. Defaults to "top". The ring has different positions. |  |
| labelWidth | string \| undefined | No |  |  |  | Width of the bar's label when its position is "left". |  |
| length | string \| undefined | No |  |  |  | Length of the bar, as any valid CSS string. Defaults to "256px". |  |
| m | ResponsiveValue<TVal, ThemeType> \| undefined | No |  |  |  | Margin on top, left, bottom and right |  |
| margin | ResponsiveValue<TVal, ThemeType> \| undefined | No |  |  |  | Margin on top, left, bottom and right |  |
| marginBottom | ResponsiveValue<TVal, ThemeType> \| undefined | No |  |  |  | Margin on bottom |  |
| marginLeft | ResponsiveValue<TVal, ThemeType> \| undefined | No |  |  |  | Margin on left |  |
| marginRight | ResponsiveValue<TVal, ThemeType> \| undefined | No |  |  |  | Margin on right |  |
| marginTop | ResponsiveValue<TVal, ThemeType> \| undefined | No |  |  |  | Margin on top |  |
| marginX | ResponsiveValue<TVal, ThemeType> \| undefined | No |  |  |  | Margin on left and right |  |
| marginY | ResponsiveValue<TVal, ThemeType> \| undefined | No |  |  |  | Margin on top and bottom |  |
| maxProgressLabel | string \| undefined | No |  |  |  | Value to display as the maximum progress limit on the bar or ring. |  |
| mb | ResponsiveValue<TVal, ThemeType> \| undefined | No |  |  |  | Margin on bottom |  |
| ml | ResponsiveValue<TVal, ThemeType> \| undefined | No |  |  |  | Margin on left |  |
| mr | ResponsiveValue<TVal, ThemeType> \| undefined | No |  |  |  | Margin on right |  |
| mt | ResponsiveValue<TVal, ThemeType> \| undefined | No |  |  |  | Margin on top |  |
| mx | ResponsiveValue<TVal, ThemeType> \| undefined | No |  |  |  | Margin on left and right |  |
| my | ResponsiveValue<TVal, ThemeType> \| undefined | No |  |  |  | Margin on top and bottom |  |
| progress | number \| undefined | No |  |  |  | Current progress as a percentage, shared by the bar and ring. Defaults to 0. | 0 |
| size | "small" \| "medium" \| "large" \| undefined | No | small \| medium \| large |  |  | Size of the bar. Defaults to "medium". The ring also has a size prop with its own options. |  |
| variant | TrackerVariants \| undefined | No | error \| warning \| success \| neutral \| information |  |  | Color variant, shared by the bar and ring. Defaults to "neutral". | "neutral" |
| variantType | "bar" \| undefined | No | bar |  |  | The form of the progress tracker. Defaults to "bar"; use "ring" for the ring form. |  |
| data-element | string \| undefined | No |  |  |  | Identifier used for testing purposes, applied to the root element of the component. |  |
| data-role | string \| undefined | No |  |  |  | Identifier used for testing purposes, applied to the root element of the component. |  |
| error | boolean \| undefined | No |  | Yes | Please use variant="error" instead. | Flag to control the bar's error state. |  |

## Examples
### Default

**Args**

```tsx
{
    progress: 50,
  }
```

**Render**

```tsx
(args) => <ProgressTracker {...args} />
```


### WithDescription

**Args**

```tsx
{
    ...Default.args,
    description: "Description",
  }
```


### CustomLabelValues

**Args**

```tsx
{
    currentProgressLabel: "£75",
    maxProgressLabel: "£200",
    customValuePreposition: "out of",
    progress: Math.round((75 / 200) * 100),
  }
```

**Render**

```tsx
(args) => <ProgressTracker {...args} />
```


### CustomLength

**Args**

```tsx
{
    ...Default.args,
    length: "500px",
  }
```


### LabelsPosition

**Args**

```tsx
{
    progress: 50,
    currentProgressLabel: "50%",
  }
```

**Render**

```tsx
(args) => (
    <>
      <ProgressTracker {...args} labelsPosition="top" description="Top" />
      <ProgressTracker {...args} labelsPosition="bottom" description="Bottom" />
      <ProgressTracker {...args} labelsPosition="left" description="Left" />
    </>
  )
```


### Sizes

**Args**

```tsx
{
    progress: 50,
  }
```

**Render**

```tsx
(args) => (
    <>
      <ProgressTracker {...args} size="small" description="Small" />
      <ProgressTracker {...args} size="medium" description="Medium" />
      <ProgressTracker {...args} size="large" description="Large" />
    </>
  )
```


### Variants

**Args**

```tsx
{
    progress: 50,
  }
```

**Render**

```tsx
(args) => (
    <>
      <ProgressTracker {...args} variant="neutral" description="Neutral" />
      <ProgressTracker {...args} variant="warning" description="Warning" />
      <ProgressTracker
        {...args}
        variant="information"
        description="Information"
      />
      <ProgressTracker {...args} variant="error" description="Error" />
      <ProgressTracker {...args} variant="success" description="Success" />
    </>
  )
```

