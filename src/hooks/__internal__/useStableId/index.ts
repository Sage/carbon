import React from "react";
import guid from "../../../__internal__/utils/helpers/guid";

function useLegacyId(): string {
  return React.useRef(guid()).current;
}

function useHydrationId(): string {
  return guid(React.useId());
}

// React's version cannot change while an application is mounted. Select the
// hook once to preserve React 17 support until it is dropped separately.
const useStableId =
  typeof React.useId === "function" ? useHydrationId : useLegacyId;

export default useStableId;
