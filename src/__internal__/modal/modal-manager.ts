import { getWindow } from "../dom/globals";

type SetTriggerRefocusFlag = (boolean: boolean) => void;

export type ModalList = {
  modal: HTMLElement;
  setTriggerRefocusFlag?: SetTriggerRefocusFlag;
  topModalOverride?: boolean;
}[];

class ModalManagerInstance {
  private modalList: ModalList;
  private setters = new Set<(modal: HTMLElement | null) => void>();

  constructor(private isolated = false) {
    const safeWindow = getWindow();
    if (isolated || !safeWindow) {
      this.modalList = [];
      return;
    }
    // Due to possibility of multiple carbon versions using it
    // it is necessary to maintain same structure in this global variable
    if (!safeWindow.__CARBON_INTERNALS_MODAL_LIST) {
      safeWindow.__CARBON_INTERNALS_MODAL_LIST = [];
    }
    this.modalList = safeWindow.__CARBON_INTERNALS_MODAL_LIST;
  }

  private getTopModal(): Record<string, never> | ModalList[number] {
    if (!this.modalList.length) {
      return {};
    }

    const topModalOverride = this.modalList
      .slice()
      .reverse()
      .find((modal) => modal.topModalOverride);

    return topModalOverride || this.modalList[this.modalList.length - 1];
  }

  addModal = (
    modal: HTMLElement | null,
    setTriggerRefocusFlag?: SetTriggerRefocusFlag,
    topModalOverride?: boolean,
  ) => {
    if (!modal) {
      return;
    }

    const {
      modal: topModal,
      setTriggerRefocusFlag: setTrapFlag,
      topModalOverride: topOverridden,
    } = this.getTopModal();

    if (!topOverridden && topModal && setTrapFlag) {
      setTrapFlag(false);
    }

    this.modalList.push({ modal, setTriggerRefocusFlag, topModalOverride });

    this.callTopModalSetters();
  };

  isTopmost(modal: HTMLElement | null) {
    const { modal: topModal } = this.getTopModal();

    if (!modal || !topModal) {
      return false;
    }

    return modal === topModal;
  }

  removeModal(modal: HTMLElement | null, triggerRefocusOnClose = true) {
    const modalIndex = this.modalList.findIndex(({ modal: m }) => m === modal);

    if (modalIndex === -1) {
      return;
    }

    this.modalList.splice(modalIndex, 1);
    this.callTopModalSetters();

    if (!this.modalList.length) {
      return;
    }

    const { setTriggerRefocusFlag } = this.getTopModal();

    if (setTriggerRefocusFlag && triggerRefocusOnClose) {
      setTriggerRefocusFlag(true);
    }
  }

  clearList() {
    const safeWindow = getWindow();
    const cleared: ModalList = [];
    if (!this.isolated && safeWindow) {
      safeWindow.__CARBON_INTERNALS_MODAL_LIST = cleared;
    }
    this.modalList = cleared;
    this.callTopModalSetters();
  }

  callTopModalSetters() {
    const topModal = this.getTopModal()?.modal || null;
    this.setters.forEach((setter) => setter(topModal));
    if (this.isolated) return;
    const safeWindow = getWindow();
    if (safeWindow?.__CARBON_INTERNALS_MODAL_SETTER_LIST) {
      for (const setTopModal of safeWindow.__CARBON_INTERNALS_MODAL_SETTER_LIST) {
        setTopModal(topModal);
      }
    }
  }

  subscribe(setter: (modal: HTMLElement | null) => void) {
    this.setters.add(setter);
    setter(this.getTopModal()?.modal || null);
    return () => {
      this.setters.delete(setter);
    };
  }
}

let sharedManager: ModalManagerInstance | undefined;
const scopedManagers = new WeakMap<Node, ModalManagerInstance>();

const getModalManager = (portalTarget?: HTMLElement): ModalManagerInstance => {
  if (!portalTarget) {
    sharedManager ??= new ModalManagerInstance();
    return sharedManager;
  }
  const root = portalTarget.getRootNode();
  let manager = scopedManagers.get(root);
  if (!manager) {
    manager = new ModalManagerInstance(true);
    scopedManagers.set(root, manager);
  }
  return manager;
};

const ModalManager = {
  addModal: (...args: Parameters<ModalManagerInstance["addModal"]>) =>
    getModalManager().addModal(...args),
  isTopmost: (...args: Parameters<ModalManagerInstance["isTopmost"]>) =>
    getModalManager().isTopmost(...args),
  removeModal: (...args: Parameters<ModalManagerInstance["removeModal"]>) =>
    getModalManager().removeModal(...args),
  clearList: () => getModalManager().clearList(),
  callTopModalSetters: () => getModalManager().callTopModalSetters(),
};

export { getModalManager, ModalManagerInstance };

export default ModalManager;
