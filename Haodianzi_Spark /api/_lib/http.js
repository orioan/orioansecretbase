const MAX_BODY_BYTES = 64 * 1024;

const sendJson = (res, statusCode, payload) => {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
};

const readRequestStream = (req) =>
  new Promise((resolveBody, rejectBody) => {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;

      if (Buffer.byteLength(body) > MAX_BODY_BYTES) {
        rejectBody(new Error("Request body is too large."));
        req.destroy();
      }
    });

    req.on("end", () => resolveBody(body));
    req.on("error", rejectBody);
  });

const parseJsonBody = async (req) => {
  if (req.body && typeof req.body === "object") {
    return req.body;
  }

  if (typeof req.body === "string") {
    try {
      return req.body ? JSON.parse(req.body) : {};
    } catch {
      throw new Error("Request body must be valid JSON.");
    }
  }

  const rawBody = await readRequestStream(req);

  try {
    return rawBody ? JSON.parse(rawBody) : {};
  } catch {
    throw new Error("Request body must be valid JSON.");
  }
};

export const handleJsonPost = async (req, res, handler, options = {}) => {
  if (req.method !== "POST") {
    sendJson(res, 405, { error: "Method not allowed." });
    return;
  }

  try {
    const body = await parseJsonBody(req);
    const result = await handler(body);
    sendJson(res, 200, result);
  } catch (error) {
    const badRequestPattern = options.badRequestPattern || /API key|valid JSON|too large/i;
    const statusCode = badRequestPattern.test(error.message) ? 400 : 502;
    sendJson(res, statusCode, { error: error.message });
  }
};
