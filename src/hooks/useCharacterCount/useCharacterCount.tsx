import useStableId from "../__internal__/useStableId";
import React, { useMemo, useRef, useEffect, useState } from "react";
import CharacterCount from "../../__internal__/character-count";
import useDebounce from "../__internal__/useDebounce";

const useCharacterCount = (
  value: string,
  characterLimit?: number,
  characterCountAriaLive?: "off" | "polite",
  size?: "small" | "medium" | "large",
  disabled?: boolean,
): [React.JSX.Element | null, string | undefined] => {
  const isCharacterLimitValid =
    typeof characterLimit === "number" && !Number.isNaN(characterLimit);

  const [debouncedValue, setDebouncedValue] = useState(value);
  const debounceWaitTime = 2000;

  const updateDebouncedValue = useDebounce((newValue) => {
    setDebouncedValue(newValue);
  }, debounceWaitTime);

  useEffect(() => {
    if (characterLimit) {
      updateDebouncedValue(value);
    }
  }, [value, characterLimit, updateDebouncedValue]);

  const hydrationId1 = useStableId();
  const hintId = useRef(hydrationId1);
  const isOverLimit = useMemo(() => {
    if (value && isCharacterLimitValid) {
      return value.length > characterLimit;
    }
    return false;
  }, [value, characterLimit, isCharacterLimitValid]);

  const isDebouncedOverLimit = useMemo(() => {
    if (debouncedValue && isCharacterLimitValid) {
      return debouncedValue.length > characterLimit;
    }
    return false;
  }, [debouncedValue, characterLimit, isCharacterLimitValid]);

  return [
    isCharacterLimitValid ? (
      <CharacterCount
        ariaLive={characterCountAriaLive}
        isOverLimit={isOverLimit}
        isDebouncedOverLimit={isDebouncedOverLimit}
        value={value.length}
        debouncedValue={debouncedValue.length}
        limit={characterLimit}
        visuallyHiddenHintId={hintId.current}
        size={size}
        disabled={disabled}
      />
    ) : null,
    isCharacterLimitValid ? hintId.current : undefined,
  ];
};

export default useCharacterCount;
