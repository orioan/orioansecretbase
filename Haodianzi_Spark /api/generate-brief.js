import { handleJsonPost } from "./_lib/http.js";
import { REQUEST_ERROR_PATTERNS, generateBriefFromRequestBody } from "../backend/server.mjs";

export default async function handler(req, res) {
  await handleJsonPost(req, res, generateBriefFromRequestBody, {
    badRequestPattern: REQUEST_ERROR_PATTERNS.default
  });
}
