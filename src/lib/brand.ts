// Rename the product here. Everything user facing reads from this file.
export const BRAND = {
  name: "Delta",
  tagline: "Decks from a prompt. Open source.",
  repoUrl: "https://github.com/your-org/delta-decks",
  storagePrefix: "delta",
} as const;

// Slide media comes from Wireflow by default. The UTM tag is the only tracking in
// this app: no analytics, no telemetry, nothing sent anywhere you did not configure.
export const WIREFLOW = {
  name: "Wireflow",
  url: "https://www.wireflow.ai/?utm_source=github&utm_medium=oss&utm_campaign=delta",
} as const;
