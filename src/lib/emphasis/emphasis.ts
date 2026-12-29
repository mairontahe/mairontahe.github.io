export type TextPart = { text: string; emphasised: boolean };

/** Splits copy into plain and emphasised parts; `**` marks the start and end of emphasis. */
export function splitEmphasis(copy: string): TextPart[] {
  return copy
    .split(/(\*\*.+?\*\*)/)
    .filter((text) => text !== '')
    .map((text) => {
      const emphasised = /^\*\*.+\*\*$/.test(text);
      return { text: emphasised ? text.slice(2, -2) : text, emphasised };
    });
}
