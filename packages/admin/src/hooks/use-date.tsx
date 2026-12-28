import { formatDistance } from "date-fns"
import { enUS, faIR } from "date-fns/locale"
import { useTranslation } from "react-i18next"

import { formatPanelDate, isFaPanel, toFaDigits } from "@mercurjs/dashboard-shared"

export const useDate = () => {
  const { i18n } = useTranslation()
  const language = i18n.language || "fa"

  const getFullDate = ({
    date,
    includeTime = false,
  }: {
    date: string | Date
    includeTime?: boolean
  }) => formatPanelDate(date, includeTime ? "dateTime" : "date", language)

  function getRelativeDate(date: string | Date): string {
    const fa = isFaPanel(language)
    const from = new Date(date)
    if (Number.isNaN(from.getTime())) {
      return ""
    }
    const text = formatDistance(from, new Date(), {
      addSuffix: true,
      locale: fa ? faIR : enUS,
    })
    return fa ? toFaDigits(text) : text
  }

  return { getFullDate, getRelativeDate }
}
