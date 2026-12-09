import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier";
import boundaries from "eslint-plugin-boundaries";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

const strictTypeCheckedRules = tseslint.configs.strictTypeChecked.reduce(
  (acc, cfg) => ({ ...acc, ...cfg.rules }),
  {},
);

const stylisticTypeCheckedRules = tseslint.configs.stylisticTypeChecked.reduce(
  (acc, cfg) => ({ ...acc, ...cfg.rules }),
  {},
);

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["**/*.ts", "**/*.tsx", "**/*.mts"],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      boundaries,
    },
    settings: {
      "boundaries/elements": [
        { type: "app", pattern: "app/**/*" },
        { type: "features", pattern: "features/*", capture: ["feature"] },
        {
          type: "shared",
          pattern: ["components/**/*", "lib/**/*", "hooks/**/*", "types/**/*"],
        },
      ],
    },
    rules: {
      ...strictTypeCheckedRules,
      ...stylisticTypeCheckedRules,

      /* 1. CERO TRAMPAS DE TIPADO */
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unsafe-assignment": "error",
      "@typescript-eslint/no-unsafe-call": "error",
      "@typescript-eslint/no-unsafe-member-access": "error",
      "@typescript-eslint/no-unsafe-return": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
      "@typescript-eslint/consistent-type-assertions": [
        "error",
        { assertionStyle: "never" },
      ],
      "@typescript-eslint/ban-ts-comment": [
        "error",
        {
          "ts-ignore": true,
          "ts-nocheck": true,
          "ts-expect-error": "allow-with-description",
          minimumDescriptionLength: 15,
        },
      ],
      "no-restricted-properties": [
        "error",
        {
          object: "process",
          property: "env",
          message:
            "Usá el módulo de env tipado y validado, no process.env directo.",
        },
      ],
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["../../*"],
              message:
                "Evitá imports relativos profundos; usá alias o límites definidos.",
            },
          ],
        },
      ],
      "max-params": ["error", 5],
      "max-statements": ["error", 20],

      /* 2. PROMISES Y ASINCRONÍA DETERMINÍSTICA */
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": "error",
      "@typescript-eslint/await-thenable": "error",

      /* 3. CONTROL DE COMPLEJIDAD Y ARCHIVOS GIGANTES */
      "max-lines": [
        "error",
        { max: 350, skipBlankLines: true, skipComments: true },
      ],
      "max-lines-per-function": [
        "error",
        { max: 80, skipBlankLines: true, skipComments: true },
      ],
      complexity: ["error", 10],
      "max-depth": ["error", 3],
      "no-console": ["error", { allow: ["warn", "error"] }],

      /* 4. REACT SIN BUGS SILENCIOSOS */
      "react-hooks/exhaustive-deps": "error",
      "react/jsx-no-leaked-render": [
        "error",
        { validStrategies: ["ternary", "coerce"] },
      ],

      /* 5. FRONTERAS ARQUITECTÓNICAS */
      "boundaries/element-types": "off",
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          policies: [
            {
              from: { type: "app" },
              allow: [
                { to: { element: { type: "features" } } },
                { to: { element: { type: "shared" } } },
              ],
            },
            {
              from: { type: "features" },
              allow: [
                { to: { element: { type: "shared" } } },
                {
                  to: {
                    element: {
                      type: "features",
                      captured: { feature: "{{from.feature}}" },
                    },
                  },
                },
              ],
            },
            {
              from: { type: "shared" },
              allow: [{ to: { element: { type: "shared" } } }],
            },
          ],
        },
      ],
    },
  },

  {
    files: ["lib/env.ts"],
    rules: {
      "no-restricted-properties": "off",
    },
  },

  {
    // Playwright tests run in Node, outside the Next.js app, and read their
    // base URL and test credentials from the shell environment.
    files: ["e2e/**/*.ts", "playwright.config.ts"],
    rules: {
      "no-restricted-properties": "off",
    },
  },

  prettier,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "playwright-report/**",
    "test-results/**",
  ]),
]);

export default eslintConfig;
