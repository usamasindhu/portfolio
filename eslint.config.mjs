import next from "eslint-config-next";

/** @type {import("eslint").Linter.Config[]} */
const config = [
  ...next,
  {
    rules: {
      "@next/next/no-img-element": "off",
      "react-hooks/exhaustive-deps": "warn",
      // Intentional patterns here: hydration flags, typewriter/countdown timers,
      // and the narrator controller all legitimately setState inside effects.
      "react-hooks/set-state-in-effect": "off",
      // Capturing mount time via `useRef(Date.now())` for run/challenge timing is
      // a deliberate, safe pattern for this game; the React Compiler purity rule
      // is too strict for interactive timing code.
      "react-hooks/purity": "off",
    },
  },
  {
    ignores: [
      "legacy/**",
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
    ],
  },
];

export default config;
