import React, { useRef } from "react";
import Modal from "./modal.component";
import FocusTrap from "../focus-trap";

const ModalWithFocusTrap = () => {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <Modal open>
      <FocusTrap wrapperRef={ref} isOpen>
        <div ref={ref} data-role="focus-target">
          Content
        </div>
      </FocusTrap>
    </Modal>
  );
};

export default ModalWithFocusTrap;
