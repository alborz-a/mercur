import CurrencyInput, {
  CurrencyInputProps,
  formatValue,
} from "react-currency-input-field"
import { Controller, ControllerRenderProps } from "react-hook-form"

import { useCallback, useEffect, useState } from "react"
import { useCombinedRefs } from "../../../hooks/use-combined-refs"
import { CurrencyInfo, currencies } from "../../../lib/data/currencies"
import { latinDigitInput } from "../../../lib/number-helper"
import {
  getTomanLabel,
  isTomanCurrency,
  toRialValue,
  toTomanInput,
} from "@mercurjs/dashboard-shared"
import { useDataGridCell, useDataGridCellError } from "../hooks"
import { DataGridCellProps, InputProps } from "../types"
import { DataGridCellContainer } from "./data-grid-cell-container"

export interface DataGridCurrencyCellProps<TData, TValue = any>
  extends DataGridCellProps<TData, TValue> {
  code: string
}

export const DataGridCurrencyCell = <TData, TValue = any>({
  context,
  code,
}: DataGridCurrencyCellProps<TData, TValue>) => {
  const { field, control, renderProps } = useDataGridCell({
    context,
  })
  const errorProps = useDataGridCellError({ context })

  const { container, input } = renderProps

  const currency = currencies[code.toUpperCase()]

  return (
    <Controller
      control={control}
      name={field}
      render={({ field }) => {
        return (
          <DataGridCellContainer {...container} {...errorProps}>
            <Inner
              field={field}
              inputProps={input}
              currencyInfo={currency}
              isToman={isTomanCurrency(code)}
            />
          </DataGridCellContainer>
        )
      }}
    />
  )
}

const Inner = ({
  field,
  inputProps,
  currencyInfo,
  isToman,
}: {
  field: ControllerRenderProps<any, string>
  inputProps: InputProps
  currencyInfo: CurrencyInfo
  isToman: boolean
}) => {
  const { value, onChange: _, onBlur, ref, ...rest } = field
  const {
    ref: inputRef,
    onBlur: onInputBlur,
    onFocus,
    onChange,
    ...attributes
  } = inputProps

  // IRR: shown and typed in toman (one decimal); form value stays in rial.
  const decimals = isToman ? 1 : currencyInfo.decimal_digits

  const formatter = useCallback(
    (value?: string | number) => {
      const ensuredValue =
        typeof value === "number" ? value.toString() : value || ""

      return formatValue({
        value: ensuredValue,
        decimalScale: decimals,
        disableGroupSeparators: true,
        decimalSeparator: ".",
        intlConfig: latinDigitInput.intlConfig,
      })
    },
    [decimals]
  )

  const [localValue, setLocalValue] = useState<string | number>(
    (isToman ? toTomanInput(value) : value) || ""
  )

  const handleValueChange: CurrencyInputProps["onValueChange"] = (
    value,
    _name,
    _values
  ) => {
    if (!value) {
      setLocalValue("")
      return
    }

    setLocalValue(value)
  }

  useEffect(() => {
    let update = isToman ? toTomanInput(value) : value

    // The component we use is a bit fidly when the value is updated externally
    // so we need to ensure a format that will result in the cell being formatted correctly
    // according to the users locale on the next render.
    if (!isNaN(Number(update))) {
      update = formatter(update)
    }

    setLocalValue(update)
  }, [value, formatter, isToman])

  const combinedRed = useCombinedRefs(inputRef, ref)

  return (
    <div className="relative flex size-full items-center">
      <span
        className="txt-compact-small text-ui-fg-muted pointer-events-none absolute start-0 w-fit min-w-4"
        aria-hidden
      >
        {isToman ? getTomanLabel() : currencyInfo.symbol_native}
      </span>
      <CurrencyInput
        {...latinDigitInput}
        {...rest}
        {...attributes}
        ref={combinedRed}
        className="txt-compact-small w-full flex-1 cursor-default appearance-none bg-transparent ps-8 text-end outline-hidden"
        value={localValue || undefined}
        onValueChange={handleValueChange}
        formatValueOnBlur
        onBlur={() => {
          onBlur()
          onInputBlur()

          onChange(
            isToman ? toRialValue(String(localValue)) : localValue,
            value
          )
        }}
        onFocus={onFocus}
        decimalScale={decimals}
        decimalsLimit={decimals}
        autoComplete="off"
        tabIndex={-1}
      />
    </div>
  )
}
