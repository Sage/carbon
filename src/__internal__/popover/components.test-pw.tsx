import React, { useRef, useState } from "react";
import Popover from "./popover.component";

const FloatingChildReplacement = ({
  replacement = false,
  override = false,
  anchorWidth = 100,
}: {
  replacement?: boolean;
  override?: boolean;
  anchorWidth?: number;
}) => {
  const [reference, setReference] = useState<HTMLButtonElement | null>(null);
  const firstRef = useRef<HTMLDivElement>(null);
  const secondRef = useRef<HTMLDivElement>(null);
  const floating = (
    <div
      key={replacement ? "new" : "old"}
      ref={override || !replacement ? firstRef : secondRef}
      style={{ width: replacement ? 140 : 80, height: 24 }}
    >
      Floating {replacement ? "replacement" : "original"}
    </div>
  );
  return (
    <>
      <button
        ref={setReference}
        style={{
          position: "absolute",
          left: 120,
          top: 80,
          width: anchorWidth,
          height: 32,
        }}
      >
        Anchor
      </button>
      <Popover
        reference={reference}
        placement="bottom-end"
        disablePortal
        childRefOverride={override ? firstRef : undefined}
      >
        {override ? <article>{floating}</article> : floating}
      </Popover>
    </>
  );
};
export default FloatingChildReplacement;

export const PopoverInFlex = () => {
  const [reference, setReference] = useState<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState(false);

  return (
    <div style={{ display: "flex", gap: 20 }}>
      <button ref={setReference} onClick={() => setOpen(!open)}>
        Toggle popover
      </button>
      {open && (
        <Popover reference={reference} disablePortal>
          <div>Popover content</div>
        </Popover>
      )}
      <span>Adjacent content</span>
    </div>
  );
};
