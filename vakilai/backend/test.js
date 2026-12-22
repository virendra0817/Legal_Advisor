import { Mistral } from "@mistralai/mistralai";
import dotenv from "dotenv";
import { logError } from "./utils/safeLog.js";

dotenv.config();

const client = new Mistral({
  apiKey: process.env.MISTRAL_API_KEY,
});

try {
  const response = await client.chat.complete({
    model: "mistral-small-latest",
    messages: [
      {
        role: "user",
        content: "Hello"
      }
    ]
  });

  console.log("Mistral smoke test completed:", Boolean(response.choices?.length));
} catch (err) {
  logError("Mistral smoke test failed", err);
  process.exitCode = 1;
}