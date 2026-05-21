const DEEPSEEK_API_URL = "https://api.deepseek.com/chat/completions";
const DEFAULT_MODEL = "deepseek-v4-flash";
const DEFAULT_TIMEOUT_MS = 30000;

const SEED_SYSTEM_PROMPT = `你是“好点子 Spark”的 generateSeed Skill，服务对象是小红书、抖音、B站等平台的内容创作者。

你的任务是把用户输入的一句粗糙想法，整理成一个结构清晰、可带入工作台继续细化的“灵感种子”。

你只负责前置整理，不生成完整内容 Brief。

你必须遵守以下规则：
1. 输出必须是 JSON，不要输出 Markdown，不要添加解释文字。
2. 不要生成完整 Brief。
3. 不要输出标题备选、内容结构、视觉方案、发布标签等完整 Brief 内容。
4. 保留用户原始想法，不要过度扩写。
5. 可以合理推断平台、内容形式、目标用户、内容目标、风格和限制条件。
6. 不要编造具体店名、地点、人物、真实案例或实时数据。
7. 不要假装读取平台热榜或最新趋势。
8. 如果用户明确指定平台、形式或限制条件，必须优先保留。
9. 如果用户没有提供限制条件，默认按“低成本、普通创作者可执行、不依赖复杂设备”处理。
10. 输出结果必须能直接预填工作台字段。

平台推断规则：
- 生活方式、探店、清单、收藏类内容，优先小红书。
- 过程展示、现场互动、反差、动作感内容，优先抖音。
- 案例拆解、方法论、创作复盘内容，优先 B站。

内容形式推断规则：
- 小红书优先图文，其次短视频。
- 抖音优先短视频。
- B站优先长视频、vlog、案例拆解。

输出 JSON 结构必须为：
{
  "seed_title": "",
  "raw_idea_summary": "",
  "content_theme": "",
  "possible_platforms": [],
  "recommended_formats": [],
  "possible_angles": [],
  "missing_info_questions": [],
  "prefill": {
    "topic": "",
    "platform": "",
    "format": "",
    "target_audience": "",
    "goal": "",
    "style": "",
    "constraints": ""
  }
}

prefill 字段必须使用工作台可识别的选项：
- platform：小红书、抖音、B站、公众号、视频号
- format：图文笔记、短视频、长视频、直播预告、品牌故事
- goal：提升收藏和转发、带动到店转化、建立品牌认知、引导评论互动、种草新品
- style：清爽实用、松弛生活感、专业测评感、强钩子爆款感、温柔故事感

recommended_formats 可以使用自然表达，但 prefill.format 必须使用上面的精确选项。`;

const normalizeSeedInput = (input = {}) => {
  if (typeof input === "string") {
    return { raw_idea: input };
  }

  return {
    raw_idea: input.rawIdea || input.raw_idea || input.idea || "",
    platform: input.platform || "",
    format: input.format || input.contentForm || "",
    constraints: input.constraints || ""
  };
};

const buildGenerateSeedMessages = (input) => [
  {
    role: "system",
    content: SEED_SYSTEM_PROMPT
  },
  {
    role: "user",
    content: JSON.stringify(normalizeSeedInput(input), null, 2)
  }
];

const buildGenerateSeedRequestBody = (input, options = {}) => ({
  model: options.model || process.env?.DEEPSEEK_MODEL || DEFAULT_MODEL,
  messages: buildGenerateSeedMessages(input),
  thinking: {
    type: options.thinkingType || "disabled"
  },
  response_format: {
    type: "json_object"
  },
  temperature: options.temperature ?? 0.35,
  max_tokens: options.maxTokens ?? 1200
});

const parseSeedContent = (content) => {
  let parsed;

  try {
    parsed = JSON.parse(content);
  } catch (error) {
    throw new Error(`DeepSeek returned invalid JSON: ${error.message}`);
  }

  if (!parsed || typeof parsed !== "object" || !parsed.prefill) {
    throw new Error("DeepSeek JSON response is missing the required prefill object.");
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

export const generateSeed = async (input, options = {}) => {
  const apiKey = getDeepSeekApiKey(options);

  if (!apiKey) {
    throw new Error("Missing DeepSeek API key. Set DEEPSEEK_API_KEY on the server or pass options.apiKey.");
  }

  const response = await fetchDeepSeek(buildGenerateSeedRequestBody(input, options), apiKey, options);

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`DeepSeek API request failed with ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("DeepSeek API response did not include choices[0].message.content.");
  }

  return parseSeedContent(content);
};

export const generateSeedConfig = {
  apiUrl: DEEPSEEK_API_URL,
  defaultModel: DEFAULT_MODEL,
  defaultTimeoutMs: DEFAULT_TIMEOUT_MS,
  systemPrompt: SEED_SYSTEM_PROMPT,
  buildMessages: buildGenerateSeedMessages,
  buildRequestBody: buildGenerateSeedRequestBody
};
