import nextVitals from "eslint-config-next/core-web-vitals";

const config = [
  ...nextVitals,
  {
    rules: {
      // Loading data or reading browser storage after the first render is intentional here
      "react-hooks/set-state-in-effect": "off",
    },
  },
  { ignores: [".next/**", "next-env.d.ts", "public/sw.js"] },
];

export default config;
