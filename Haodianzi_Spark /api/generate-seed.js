import { handleJsonPost } from "./_lib/http.js";
import { REQUEST_ERROR_PATTERNS, generateSeedFromRequestBody } from "../backend/server.mjs";

export default async function handler(req, res) {
  await handleJsonPost(req, res, generateSeedFromRequestBody, {
    badRequestPattern: REQUEST_ERROR_PATTERNS.default
  });
}
