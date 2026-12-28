import { Direction } from "radix-ui"
import { PropsWithChildren, useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

import { languages } from "../../i18n/languages"

type Dir = "ltr" | "rtl"

const getDir = (code?: string): Dir => {
  const lang =
    languages.find((l) => l.code === code) ??
    languages.find((l) => code?.startsWith(l.code))
  return lang && lang.ltr === true ? "ltr" : "rtl"
}

/** Writes <html dir lang> and gives every Radix primitive the same direction. */
export const DirectionProvider = ({ children }: PropsWithChildren) => {
  const { i18n } = useTranslation()
  const language = i18n.resolvedLanguage || i18n.language || "fa"
  const [dir, setDir] = useState<Dir>(() => getDir(language))

  useEffect(() => {
    const update = () => setDir(getDir(i18n.resolvedLanguage || i18n.language))
    update()
    i18n.on("languageChanged", update)
    return () => i18n.off("languageChanged", update)
  }, [i18n])

  useEffect(() => {
    document.documentElement.dir = dir
    document.documentElement.lang = language
  }, [dir, language])

  return <Direction.Provider dir={dir}>{children}</Direction.Provider>
}
