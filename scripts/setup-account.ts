import "dotenv/config";
import { createInterface } from "node:readline/promises";
import password from "@inquirer/password";
import { minimumPasswordLength } from "@/schemas/auth";
import { setupAccount } from "@/server/modules/auth";
import { db } from "@/server/lib/db";

async function main() {
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 1 || args[0] !== "--replace")) {
    console.error("Usage: npm run setup:account [-- --replace]");
    process.exitCode = 1;
    return;
  }
  const replacing = args[0] === "--replace";
  if (replacing) console.log("This updates the existing account and signs out all sessions. Clients, work, reports and business details will be kept.");
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const { currentEmail, ...profile } = await (async () => {
    try {
      return {
        currentEmail: replacing ? await rl.question("Current account email: ") : undefined,
        name: await rl.question("Name: "),
        email: await rl.question("Sign-in email: "),
      };
    } finally {
      rl.close();
    }
  })();
  const secret = await password({ message: `Password (${minimumPasswordLength}+ characters, max 72 bytes)` });
  if (secret !== await password({ message: "Repeat password" })) {
    console.error("Passwords do not match.");
    process.exitCode = 1;
    return;
  }
  const error = await setupAccount({ ...profile, password: secret }, currentEmail);
  if (error) {
    console.error(error);
    process.exitCode = 1;
  } else {
    console.log(replacing ? "Account updated. Sign in again." : "Account created. You can now sign in.");
  }
}

main().catch(() => {
  console.error("Setup interrupted or database unavailable.");
  process.exitCode = 1;
}).finally(() => db.$disconnect());
