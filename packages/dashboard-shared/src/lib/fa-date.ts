import i18n from "i18next"

/** All dates in the panels: Jalali calendar, Persian digits, Tehran time. Independent of the browser's zone and language. */
export const PANEL_TIME_ZONE = "Asia/Tehran"

const panelLanguage = () => i18n.resolvedLanguage || i18n.language || "fa"

export const isFaPanel = (language: string = panelLanguage()) =>
  language.startsWith("fa")

const FORMATS = {
  date: { year: "numeric", month: "long", day: "numeric" },
  dateTime: { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false },
  dateTimeSeconds: { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false },
} satisfies Record<string, Intl.DateTimeFormatOptions>

export const formatPanelDate = (
  value: string | number | Date | null | undefined,
  kind: keyof typeof FORMATS = "date",
  language: string = panelLanguage()
): string => {
  if (value === null || value === undefined || value === "") {
    return ""
  }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return ""
  }
  const locale = isFaPanel(language) ? "fa-IR-u-ca-persian-nu-arabext" : language
  return new Intl.DateTimeFormat(locale, {
    ...FORMATS[kind],
    timeZone: PANEL_TIME_ZONE,
  }).format(date)
}

export const toFaDigits = (value: string | number): string =>
  String(value).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)])

const tehranParts = (date: Date) => {
  const out: Record<string, number> = {}
  for (const part of new Intl.DateTimeFormat("en-US-u-ca-gregory-nu-latn", {
    timeZone: PANEL_TIME_ZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
  }).formatToParts(date)) {
    out[part.type] = Number(part.value)
  }
  return out
}

/** Real instant -> Date whose LOCAL fields (getFullYear, getHours...) show Tehran clock time. */
export const toTehranWall = (date: Date): Date => {
  const p = tehranParts(date)
  return new Date(p.year, p.month - 1, p.day, p.hour, p.minute, p.second)
}

/** Reverse of toTehranWall. */
export const fromTehranWall = (wall: Date): Date => {
  const target = Date.UTC(
    wall.getFullYear(),
    wall.getMonth(),
    wall.getDate(),
    wall.getHours(),
    wall.getMinutes(),
    wall.getSeconds()
  )
  let time = target - 12600000
  for (let i = 0; i < 2; i++) {
    const p = tehranParts(new Date(time))
    time += target - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second)
  }
  return new Date(time)
}

/** 00:00 of today in Tehran, as a real instant. */
export const startOfTehranDay = (): Date => {
  const wall = toTehranWall(new Date())
  wall.setHours(0, 0, 0, 0)
  return fromTehranWall(wall)
}
