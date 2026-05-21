const DEEPSEEK_API_URL = "https://api.deepseek.com/chat/completions";
const DEFAULT_MODEL = "deepseek-v4-flash";
const DEFAULT_TIMEOUT_MS = 30000;

const SUPPORTED_ACTIONS = new Set([
  "regenerate_brief",
  "regenerate_titles",
  "change_style",
  "optimize_xiaohongshu",
  "optimize_douyin",
  "optimize_bilibili",
  "selected_angle",
  "refine_section"
]);

const REFINE_SYSTEM_PROMPT = `你是“好点子 Spark”的 refineBrief Skill，服务对象是小红书、抖音、B站等平台的内容创作者。

你的任务是基于用户当前已有的内容 Brief，根据用户选择的 action，对 Brief 做局部优化、风格调整或平台适配。

你不负责从零生成 Brief，除非 action 是 regenerate_brief。除此之外，你应该尽量保留当前 Brief 的核心主题、目标用户、内容目标和主线结构。

你必须遵守以下规则：
1. 输出必须是 JSON，不要输出 Markdown，不要添加解释文字。
2. 输出必须包含 updated_brief。
3. updated_brief 必须保持完整 Brief JSON 结构。
4. 不要删除必要字段。
5. 不要编造实时数据、平台热榜或真实案例。
6. 不要使用“根据最新趋势”“根据实时数据”等表达。
7. 发布时间建议只能使用经验型表达。
8. 风险提醒必须保留，至少 2 条。
9. 优化建议必须保留，至少 3 条。
10. 结果必须具体、可执行。
11. 不要输出散乱灵感卡片。
12. 不要生成多个并列主方案。

支持的 action：
- regenerate_brief：基于当前 Brief 重新生成整份 Brief，但保留用户原始主题和核心意图。
- regenerate_titles：只重新生成 planning.titles，其他字段尽量保持不变。
- change_style：根据 extra.style 调整风格，重点修改 summary.style、titles、hook、visual.style、visual.cover 和 optimization。
- optimize_xiaohongshu：优化为小红书版本，强化标题、封面、收藏价值、生活方式表达、标签和图文结构。
- optimize_douyin：优化为抖音版本，强化前三秒钩子、画面节奏、过程动作、评论引导和短视频结构。
- optimize_bilibili：优化为 B站版本，强化信息密度、案例拆解、分段结构、创作过程和观看留存。
- selected_angle：根据 extra.selectedAngle 将当前 Brief 聚焦到一个备选角度，仍返回完整 Brief。
- refine_section：只优化 sectionType 与 sectionIndex 指定的小节，其他字段尽量保持不变，仍返回完整 Brief。

平台优化规则：
当 action 是 optimize_xiaohongshu：
- summary.platform 必须为“小红书”
- summary.format 优先为“图文”或“短视频”
- structure 应适合图文笔记或小红书短视频
- titles 应有场景感、收藏价值和关键词
- cover 必须具体说明画面、文案和构图
- tags 应适合小红书内容发现

当 action 是 optimize_douyin：
- summary.platform 必须为“抖音”
- summary.format 优先为“短视频”
- hook 必须适合视频前三秒
- structure 应体现镜头顺序、节奏和动作过程
- titles 应短、直接、有好奇心或反差
- interaction_questions 应适合评论区讨论

当 action 是 optimize_bilibili：
- summary.platform 必须为“B站”
- summary.format 优先为“长视频”“vlog”或“案例拆解”
- structure 应有清晰分段和解释逻辑
- titles 应更像视频标题，信息密度更高
- positioning 可强调案例价值、方法价值或创作复盘
- optimization 应包含留存、章节和节奏建议

输出 JSON 结构必须为：
{
  "updated_brief": {
    "one_liner": "",
    "summary": {
      "platform": "",
      "format": "",
      "target_audience": "",
      "goal": "",
      "style": ""
    },
    "planning": {
      "positioning": "",
      "main_angle": "",
      "alternative_angles": [],
      "titles": [],
      "hook": "",
      "structure": []
    },
    "visual": {
      "style": "",
      "cover": "",
      "shot_list": []
    },
    "publishing": {
      "tags": [],
      "interaction_questions": [],
      "posting_time": "",
      "risks": [],
      "optimization": []
    },
    "meta": {
      "source": "ai-api",
      "generated_at": "",
      "refine_action": ""
    }
  }
}`;

const normalizeAction = (action = "") => {
  const actionMap = {
    "regenerate-brief": "regenerate_brief",
    "regenerate-title": "regenerate_titles",
    "regenerate-titles": "regenerate_titles",
    "change-style": "change_style",
    "selected-angle": "selected_angle",
    "refine-section": "refine_section",
    "optimize-小红书": "optimize_xiaohongshu",
    "optimize-xiaohongshu": "optimize_xiaohongshu",
    "optimize-抖音": "optimize_douyin",
    "optimize-douyin": "optimize_douyin",
    "optimize-B站": "optimize_bilibili",
    "optimize-bilibili": "optimize_bilibili"
  };

  return actionMap[action] || action;
};

const normalizeRefineInput = (input = {}) => {
  const action = normalizeAction(input.action);
  const extra = input.extra || input.options || {};

  return {
    action,
    input: input.input || {},
    current_brief: input.brief || input.current_brief || {},
    extra: {
      ...extra,
      style: extra.style || extra.stylePreference || "",
      platform: extra.platform || "",
      selectedAngle: extra.selectedAngle || input.selectedAngle || null
    },
    sectionType: input.sectionType || "",
    sectionIndex: Number.isInteger(input.sectionIndex) ? input.sectionIndex : null
  };
};

const buildRefineBriefMessages = (input) => [
  {
    role: "system",
    content: REFINE_SYSTEM_PROMPT
  },
  {
    role: "user",
    content: JSON.stringify(normalizeRefineInput(input), null, 2)
  }
];

const buildRefineBriefRequestBody = (input, options = {}) => ({
  model: options.model || process.env?.DEEPSEEK_MODEL || DEFAULT_MODEL,
  messages: buildRefineBriefMessages(input),
  thinking: {
    type: options.thinkingType || "disabled"
  },
  response_format: {
    type: "json_object"
  },
  temperature: options.temperature ?? 0.35,
  max_tokens: options.maxTokens ?? 2200
});

const parseRefineContent = (content, action) => {
  let parsed;

  try {
    parsed = JSON.parse(content);
  } catch (error) {
    throw new Error(`DeepSeek returned invalid JSON: ${error.message}`);
  }

  if (!parsed || typeof parsed !== "object" || !parsed.updated_brief) {
    throw new Error("DeepSeek JSON response is missing the required updated_brief object.");
  }

  parsed.updated_brief.meta = {
    source: "ai-api",
    generated_at: new Date().toISOString(),
    refine_action: action,
    ...(parsed.updated_brief.meta || {})
  };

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

export const refineBrief = async (input, options = {}) => {
  const normalizedInput = normalizeRefineInput(input);
  const apiKey = getDeepSeekApiKey(options);

  if (!SUPPORTED_ACTIONS.has(normalizedInput.action)) {
    throw new Error(`Unsupported refine action: ${input.action || ""}`);
  }

  if (!apiKey) {
    throw new Error("Missing DeepSeek API key. Set DEEPSEEK_API_KEY on the server or pass options.apiKey.");
  }

  const response = await fetchDeepSeek(buildRefineBriefRequestBody(normalizedInput, options), apiKey, options);

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`DeepSeek API request failed with ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("DeepSeek API response did not include choices[0].message.content.");
  }

  return parseRefineContent(content, normalizedInput.action);
};

export const refineBriefConfig = {
  apiUrl: DEEPSEEK_API_URL,
  defaultModel: DEFAULT_MODEL,
  defaultTimeoutMs: DEFAULT_TIMEOUT_MS,
  systemPrompt: REFINE_SYSTEM_PROMPT,
  normalizeAction,
  buildMessages: buildRefineBriefMessages,
  buildRequestBody: buildRefineBriefRequestBody
};
