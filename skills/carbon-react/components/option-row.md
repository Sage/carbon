---
name: carbon-component-option-row
description: Carbon OptionRow component props and usage examples.
---

# OptionRow

## Import
`import { OptionRow } from "carbon-react/lib/components/select";`

## Source
- Export: `./components/select`
- Props interface: `OptionRowProps`
- Deprecated: Yes
- Deprecation reason: There is no direct replacement for table layouts in the current Select API. `OptionRow` does not render as a table option or receive Select selection behavior there; its row markup may render without a table structure. Use `Option` compositions for associated data where appropriate.

## Props
| Name | Type | Required | Literals | Description | Default |
| --- | --- | --- | --- | --- | --- |
| children | React.ReactNode | Yes |  | Row content, should consist of multiple td elements |  |
| text | string | Yes |  | The option's visible text, displayed within <Textbox> of <Select> |  |
| value | string \| Record<string, unknown> | Yes |  | The option's invisible internal value |  |
| disabled | boolean \| undefined | No |  | If true, the component will be disabled |  |
| id | string \| undefined | No |  | Unique identifier for the component. Will use a randomly generated GUID if none is provided. |  |
| data-element | string \| undefined | No |  | Identifier used for testing purposes, applied to the root element of the component. |  |
| data-role | string \| undefined | No |  | Identifier used for testing purposes, applied to the root element of the component. |  |

## Examples
No Storybook examples found.