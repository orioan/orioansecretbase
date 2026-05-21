import { generateBrief } from "./services/generateBrief.js";
import { generateSeed } from "./services/generateSeed.js";
import { refineBrief } from "./services/refineBrief.js";

export const generateSeedFromRequestBody = async (body) => generateSeed(body.input || body);

export const generateBriefFromRequestBody = async (body) => generateBrief(body.input || body);

export const refineBriefFromRequestBody = async (body) => refineBrief(body);

export const REQUEST_ERROR_PATTERNS = {
  default: /API key|valid JSON|too large/i,
  refine: /API key|valid JSON|too large|Unsupported refine action/i
};
