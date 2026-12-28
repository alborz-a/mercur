import { CurrencyInput, type CurrencyInputProps } from "@medusajs/ui"
import { forwardRef, useEffect, useState } from "react"

import {
  getTomanLabel,
  isTomanCurrency,
  toRialValue,
  toTomanInput,
} from "../../lib/toman"

type ValueChangeValues = {
  value: string
  float: number
  formatted: string
}

export type TomanCurrencyInputProps = Omit<
  CurrencyInputProps,
  "onValueChange" | "onChange" | "onBlur"
> & {
  onValueChange?: (
    value: string,
    name: string | undefined,
    values: ValueChangeValues
  ) => void
}

/**
 * CurrencyInput for money fields. IRR is shown and typed in toman; every
 * output (onValueChange) is rial text, so form state and payloads stay in rial.
 * Non-IRR codes pass straight through to CurrencyInput.
 * onChange and onBlur are not forwarded for IRR (their events carry toman text);
 * use onValueChange.
 */
export const TomanCurrencyInput = forwardRef<
  HTMLInputElement,
  TomanCurrencyInputProps
>(
  (
    {
      code,
      symbol,
      value,
      defaultValue,
      onValueChange,
      onChange: _onChange,
      onBlur: _onBlur,
      min,
      max,
      decimalScale,
      decimalsLimit,
      ...rest
    },
    ref
  ) => {
    const isToman = isTomanCurrency(code)

    const [text, setText] = useState<string>(() =>
      toTomanInput(value ?? defaultValue)
    )

    // Resync only when the rial value really differs from the typed text,
    // so "12." typed by the user is not wiped by its own echo.
    useEffect(() => {
      if (value === undefined || value === null) {
        return
      }

      setText((prev) =>
        toRialValue(prev) === String(value) ? prev : toTomanInput(value)
      )
    }, [value])

    if (!isToman) {
      return (
        <CurrencyInput
          {...rest}
          ref={ref}
          code={code}
          symbol={symbol}
          value={value}
          defaultValue={defaultValue}
          min={min}
          max={max}
          decimalScale={decimalScale}
          decimalsLimit={decimalsLimit}
          onValueChange={onValueChange as CurrencyInputProps["onValueChange"]}
        />
      )
    }

    const handleValueChange: TomanCurrencyInputProps["onValueChange"] = (
      tomanText,
      name
    ) => {
      const nextText = tomanText ?? ""
      const rial = toRialValue(nextText)

      setText(nextText)
      onValueChange?.(rial, name, {
        value: rial,
        float: Number(rial),
        formatted: rial,
      })
    }

    const tomanBound = (bound: TomanCurrencyInputProps["min"]) =>
      bound === undefined || bound === null
        ? undefined
        : Number(toTomanInput(String(bound)))

    return (
      <CurrencyInput
        {...rest}
        ref={ref}
        code={code}
        symbol={getTomanLabel()}
        value={text}
        min={tomanBound(min)}
        max={tomanBound(max)}
        decimalScale={1}
        decimalsLimit={1}
        onValueChange={handleValueChange as CurrencyInputProps["onValueChange"]}
      />
    )
  }
)

TomanCurrencyInput.displayName = "TomanCurrencyInput"
