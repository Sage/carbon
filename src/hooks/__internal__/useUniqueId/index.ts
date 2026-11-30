import useStableId from "../useStableId";
import { useRef } from "react";

export default (id?: string, name?: string): string[] => {
  const hydrationId1 = useStableId();
  const createdId = useRef<string>(hydrationId1);
  const hydrationId2 = useStableId();
  const createdName = useRef<string>(hydrationId2);

  return [id || createdId.current, name || createdName.current];
};
