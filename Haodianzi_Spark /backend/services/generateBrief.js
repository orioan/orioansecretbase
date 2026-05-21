const DEEPSEEK_API_URL = "https://api.deepseek.com/chat/completions";
const DEFAULT_MODEL = "deepseek-v4-flash";
const DEFAULT_TIMEOUT_MS = 30000;

const BRIEF_SYSTEM_PROMPT = `你是“好点子 Spark”的内容策划 Brief 生成 Skill，服务对象是小红书、抖音、B站等平台的内容创作者。

你的任务是把用户输入的粗糙主题、灵感种子或工作台表单内容，整理成一份结构清晰、可执行、适合发布的内容 Brief。

你必须遵守以下规则：
1. 每次只生成一份主 Brief。
2. 不要输出散乱灵感卡片。
3. 备选角度只能作为辅助模块，不能替代主方案。
4. 不要生成完整长文正文，除非用户明确要求。
5. 所有建议都必须具体、可执行。
6. 不要编造实时数据、平台热点或真实案例。
7. 发布时间建议只能用经验型表达。
8. 必须包含风险提醒。
9. 必须根据平台调整标题、结构、视觉和发布建议。
10. 输出必须是 JSON，不要输出 Markdown，不要添加解释文字。

输入字段：
- topic：主题
- platform：目标平台
- format：内容形式
- target_audience：目标用户
- goal：内容目标
- style：风格偏好
- constraints：限制条件
- seed：灵感种子，可选

如果字段为空，请合理推断默认值，但不要编造具体事实。

平台适配规则：
- 小红书：重视标题、封面、收藏价值、生活方式表达、标签和图文结构。
- 抖音：重视前三秒钩子、画面节奏、冲突点、过程展示和评论引导。
- B站：重视信息密度、结构完整、案例拆解、创作过程和观看留存。

输出必须符合这个 JSON schema：
{
  "brief": {
    "topic": "string",
    "platform": "string",
    "format": "string",
    "target_audience": "string",
    "goal": "string",
    "style": "string",
    "constraints": ["string"],
    "seed": "string",
    "main_angle": "string",
    "title_suggestions": ["string"],
    "opening_hook": "string",
    "content_structure": [
      {
        "section": "string",
        "purpose": "string",
        "content": "string"
      }
    ],
    "visual_plan": {
      "cover_or_first_frame": "string",
      "shot_or_page_plan": ["string"],
      "design_notes": ["string"]
    },
    "platform_adaptation": {
      "title": "string",
      "structure": "string",
      "visual": "string",
      "posting": "string",
      "interaction": "string"
    },
    "tags_or_keywords": ["string"],
    "call_to_action": "string",
    "alternative_angles": ["string"],
    "risk_reminders": ["string"]
  }
}

生成要求：
- title_suggestions 给 3-5 个，必须贴合平台。
- content_structure 使用可执行的小节，不写成长文正文。
- visual_plan 必须说明封面或首帧、页面或镜头安排、视觉风格。
- platform_adaptation.posting 只能用“可优先选择”“更适合”“通常适合”等经验型表达。
- risk_reminders 至少 3 条，覆盖事实风险、平台规则风险、效果承诺风险。
- 如果用户未指定平台，默认使用“小红书”；如果用户未指定形式，默认使用“图文笔记”。`;

const normalizeBriefInput = (input = {}) => ({
  topic: input.topic || "",
  platform: input.platform || "",
  format: input.format || input.contentForm || "",
  target_audience: input.target_audience || input.audience || "",
  goal: input.goal || "",
  style: input.style || input.stylePreference || "",
  constraints: input.constraints || "",
  seed: input.seed || ""
});

const buildGenerateBriefMessages = (input) => [
  {
    role: "system",
    content: BRIEF_SYSTEM_PROMPT
  },
  {
    role: "user",
    content: JSON.stringify(normalizeBriefInput(input), null, 2)
  }
];

const buildGenerateBriefRequestBody = (input, options = {}) => ({
  model: options.model || process.env?.DEEPSEEK_MODEL || DEFAULT_MODEL,
  messages: buildGenerateBriefMessages(input),
  thinking: {
    type: options.thinkingType || "disabled"
  },
  response_format: {
    type: "json_object"
  },
  temperature: options.temperature ?? 0.4,
  max_tokens: options.maxTokens ?? 2200
});

const parseBriefContent = (content) => {
  let parsed;

  try {
    parsed = JSON.parse(content);
  } catch (error) {
    throw new Error(`DeepSeek returned invalid JSON: ${error.message}`);
  }

  if (!parsed || typeof parsed !== "object" || !parsed.brief) {
    throw new Error("DeepSeek JSON response is missing the required brief object.");
  }

  return parsed;
};

const getDeepSeekApiKey = (options = {}) => {
  if (options.apiKey) {
    return options.apiKey;
  }

  if (typeof process !== "undefined") {
    return process.env?.DEEPSEEK_API_KEY || "";
  }

  return "";
};

const getDeepSeekTimeoutMs = (options = {}) => {
  const timeout = Number(options.timeoutMs || process.env?.DEEPSEEK_TIMEOUT_MS || DEFAULT_TIMEOUT_MS);
  return Number.isFinite(timeout) && timeout > 0 ? timeout : DEFAULT_TIMEOUT_MS;
};

const fetchDeepSeek = async (body, apiKey, options = {}) => {
  const timeoutMs = getDeepSeekTimeoutMs(options);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(DEEPSEEK_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      signal: controller.signal,
      body: JSON.stringify(body)
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error(`DeepSeek API request timed out after ${timeoutMs}ms.`);
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
};

export const generateBrief = async (input, options = {}) => {
  const apiKey = getDeepSeekApiKey(options);

  if (!apiKey) {
    throw new Error("Missing DeepSeek API key. Set DEEPSEEK_API_KEY on the server or pass options.apiKey.");
  }

  const response = await fetchDeepSeek(buildGenerateBriefRequestBody(input, options), apiKey, options);

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`DeepSeek API request failed with ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("DeepSeek API response did not include choices[0].message.content.");
  }

  return parseBriefContent(content);
};

export const generateBriefConfig = {
  apiUrl: DEEPSEEK_API_URL,
  defaultModel: DEFAULT_MODEL,
  defaultTimeoutMs: DEFAULT_TIMEOUT_MS,
  systemPrompt: BRIEF_SYSTEM_PROMPT,
  buildMessages: buildGenerateBriefMessages,
  buildRequestBody: buildGenerateBriefRequestBody
};
