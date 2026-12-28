import { existsSync } from "node:fs"
import { defineConfig } from "vite"

export default defineConfig({
  build: { target: "es2022" },
  base: "./",
  define: {
    __HAS_LAMP_RESERVOIR__: JSON.stringify(existsSync(new URL("./public/assets/chapter3/obj_lamp_reservoir.png", import.meta.url))),
  },
})
