import { forwardRef } from "react"

import { fromTehranWall, isFaPanel, toTehranWall } from "../../../lib/fa-date"
import {
  JalaliDatePickerInner,
  type JalaliDatePickerProps as InnerProps,
} from "./jalali-date-picker-inner"

export type JalaliDatePickerProps = InnerProps & {
  /** "tehran" (default): value is an instant, shown in Tehran time. "local": value is a plain day built from local fields. */
  zone?: "tehran" | "local"
}

/** Works on Tehran clock time whatever the browser's zone is. */
export const JalaliDatePicker = forwardRef<HTMLButtonElement, JalaliDatePickerProps>(
  ({ zone = "tehran", value, onChange, minValue, maxValue, ...rest }, ref) => {
    const convert = zone === "tehran" && isFaPanel()
    const show = (d?: Date | null) =>
      d && convert && !Number.isNaN(new Date(d).getTime()) ? toTehranWall(new Date(d)) : d
    return (
      <JalaliDatePickerInner
        {...rest}
        ref={ref}
        value={show(value)}
        minValue={show(minValue)}
        maxValue={show(maxValue)}
        onChange={(d) => onChange?.(d && convert ? fromTehranWall(d) : d)}
      />
    )
  }
)
JalaliDatePicker.displayName = "JalaliDatePicker"
