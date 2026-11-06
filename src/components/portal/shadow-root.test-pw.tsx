import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { StyleSheetManager } from "styled-components";
import { PortalContext } from ".";
import TokensWrapper from "../tokens-wrapper";
import CarbonProvider from "../carbon-provider";
import GlobalStyle from "../../style/global-style";
import Dialog from "../dialog";
import Sidebar from "../sidebar";
import Toast from "../toast";
import Tooltip from "../tooltip";
import PopoverContainer from "../popover-container";
import { Select, Option } from "../select";
import { Menu, MenuItem } from "../menu";
import Button from "../button";
import TextEditor, { MentionsPlugin } from "../text-editor";

export type OverlayFamily =
  | "dialog"
  | "sidebar"
  | "toast"
  | "tooltip"
  | "popover"
  | "menu"
  | "select"
  | "mentions";

const Overlays = ({ family }: { family: OverlayFamily }) => {
  const [value, setValue] = useState("");
  return (
    <div style={{ padding: 80 }}>
      {family === "dialog" && (
        <Dialog open title="Shadow dialog" onCancel={() => {}}>
          Dialog content
        </Dialog>
      )}
      {family === "sidebar" && (
        <Sidebar open header="Shadow sidebar" onCancel={() => {}}>
          Sidebar content
        </Sidebar>
      )}
      {family === "toast" && (
        <Toast open timeout={0}>
          Shadow toast
        </Toast>
      )}
      {family === "tooltip" && (
        <Tooltip isVisible message="Shadow tooltip">
          <Button>Tooltip trigger</Button>
        </Tooltip>
      )}
      {family === "popover" && (
        <PopoverContainer
          title="Shadow popover"
          open
          renderOpenComponent={() => <Button>Popover trigger</Button>}
        >
          Popover content
        </PopoverContainer>
      )}
      {family === "menu" && (
        <Menu>
          <MenuItem submenu="Menu trigger" clickToOpen>
            <MenuItem href="#item">Shadow menu item</MenuItem>
          </MenuItem>
        </Menu>
      )}
      {family === "select" && (
        <Select
          label="Shadow select"
          name="shadow-select"
          id="shadow-select"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        >
          <Option text="Shadow option" value="one" />
        </Select>
      )}
      {family === "mentions" && (
        <TextEditor
          labelText="Shadow editor"
          namespace="shadow-editor"
          customPlugins={
            <MentionsPlugin
              namespace="shadow-mentions"
              searchOptions={[{ id: "one", name: "Shadow mention" }]}
            />
          }
        />
      )}
    </div>
  );
};

const ShadowRootFixture = ({ family }: { family: OverlayFamily }) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const [nodes, setNodes] = useState<{
    root: ShadowRoot;
    mount: HTMLElement;
    target: HTMLElement;
  }>();
  const [mounted, setMounted] = useState(true);
  const [mode, setMode] = useState<"light" | "dark">("light");
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const root = host.shadowRoot ?? host.attachShadow({ mode: "open" });
    const mount = document.createElement("div");
    const target = document.createElement("div");
    target.dataset.role = "shadow-portals";
    root.append(mount, target);
    setNodes({ root, mount, target });
    return () => {
      mount.remove();
      target.remove();
    };
  }, []);

  return (
    <>
      <button data-role="toggle-overlay" onClick={() => setMounted(!mounted)}>
        Toggle overlay
      </button>
      <button
        data-role="toggle-mode"
        onClick={() => setMode(mode === "light" ? "dark" : "light")}
      >
        Toggle mode
      </button>
      <p data-role="outside-witness">Outside witness</p>
      <div
        ref={hostRef}
        data-role="shadow-host"
        style={{
          width: 900,
          height: 600,
          margin: "40px 70px",
          position: "relative",
          contain: "layout paint",
          overflow: "auto",
          color: "red",
          fontSize: 40,
        }}
      >
        {nodes &&
          createPortal(
            <StyleSheetManager target={nodes.root}>
              <>
                <style>{`
                :host { all: initial; display: block; }
                [data-role="shadow-portals"] { position: absolute; inset: 0; pointer-events: none; }
                [data-role="shadow-portals"] > * { pointer-events: auto; }
                [data-component="tokens-wrapper"] { font: 16px Arial; color: black; }
              `}</style>
                <PortalContext.Provider value={{ portalTarget: nodes.target }}>
                  <TokensWrapper modeSupportOptIn modeOverride={mode}>
                    <CarbonProvider>
                      <GlobalStyle />
                      {mounted && <Overlays family={family} />}
                    </CarbonProvider>
                  </TokensWrapper>
                </PortalContext.Provider>
              </>
            </StyleSheetManager>,
            nodes.mount,
          )}
      </div>
    </>
  );
};

export default ShadowRootFixture;
