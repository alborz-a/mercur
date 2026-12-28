import { describe, expect, test } from "vitest"

import { isTomanCurrency, toRialValue, toTomanInput } from "./toman"

describe("toman input round trip", () => {
  test("typing toman 1500 stores rial 15000", () => {
    expect(toRialValue("1500")).toBe("15000")
  })

  test("stored rial 15000 shows toman 1500", () => {
    expect(toTomanInput("15000")).toBe("1500")
  })

  test("12346 rial shows 1234.6 toman and comes back to 12346", () => {
    expect(toTomanInput("12346")).toBe("1234.6")
    expect(toRialValue("1234.6")).toBe("12346")
  })

  test("empty and undefined stay empty", () => {
    expect(toTomanInput("")).toBe("")
    expect(toTomanInput(undefined)).toBe("")
    expect(toRialValue("")).toBe("")
    expect(toRialValue(undefined)).toBe("")
  })

  test("minus sign is kept", () => {
    expect(toRialValue("-")).toBe("-")
    expect(toRialValue("-1.5")).toBe("-15")
    expect(toTomanInput("-15")).toBe("-1.5")
  })

  test("small and zero amounts keep their decimal place", () => {
    expect(toTomanInput("5")).toBe("0.5")
    expect(toTomanInput("10")).toBe("1")
    expect(toTomanInput("0")).toBe("0")
    expect(toRialValue("0.5")).toBe("5")
  })

  test("non-IRR codes are not converted", () => {
    expect(isTomanCurrency("usd")).toBe(false)
    expect(isTomanCurrency("eur")).toBe(false)
    expect(isTomanCurrency("irr")).toBe(true)
  })
})
