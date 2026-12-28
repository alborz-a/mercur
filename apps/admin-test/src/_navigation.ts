import "@mercurjs/admin/extension-targets"
import { defineNavigationConfig } from "@mercurjs/dashboard-sdk"

export default defineNavigationConfig({
  items: [
    { id: "inventory", hidden: true },
    { id: "reservations", hidden: true },
    { id: "settings/locations", hidden: true },
    { id: "settings/return-reasons", hidden: true },
  ],
})
