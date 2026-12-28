import i18n from "i18next"

/**
 * Medusa stores and charges IRR in rial, but every Iranian-facing surface reads
 * toman — rial ÷ 10.
 *
 * Display and input: money inputs show and type toman (toTomanInput /
 * toRialValue, used only inside the input components). Storage, form state,
 * API payloads and validation stay in rial; nothing here may change them.
 */
const RIAL_PER_TOMAN = 10

/** Used until i18next is up, and for any locale missing the key. */
const TOMAN_FALLBACK = "تومان"

export const isTomanCurrency = (currencyCode?: string | null) =>
  currencyCode?.toLowerCase() === "irr"

/**
 * Localized "toman" label. Guarded on `isInitialized` because `t()` returns
 * undefined — not the `defaultValue` — on an instance that has not been
 * initialised yet, which would render "۴۸۰٬۰۰۰ undefined".
 */
export const getTomanLabel = () => {
  if (!i18n.isInitialized) {
    return TOMAN_FALLBACK
  }

  return i18n.t("currencies.toman", { defaultValue: TOMAN_FALLBACK })
    ?? TOMAN_FALLBACK
}

type DecimalString = string | number | null | undefined

/**
 * Moves the decimal point of a plain decimal string by `places` (string only,
 * no float maths). "-" sign kept; empty or undefined stays "".
 */
const shiftDecimal = (value: DecimalString, places: number): string => {
  if (value === undefined || value === null) {
    return ""
  }

  const text = String(value).trim()
  const match = /^(-?)(\d*)(?:\.(\d*))?$/.exec(text)

  if (!match) {
    return text
  }

  const [, sign, intPart, fracPart = ""] = match
  const digits = intPart + fracPart

  if (digits === "") {
    return text === "" ? "" : sign
  }

  const point = intPart.length + places

  // Strips trailing fraction zeros ("10" → "1") and leading integer zeros ("05" → "5"); no locale rounding.
  const finish = (out: string) =>
    (out.includes(".") ? out.replace(/\.?0+$/, "") : out).replace(
      /^(-?)0+(?=\d)/,
      "$1"
    )

  if (point <= 0) {
    return finish(`${sign}0.${"0".repeat(-point)}${digits}`)
  }

  if (point >= digits.length) {
    return finish(`${sign}${digits}${"0".repeat(point - digits.length)}`)
  }

  return finish(`${sign}${digits.slice(0, point)}.${digits.slice(point)}`)
}

/** Stored rial string → toman string for an input, e.g. "15000" → "1500". */
export const toTomanInput = (rial: DecimalString) => shiftDecimal(rial, -1)

/** Toman string typed into an input → rial string for form state, e.g. "1500" → "15000". */
export const toRialValue = (toman: DecimalString) => shiftDecimal(toman, 1)

/** Rial amount → a complete, labelled toman string. Callers must not append a currency code. */
export const formatTomanAmount = (amountInRials: number) => {
  const safeAmount =
    typeof amountInRials === "number" && Number.isFinite(amountInRials)
      ? amountInRials
      : 0

  const toman = new Intl.NumberFormat(i18n.language || "fa-IR", {
    maximumFractionDigits: 1,
  }).format(safeAmount / RIAL_PER_TOMAN)

  return `${toman} ${getTomanLabel()}`
}
