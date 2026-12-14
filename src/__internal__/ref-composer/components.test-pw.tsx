import React, { useState } from "react";
import Search from "../../components/search";
import SplitButton from "../../components/split-button";
import MultiActionButton from "../../components/multi-action-button";
import Button from "../../components/button/__next__";
import SimpleSelect from "../../components/select/simple-select";
import Option from "../../components/select/option";

export type ControlKind = "search" | "split" | "multi" | "select";

const RerenderControl = ({ kind }: { kind: ControlKind }) => {
  const [generation, setGeneration] = useState(0);
  return (
    <>
      <button
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => setGeneration((value) => value + 1)}
      >
        Rerender parent
      </button>
      <output aria-label="Generation">{generation}</output>
      {kind === "search" && (
        <Search
          value=""
          onChange={() => {}}
          open={false}
          listData={[]}
          aria-label="Search control"
        />
      )}
      {kind === "split" && (
        <SplitButton text="Action" aria-label="More actions" onClick={() => {}}>
          <Button>Other action</Button>
        </SplitButton>
      )}
      {kind === "multi" && (
        <MultiActionButton text="More actions">
          <Button>Other action</Button>
        </MultiActionButton>
      )}
      {kind === "select" && (
        <SimpleSelect ariaLabel="Select control" value="" onChange={() => {}}>
          <Option value="one">One</Option>
        </SimpleSelect>
      )}
    </>
  );
};

export default RerenderControl;
