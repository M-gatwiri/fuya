import "dotenv/config";
import { createInterface } from "node:readline/promises";
import password from "@inquirer/password";
import { setupAccount } from "@/server/modules/auth";
import { db } from "@/server/lib/db";

async function main() {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const profile = await (async () => {
    try {
      return { name: await rl.question("Name: "), email: await rl.question("Email: ") };
    } finally {
      rl.close();
    }
  })();
  const secret = await password({ message: "Password (15+ characters, max 72 bytes)" });
  if (secret !== await password({ message: "Repeat password" })) {
    console.error("Passwords do not match.");
    process.exitCode = 1;
    return;
  }
  const error = await setupAccount({ ...profile, password: secret });
  if (error) {
    console.error(error);
    process.exitCode = 1;
  } else {
    console.log("Account created. You can now sign in.");
  }
}

main().catch(() => {
  console.error("Setup interrupted or database unavailable.");
  process.exitCode = 1;
}).finally(() => db.$disconnect());
