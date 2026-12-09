import { useMemo } from "react";
import { useLang } from "../lib/i18n.tsx";
import { EXPORTS } from "../tokens/export.ts";
import { STRINGS } from "../tokens/ui/strings.ts";
import { useTokens } from "../tokens/useTokens.ts";
import type { Cmd } from "./Palette.tsx";

/* 팔레트에 얹는 토큰 명령 */
export function useTokenCmds(): Cmd[] {
  const { lang } = useLang();
  const { dials, tokens, set, reset, undo, copyLink, setPanelOpen, toast } =
    useTokens();
  return useMemo(() => {
    const T = STRINGS[lang];
    const cmd = (id: string, label: string, run: () => void): Cmd => ({
      id: "tk-" + id,
      kind: T.cmd.group,
      label,
      run,
    });
    return [
      cmd("open", T.cmd.open, () => setPanelOpen(true)),
      cmd("theme", T.cmd.theme, () =>
        set({ theme: dials.theme === "dark" ? "light" : "dark" }),
      ),
      cmd("reset", T.cmd.reset, reset),
      cmd("undo", T.cmd.undo, undo),
      cmd("link", T.cmd.link, () => void copyLink()),
      ...EXPORTS.map((x) =>
        cmd(x.file, T.cmd.file(x.file), () => {
          void import("../tokens/ui/download.ts").then((m) =>
            m.download(x.file, x.build(tokens), x.type),
          );
          toast(T.toasts.downloaded(x.file));
        }),
      ),
    ];
  }, [
    lang,
    dials.theme,
    tokens,
    set,
    reset,
    undo,
    copyLink,
    setPanelOpen,
    toast,
  ]);
}
