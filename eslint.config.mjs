import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "assets-src/**"]),
  {
    rules: {
      // images.unoptimized is true in this project, so plain <img> costs nothing extra
      "@next/next/no-img-element": "off",
    },
  },
  {
    // @react-pdf/renderer's Image is not an HTML <img> element.
    files: ["lib/pdf/**"],
    rules: { "jsx-a11y/alt-text": "off" },
  },
]);

export default eslintConfig;
