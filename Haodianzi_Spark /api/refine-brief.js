import { handleJsonPost } from "./_lib/http.js";
import { REQUEST_ERROR_PATTERNS, refineBriefFromRequestBody } from "../backend/server.mjs";

export default async function handler(req, res) {
  await handleJsonPost(req, res, refineBriefFromRequestBody, {
    badRequestPattern: REQUEST_ERROR_PATTERNS.refine
  });
}
