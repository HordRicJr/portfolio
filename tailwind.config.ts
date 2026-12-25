import type { Config } from "tailwindcss";

/** Only the base reset is used: each stylesheet is written by hand. */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
};

export default config;
