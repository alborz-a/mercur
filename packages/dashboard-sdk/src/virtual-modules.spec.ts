import { expect, it } from "vitest"

import { CONFIG_VIRTUAL_MODULE } from "./constants"
import type { BuiltMercurConfig } from "./types"
import { loadVirtualModule, resolveVirtualModule } from "./virtual-modules"

const load = (backendUrl: string) =>
    loadVirtualModule({
        id: resolveVirtualModule(CONFIG_VIRTUAL_MODULE),
        mercurConfig: { backendUrl } as BuiltMercurConfig,
        cwd: "/",
    })

it("an empty backendUrl is the origin the panel is opened from", () => {
    expect(load("")).toContain("backendUrl: window.location.origin")
    expect(load("https://api.example.com")).toBe(
        'export default {"backendUrl":"https://api.example.com"}'
    )
})
