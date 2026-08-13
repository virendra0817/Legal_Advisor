import { Mistral } from "@mistralai/mistralai";
import dotenv from "dotenv";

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

  console.log(response);
} catch (err) {
  console.error("Status:", err.status);
  console.error("Message:", err.message);
  console.error(err);
}