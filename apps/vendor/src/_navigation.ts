import "@mercurjs/vendor/extension-targets"
import { defineNavigationConfig } from "@mercurjs/dashboard-sdk"

export default defineNavigationConfig({
  items: [
    { id: "inventory", hidden: true },
    { id: "reservations", hidden: true },
    { id: "settings/locations", hidden: true },
  ],
})
