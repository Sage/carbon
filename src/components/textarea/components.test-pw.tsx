import React, { useState } from "react";
import Textarea, { TextareaProps } from ".";
import Box from "../box";

export const TextareaComponent = ({
  value: initialValue = "",
  ...props
}: Partial<TextareaProps>) => {
  const [value, setValue] = useState(initialValue);

  return (
    <Textarea
      label="Textarea"
      value={value}
      onChange={({ target }) => setValue(target.value)}
      {...props}
    />
  );
};

export const InScrollableContainer = () => (
  <Box data-role="scrollable-box" overflowY="auto" height="300px" width="300px">
    <TextareaComponent
      value={
        "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Faucibus in ornare quam viverra orci sagittis eu. Pellentesque nec nam aliquam sem et tortor consequat. Nibh sit amet commodo nulla. Cursus metus aliquam eleifend mi. Mi proin sed libero enim sed faucibus turpis in. Ullamcorper velit sed ullamcorper morbi tincidunt ornare massa eget. Est lorem ipsum dolor sit amet consectetur. Morbi enim nunc faucibus a pellentesque sit. Ultrices neque ornare aenean euismod elementum nisi quis eleifend quam. Dapibus ultrices in iaculis nunc sed augue lacus viverra. Feugiat vivamus at augue eget arcu dictum varius. Eget velit aliquet sagittis id consectetur purus ut faucibus. Tincidunt arcu non sodales neque sodales. Ipsum faucibus vitae aliquet nec ullamcorper sit. Faucibus a pellentesque sit amet. Amet porttitor eget dolor morbi non. Arcu non odio euismod lacinia at quis risus sed vulputate. Blandit volutpat maecenas volutpat blandit. Purus ut faucibus pulvinar elementum integer enim neque. Viverra mauris in aliquam sem fringilla ut morbi."
      }
      expandable
      rows={5}
      m={2}
    />
  </Box>
);

export const CharacterLimitWithButton = () => (
  <>
    <TextareaComponent inputHint="Hint text (optional)." characterLimit={50} />
    <button type="button">Click Me</button>
  </>
);

export const ValidationExample = (props: Partial<TextareaProps>) => (
  <>
    <TextareaComponent
      label="Textarea error"
      inputHint="Hint text (optional)."
      error="Message"
      {...props}
    />
    <TextareaComponent label="Textarea error boolean" error {...props} />
    <TextareaComponent
      label="Textarea warning"
      inputHint="Hint text (optional)."
      warning="Message"
      {...props}
    />
    <TextareaComponent label="Textarea warning boolean" warning {...props} />
  </>
);
