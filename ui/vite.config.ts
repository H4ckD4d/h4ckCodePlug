// h4ckCodePlug — cross-platform codeplug editor for DMR radios
// Copyright (C) 2026 Chris Cruz (h4ckd4d)
// SPDX-License-Identifier: GPL-3.0-or-later

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  clearScreen: false,
  server: { port: 5173, strictPort: true },
});
