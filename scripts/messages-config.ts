// Local preview settings. The public configuration is supplied only at launch.
import { createInterface } from "node:readline/promises";
import { readCloudConfig } from "../src/core/cloud-config";

export const base = "/SHEN-LOVE-EMU-HOUJO/";
export const templateHost = "cozy-unconfigured-test.supabase.co";
export const templateKey = "sb_publishable_unconfigured_test_project";

export async function promptForProject() {
  const terminal = createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  async function setting(value: string | undefined, prompt: string) {
    if (value) return value.trim();
    if (!process.stdin.isTTY)
      throw Error(
        "Run the preview in a terminal with your separate test project.",
      );
    return (await terminal.question(prompt)).trim();
  }
  try {
    console.log("The Cozy Science Lab • Messages for fictional accounts only");
    const url = await setting(
      process.env.CSL_TEST_URL,
      "Test project URL (https://…supabase.co) → ",
    );
    if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url))
      throw Error("Copy the test project’s HTTPS URL from Supabase Connect.");
    if (new URL(url).hostname === "qevqgbuyboeudxlhfiik.supabase.co")
      throw Error(
        "This is the classroom project. Use a separate test project.",
      );
    const key = await setting(
      process.env.CSL_TEST_PUBLISHABLE_KEY,
      "Publishable key (sb_publishable_… only) → ",
    );
    return readCloudConfig({
      VITE_BACKEND_MODE: "supabase",
      VITE_SUPABASE_URL: url,
      VITE_SUPABASE_PUBLISHABLE_KEY: key,
    });
  } finally {
    terminal.close();
  }
}
