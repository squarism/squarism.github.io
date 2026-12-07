import { describe, expect, it } from "vitest";
import { transformerWideCode } from "@/utils/transformers/wideCode";

function runPre(rawMeta?: string) {
  const classes: string[] = [];
  const transformer = transformerWideCode();
  const ctx = {
    options: { meta: rawMeta === undefined ? undefined : { __raw: rawMeta } },
    addClassToHast(_node: unknown, cls: string) {
      classes.push(cls);
    },
  };
  transformer.pre!.call(ctx as never, {} as never);
  return classes;
}

describe("transformerWideCode", () => {
  it("adds wide-code when the fence meta includes wide", () => {
    expect(runPre("wide")).toEqual(["wide-code"]);
    expect(runPre('file="diagram.txt" wide')).toEqual(["wide-code"]);
  });

  it("ignores fences without a standalone wide token", () => {
    expect(runPre(undefined)).toEqual([]);
    expect(runPre("")).toEqual([]);
    expect(runPre('file="wide.txt"')).toEqual([]);
  });
});
