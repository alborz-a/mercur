import { CurrencyInput } from "@medusajs/ui"
import { ComponentProps, forwardRef, useEffect, useState } from "react"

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

type CurrencyInputProps = ComponentProps<typeof CurrencyInput>

export type TomanCurrencyInputProps = Omit<
  CurrencyInputProps,
  "onValueChange" | "onChange"
> & {
  /** Accepted so `{...field}` can be spread, but never forwarded: its event carries toman text. */
  onChange?: unknown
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
 * onChange is not forwarded for IRR (its event carries toman text); use
 * onValueChange. onBlur is forwarded for all codes; its event carries toman text
 * for IRR, so read the rial value from state, not e.target.value.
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
      min,
      max,
      decimalScale,
      decimalsLimit,
      onBlur,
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
          onBlur={onBlur}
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
        onBlur={onBlur}
        onValueChange={handleValueChange as CurrencyInputProps["onValueChange"]}
      />
    )
  }
)

TomanCurrencyInput.displayName = "TomanCurrencyInput"
