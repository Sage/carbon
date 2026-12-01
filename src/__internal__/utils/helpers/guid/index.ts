/**
 * Generates a random guid, useful for creating unique IDs.
 */
export default (seed?: string): string => {
  if (seed !== undefined) {
    // Encode every UTF-16 code unit so IDs remain safe in CSS selectors without
    // losing distinctions between React IDs or consumer identifier prefixes.
    return `carbon-${seed
      .split("")
      .map((character) => character.charCodeAt(0).toString(16))
      .join("-")}`;
  }

  function s4(): string {
    return Math.floor((1 + Math.random()) * 0x10000)
      .toString(16)
      .substring(1);
  }
  return `carbon-${s4()}${s4()}-${s4()}-${s4()}-${s4()}-${s4()}${s4()}${s4()}`;
};
