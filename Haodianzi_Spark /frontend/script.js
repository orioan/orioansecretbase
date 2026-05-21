const form = document.querySelector("#sparkForm");
const briefOneLiner = document.querySelector("#briefOneLiner");
const briefOneLinerPanel = document.querySelector(".brief-one-liner");
const briefSummary = document.querySelector("#briefSummary");
const planningSection = document.querySelector("#planningSection");
const visualSection = document.querySelector("#visualSection");
const publishSection = document.querySelector("#publishSection");
const angleOptions = document.querySelector("#angleOptions");
const angleBank = document.querySelector(".angle-bank");
const briefDocument = document.querySelector("#briefDocument");
const sparkOutput = document.querySelector(".spark-output");
const briefLoading = document.querySelector("#briefLoading");
const briefLoadingKicker = document.querySelector("#briefLoadingKicker");
const briefLoadingTitle = document.querySelector("#briefLoadingTitle");
const briefLoadingText = document.querySelector("#briefLoadingText");
const apiErrorPanel = document.querySelector("#apiErrorPanel");
const apiErrorText = document.querySelector("#apiErrorText");
const localFallbackButton = document.querySelector("#localFallbackButton");
const themeToggle = document.querySelector("#themeToggle");
const briefCollapseButton = document.querySelector("#briefCollapseButton");
const seedMaker = document.querySelector("#seedMaker");
const seedInput = document.querySelector("#seedInput");
const seedStatus = document.querySelector("#seedStatus");
const seedGrid = document.querySelector("#seedGrid");
const sampleBrief = document.querySelector("#sampleBrief");
const samplePreview = document.querySelector("#samplePreview");
const sampleExpanded = document.querySelector("#sampleExpanded");
const sampleCollapseButton = document.querySelector("#sampleCollapseButton");
const copyBriefButton = document.querySelector("#copyBriefButton");
const exportBriefButton = document.querySelector("#exportBriefButton");
const regenerateBriefButton = document.querySelector("#regenerateBriefButton");
const regenerateTitleButton = document.querySelector("#regenerateTitleButton");
const changeStyleButton = document.querySelector("#changeStyleButton");
const optimizeXhsButton = document.querySelector("#optimizeXhsButton");
const optimizeDouyinButton = document.querySelector("#optimizeDouyinButton");
const optimizeBilibiliButton = document.querySelector("#optimizeBilibiliButton");
const platformSelect = document.querySelector("#platformSelect");
const styleSelect = document.querySelector("#styleSelect");
const optionalFields = Array.from(form.querySelectorAll("textarea:not(#topicInput), select"));

const styleOptions = Array.from(styleSelect.options).map((option) => option.value).filter(Boolean);
const API_ENDPOINTS = {
  generateSeed: "/api/generate-seed",
  generateBrief: "/api/generate-brief",
  refineBrief: "/api/refine-brief"
};

const briefLoadingMessages = [
  "正在把主题、目标用户、角度、钩子和发布动作贴到同一张内容地图上。",
  "正在筛选最稳的内容切口，保留能直接执行的标题和结构。",
  "正在整理拍摄提示、封面方向和发布前检查项。",
  "正在把零散信息收束成一份清晰的主 Brief 文档。"
];

const inspirationSeeds = [
  {
    category: "咖啡馆 / 生活方式",
    title: "周末咖啡编辑部",
    idea: "把顾客的一句话灵感贴成店内小报。",
    platform: "小红书",
    direction: "活动预告 + 到店互动",
    seed: {
      topic: "给独立咖啡馆做一个周末灵感墙活动",
      platform: "小红书",
      contentForm: "图文笔记",
      audience: "周末喜欢探店、愿意参与线下小活动的城市年轻人",
      goal: "带动到店转化",
      stylePreference: "松弛生活感",
      constraints: "预算低；需要适合手机拍摄；不要夸张承诺"
    }
  },
  {
    category: "城市散步 / 旅行记录",
    title: "一条慢速街区路线",
    idea: "用 3 个停顿点记录一座城市的呼吸。",
    platform: "小红书",
    direction: "路线清单 + 情绪观察",
    seed: {
      topic: "做一条城市散步路线记录，突出街区里的慢节奏细节",
      platform: "小红书",
      contentForm: "图文笔记",
      audience: "周末想低成本出门、喜欢城市观察和拍照记录的人",
      goal: "提升收藏和转发",
      stylePreference: "温柔故事感",
      constraints: "路线不宜太长；避免过度推荐商业消费；保留真实体验"
    }
  },
  {
    category: "摄影 / 影像创作",
    title: "三张照片讲一个下午",
    idea: "用光线、动作和空镜组成微型影像故事。",
    platform: "B站",
    direction: "拍摄拆解 + 成片复盘",
    seed: {
      topic: "用三张照片讲述一个普通下午的影像创作方法",
      platform: "B站",
      contentForm: "长视频",
      audience: "想提升叙事感、但不知道怎么组织照片的新手摄影创作者",
      goal: "建立品牌认知",
      stylePreference: "专业测评感",
      constraints: "不依赖昂贵器材；需要给出可复用拍摄步骤；避免玄学表达"
    }
  },
  {
    category: "品牌活动 / 新媒体运营",
    title: "新品试饮投票日",
    idea: "让顾客给新品命名，再把票选过程变内容。",
    platform: "抖音",
    direction: "线下参与 + 短视频传播",
    seed: {
      topic: "为门店新品做一次顾客参与式命名和试饮活动",
      platform: "抖音",
      contentForm: "短视频",
      audience: "附近愿意尝鲜、喜欢参与门店互动的年轻顾客",
      goal: "种草新品",
      stylePreference: "强钩子爆款感",
      constraints: "活动规则要简单；不能承诺销量效果；画面需要有投票动作"
    }
  },
  {
    category: "个人表达 / 情绪内容",
    title: "今天只完成一件小事",
    idea: "把低能量日的自我照顾写成轻量清单。",
    platform: "公众号",
    direction: "情绪共鸣 + 行动清单",
    seed: {
      topic: "写一篇关于低能量日如何只完成一件小事的个人表达内容",
      platform: "公众号",
      contentForm: "品牌故事",
      audience: "最近压力大、需要温和自我整理的读者",
      goal: "引导评论互动",
      stylePreference: "温柔故事感",
      constraints: "不做心理诊断；避免制造焦虑；建议要轻量可执行"
    }
  }
];

let currentBrief = null;
let variantRound = 0;
let briefCollapsed = true;
let sampleCollapsed = true;
let pendingFallback = null;
let briefLoadingMessageIndex = 0;
let briefLoadingMessageTimer = null;

function textOrFallback(value, fallback) {
  const cleanValue = String(value || "").trim();
  return cleanValue || fallback;
}

function readStoredTheme() {
  try {
    return window.localStorage.getItem("spark-theme");
  } catch {
    return "";
  }
}

function writeStoredTheme(value) {
  try {
    if (value) {
      window.localStorage.setItem("spark-theme", value);
    } else {
      window.localStorage.removeItem("spark-theme");
    }
  } catch {
    // Storage can be unavailable on local file previews; theme still works for the session.
  }
}

const storedTheme = readStoredTheme();
if (storedTheme) {
  document.documentElement.dataset.theme = storedTheme;
}

async function postJson(url, payload) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `请求失败：${response.status}`);
  }
  return data;
}

const briefApi = {
  async generateSeed(rawIdea) {
    return normalizeSeed(await postJson(API_ENDPOINTS.generateSeed, { rawIdea }));
  },
  async generateBrief(input) {
    return normalizeBrief(await postJson(API_ENDPOINTS.generateBrief, { input }));
  },
  async refineBrief(action, payload) {
    return normalizeBrief(await postJson(API_ENDPOINTS.refineBrief, { action, ...payload }));
  }
};

function normalizeSeed(seed) {
  const prefill = seed.prefill && typeof seed.prefill === "object" ? seed.prefill : seed;

  return {
    topic: textOrFallback(prefill.topic, "一个还没命名的内容想法"),
    platform: textOrFallback(prefill.platform, "小红书"),
    contentForm: normalizeContentForm(prefill.format || prefill.contentForm || prefill.content_form),
    audience: textOrFallback(prefill.target_audience || prefill.audience, "对这个主题有兴趣、需要清晰方向和可执行建议的用户"),
    goal: normalizeGoal(prefill.goal),
    stylePreference: normalizeStylePreference(prefill.style || prefill.stylePreference || prefill.style_preference),
    constraints: textOrFallback(prefill.constraints, "低成本、普通创作者可执行、不依赖复杂设备")
  };
}

function normalizeContentForm(value) {
  const text = String(value || "").trim();

  if (/短视频|抖音/.test(text)) {
    return "短视频";
  }
  if (/长视频|vlog|案例拆解|B站/i.test(text)) {
    return "长视频";
  }
  if (/直播/.test(text)) {
    return "直播预告";
  }
  if (/品牌|故事/.test(text)) {
    return "品牌故事";
  }

  return "图文笔记";
}

function normalizeGoal(value) {
  const text = String(value || "").trim();

  if (/到店|转化|顾客|人气|参与|活动/.test(text)) {
    return "带动到店转化";
  }
  if (/品牌|认知|信任/.test(text)) {
    return "建立品牌认知";
  }
  if (/评论|互动|讨论/.test(text)) {
    return "引导评论互动";
  }
  if (/新品|种草|产品|推广/.test(text)) {
    return "种草新品";
  }

  return "提升收藏和转发";
}

function normalizeStylePreference(value) {
  const text = String(value || "").trim();

  if (/生活|温馨|松弛|日常/.test(text)) {
    return "松弛生活感";
  }
  if (/专业|测评|理性|拆解/.test(text)) {
    return "专业测评感";
  }
  if (/钩子|爆款|反差|冲突/.test(text)) {
    return "强钩子爆款感";
  }
  if (/温柔|故事|情绪/.test(text)) {
    return "温柔故事感";
  }

  return "清爽实用";
}

function normalizeSection(section, fallbackTitle) {
  return {
    title: textOrFallback(section?.title, fallbackTitle),
    items: Array.isArray(section?.items) && section.items.length
      ? section.items.map((item) => String(item))
      : ["补充一个具体、可执行的内容判断。"]
  };
}

function normalizeAngle(angle) {
  return {
    label: textOrFallback(angle?.label, "备选角度"),
    title: textOrFallback(angle?.title, "换一个切入点"),
    body: textOrFallback(angle?.body, "从不同用户动机出发，重新组织标题、结构和发布动作。")
  };
}

function normalizeItems(items, fallback) {
  if (Array.isArray(items) && items.length) {
    return items.map((item) => String(item));
  }

  if (items) {
    return [String(items)];
  }

  return [fallback];
}

function normalizeStructuredApiBrief(apiBrief) {
  const summary = apiBrief.summary || {};
  const planning = apiBrief.planning || {};
  const visual = apiBrief.visual || {};
  const publishing = apiBrief.publishing || {};
  const meta = apiBrief.meta || {};

  return {
    one_liner: textOrFallback(apiBrief.one_liner || apiBrief.oneLiner, "先生成一份可执行内容 Brief。"),
    summary,
    planning: [
      {
        title: "内容定位",
        items: normalizeItems(planning.positioning, "明确这条内容的目标、受众和平台表达。")
      },
      {
        title: "选题角度",
        items: [
          textOrFallback(planning.main_angle, "围绕当前主题保留一个清晰主角度。"),
          ...normalizeItems(planning.alternative_angles, "保留少量备选角度作为辅助。")
        ]
      },
      {
        title: "标题备选",
        items: normalizeItems(planning.titles, "补充 3 个贴合平台的标题。")
      },
      {
        title: "开头钩子",
        items: normalizeItems(planning.hook, "用一个具体痛点或画面进入。")
      },
      {
        title: "内容结构",
        items: normalizeItems(planning.structure, "按平台节奏拆成可执行步骤。")
      }
    ],
    visual: [
      {
        title: "视觉风格",
        items: normalizeItems(visual.style, "视觉风格需要贴合平台和内容目标。")
      },
      {
        title: "封面建议",
        items: normalizeItems(visual.cover, "明确封面画面、文案和构图。")
      },
      {
        title: "拍摄清单",
        items: normalizeItems(visual.shot_list, "补充可执行镜头或页面清单。")
      }
    ],
    publishing: [
      {
        title: "标签",
        items: normalizeItems(publishing.tags, "补充平台适配关键词。")
      },
      {
        title: "互动问题",
        items: normalizeItems(publishing.interaction_questions, "设计评论区可回答的问题。")
      },
      {
        title: "发布时间建议",
        items: normalizeItems(publishing.posting_time, "使用经验型表达给出发布建议。")
      },
      {
        title: "风险提醒",
        items: normalizeItems(publishing.risks, "保留事实、规则和效果承诺风险。")
      },
      {
        title: "优化建议",
        items: normalizeItems(publishing.optimization, "补充至少 3 条可执行优化建议。")
      }
    ],
    meta: {
      platform: textOrFallback(summary.platform || meta.platform, "小红书"),
      contentForm: textOrFallback(summary.format || meta.contentForm || meta.content_form, "图文笔记"),
      audience: textOrFallback(summary.target_audience || meta.audience, "对主题感兴趣的用户"),
      goal: textOrFallback(summary.goal || meta.goal, "提升收藏和转发"),
      stylePreference: textOrFallback(summary.style || meta.stylePreference || meta.style_preference, "清爽实用"),
      constraints: textOrFallback(meta.constraints, "避免夸张承诺，保持信息准确"),
      source: textOrFallback(meta.source, "ai-api")
    },
    selectedAngle: apiBrief.selectedAngle || apiBrief.selected_angle || null,
    angles: normalizeItems(planning.alternative_angles, "")
      .filter(Boolean)
      .map((angle, index) => ({
        label: `备选角度 ${index + 1}`,
        title: String(angle),
        body: "作为辅助角度保留，不替代当前主方案。"
      }))
  };
}

function normalizeGeneratedBrief(apiBrief) {
  return normalizeStructuredApiBrief({
    one_liner: apiBrief.main_angle,
    summary: {
      platform: apiBrief.platform,
      format: apiBrief.format,
      target_audience: apiBrief.target_audience,
      goal: apiBrief.goal,
      style: apiBrief.style
    },
    planning: {
      positioning: apiBrief.topic,
      main_angle: apiBrief.main_angle,
      alternative_angles: apiBrief.alternative_angles,
      titles: apiBrief.title_suggestions,
      hook: apiBrief.opening_hook,
      structure: (apiBrief.content_structure || []).map((item) => `${item.section || "小节"}：${item.content || ""}`)
    },
    visual: {
      style: (apiBrief.visual_plan?.design_notes || []).join("；"),
      cover: apiBrief.visual_plan?.cover_or_first_frame,
      shot_list: apiBrief.visual_plan?.shot_or_page_plan
    },
    publishing: {
      tags: apiBrief.tags_or_keywords,
      interaction_questions: [apiBrief.platform_adaptation?.interaction, apiBrief.call_to_action].filter(Boolean),
      posting_time: apiBrief.platform_adaptation?.posting,
      risks: apiBrief.risk_reminders,
      optimization: [
        apiBrief.platform_adaptation?.title,
        apiBrief.platform_adaptation?.structure,
        apiBrief.platform_adaptation?.visual
      ].filter(Boolean)
    },
    meta: {
      source: "ai-api",
      constraints: Array.isArray(apiBrief.constraints) ? apiBrief.constraints.join("；") : apiBrief.constraints
    }
  });
}

function normalizeBrief(brief) {
  const sourceBrief = brief.updated_brief || brief.brief || brief;

  if (sourceBrief.planning && !Array.isArray(sourceBrief.planning)) {
    return normalizeStructuredApiBrief(sourceBrief);
  }

  if (sourceBrief.content_structure || sourceBrief.visual_plan || sourceBrief.platform_adaptation) {
    return normalizeGeneratedBrief(sourceBrief);
  }

  const meta = brief.meta || {};
  return {
    one_liner: textOrFallback(brief.one_liner || brief.oneLiner, "先生成一份可执行内容 Brief。"),
    summary: brief.summary && typeof brief.summary === "object" ? brief.summary : {},
    planning: (Array.isArray(brief.planning) ? brief.planning : []).map((section, index) => normalizeSection(section, `内容策划 ${index + 1}`)),
    visual: (Array.isArray(brief.visual) ? brief.visual : []).map((section, index) => normalizeSection(section, `视觉与拍摄 ${index + 1}`)),
    publishing: (Array.isArray(brief.publishing || brief.publish) ? brief.publishing || brief.publish : []).map((section, index) => normalizeSection(section, `发布与优化 ${index + 1}`)),
    meta: {
      platform: textOrFallback(meta.platform, "小红书"),
      contentForm: textOrFallback(meta.contentForm || meta.content_form, "图文笔记"),
      audience: textOrFallback(meta.audience, "对主题感兴趣的用户"),
      goal: textOrFallback(meta.goal, "提升收藏和转发"),
      stylePreference: textOrFallback(meta.stylePreference || meta.style_preference, "清爽实用"),
      constraints: textOrFallback(meta.constraints, "避免夸张承诺，保持信息准确"),
      source: textOrFallback(meta.source, "local-rule")
    },
    selectedAngle: brief.selectedAngle || brief.selected_angle || null,
    angles: (Array.isArray(brief.angles) ? brief.angles : []).map(normalizeAngle)
  };
}

function updateOptionalFieldStates() {
  optionalFields.forEach((field) => {
    const group = field.closest(".field-group");
    if (group) {
      group.classList.toggle("is-empty-optional", !String(field.value || "").trim());
    }
  });
}

function collectBriefInput() {
  const formData = new FormData(form);
  return {
    topic: textOrFallback(formData.get("topic"), "一个还没命名的内容主题"),
    platform: textOrFallback(formData.get("platform"), "小红书"),
    contentForm: textOrFallback(formData.get("contentForm"), "图文笔记"),
    audience: textOrFallback(formData.get("audience"), "对主题感兴趣、正在寻找可靠判断依据的用户"),
    goal: textOrFallback(formData.get("goal"), "提升收藏和转发"),
    stylePreference: textOrFallback(formData.get("stylePreference"), "清爽实用"),
    constraints: textOrFallback(formData.get("constraints"), "避免夸张承诺，保持信息准确")
  };
}

function setSelectValue(select, value) {
  if (Array.from(select.options).some((option) => option.value === value)) {
    select.value = value;
  }
}

function fillWorkbench(seed) {
  form.elements.topic.value = seed.topic;
  setSelectValue(form.elements.platform, seed.platform);
  setSelectValue(form.elements.contentForm, seed.contentForm);
  form.elements.audience.value = seed.audience;
  setSelectValue(form.elements.goal, seed.goal);
  setSelectValue(form.elements.stylePreference, seed.stylePreference);
  form.elements.constraints.value = seed.constraints;
  variantRound = 0;
  updateOptionalFieldStates();
}

function scrollToWorkbench() {
  document.querySelector("#studio").scrollIntoView({ behavior: "smooth", block: "start" });
}

function triggerAutofillHint() {
  const emptyGroups = optionalFields
    .filter((field) => !String(field.value || "").trim())
    .map((field) => field.closest(".field-group"))
    .filter(Boolean);

  emptyGroups.forEach((group) => {
    group.classList.remove("is-autofill-hinting");
    void group.offsetWidth;
    group.classList.add("is-autofill-hinting");
  });
}

function getFieldLabel(fieldName) {
  const labels = {
    platform: "平台",
    contentForm: "内容形式",
    audience: "目标用户",
    goal: "内容目标",
    stylePreference: "风格偏好",
    constraints: "限制条件"
  };

  return labels[fieldName] || fieldName;
}

function createFlyingSticker(label, targetField, sourceElement = seedInput) {
  const sourceRect = sourceElement.getBoundingClientRect();
  const targetRect = targetField.getBoundingClientRect();
  const sticker = document.createElement("span");
  sticker.className = "flying-seed-sticker";
  sticker.textContent = label;
  sticker.style.setProperty("--from-x", `${sourceRect.left + sourceRect.width * 0.5}px`);
  sticker.style.setProperty("--from-y", `${sourceRect.top + sourceRect.height * 0.5}px`);
  sticker.style.setProperty("--to-x", `${targetRect.left + targetRect.width * 0.5}px`);
  sticker.style.setProperty("--to-y", `${targetRect.top + targetRect.height * 0.5}px`);
  document.body.append(sticker);
  sticker.addEventListener("animationend", () => sticker.remove(), { once: true });
}

function animateSeedIntoWorkbench(seed, sourceElement = seedInput) {
  Object.entries(seed).forEach(([fieldName, value], index) => {
    const field = form.elements[fieldName];
    if (!field || fieldName === "topic") {
      return;
    }

    window.setTimeout(() => {
      createFlyingSticker(`${getFieldLabel(fieldName)}：${value}`, field, sourceElement);
    }, index * 70);
  });
}

function buildSeedFromRawIdea(rawIdea) {
  const idea = textOrFallback(rawIdea, "一个还没命名的内容想法");
  const hasCoffee = /咖啡|门店|店/.test(idea);
  const hasVideo = /视频|拍|vlog|影像|摄影/.test(idea);
  const hasTravel = /旅行|城市|散步|路线|街区/.test(idea);
  const hasEmotion = /情绪|表达|压力|生活|日记/.test(idea);

  return {
    topic: idea,
    platform: hasVideo ? "抖音" : "小红书",
    contentForm: hasVideo ? "短视频" : "图文笔记",
    audience: hasCoffee
      ? "周末愿意到店体验、喜欢新鲜活动的附近用户"
      : hasTravel
        ? "喜欢低成本出门、愿意收藏路线和真实体验的人"
        : hasEmotion
          ? "正在寻找共鸣和轻量行动建议的读者"
          : "对这个主题有兴趣、需要清晰方向和可执行建议的用户",
    goal: hasCoffee ? "带动到店转化" : hasEmotion ? "引导评论互动" : "提升收藏和转发",
    stylePreference: hasEmotion || hasTravel ? "温柔故事感" : "清爽实用",
    constraints: "先做灵感种子，不生成完整 Brief；信息要具体；避免夸张承诺"
  };
}

function renderInspirationSeeds() {
  seedGrid.replaceChildren();
  inspirationSeeds.forEach((item, index) => {
    const card = document.createElement("button");
    card.className = "seed-card";
    card.type = "button";
    card.dataset.seedIndex = String(index);
    card.setAttribute("aria-label", `拿去细化：${item.title}`);

    const category = document.createElement("span");
    category.className = "seed-category";
    category.textContent = item.category;

    const title = document.createElement("h3");
    title.textContent = item.title;

    const idea = document.createElement("p");
    idea.textContent = item.idea;

    const meta = document.createElement("dl");
    meta.className = "seed-meta";
    [
      ["适合平台", item.platform],
      ["发展方向", item.direction]
    ].forEach(([label, value]) => {
      const term = document.createElement("dt");
      term.textContent = label;
      const description = document.createElement("dd");
      description.textContent = value;
      meta.append(term, description);
    });

    const action = document.createElement("span");
    action.className = "seed-card-action";
    action.innerHTML = '<span>拿去细化</span><svg aria-hidden="true"><use href="#icon-arrow"></use></svg>';

    card.append(category, title, idea, meta, action);
    seedGrid.append(card);
  });
}

function getPlatformStrategy(platform) {
  const strategies = {
    "小红书": {
      fit: "强调可收藏、可照做、真实体验，标题需要明确场景和收益。",
      hook: "先指出一个具体生活场景里的痛点，再给出可保存的解决路径。",
      structure: ["痛点场景", "关键判断", "步骤清单", "真实细节", "保存理由"],
      cover: "高对比大字标题 + 真实场景图 + 1 个手写标注，减少广告感。",
      tags: ["#小红书运营", "#内容选题", "#实用干货", "#真实体验"],
      publishTime: "工作日 20:30-22:30 或周末 10:00-12:00，优先测试收藏率。",
      metric: "重点观察收藏率、评论提问和私信咨询。"
    },
    "抖音": {
      fit: "强调前 3 秒冲突、人物动作和单点记忆，信息要短、强、可视化。",
      hook: "用反常识判断或结果对比开场，让用户立刻知道为什么要继续看。",
      structure: ["3 秒冲突", "动作演示", "核心观点", "结果对比", "评论引导"],
      cover: "保留人物或产品动作瞬间，标题控制在一眼能读完。",
      tags: ["#抖音短视频", "#爆款脚本", "#内容运营", "#拍摄灵感"],
      publishTime: "12:00-13:30 或 19:00-21:30，优先测试前 5 秒留存。",
      metric: "重点观察完播率、前 5 秒留存和评论关键词。"
    },
    "B站": {
      fit: "强调信息密度、逻辑推演和可信细节，适合做成有章节感的内容。",
      hook: "先给一个明确问题或结论，再说明这条内容会如何拆解。",
      structure: ["问题提出", "背景铺垫", "核心拆解", "案例验证", "结论与延伸"],
      cover: "清晰主标题 + 对比元素 + 可识别主体，避免信息过满。",
      tags: ["#B站内容", "#深度拆解", "#创作复盘", "#运营方法"],
      publishTime: "18:00-22:00 或周末下午，优先测试平均观看时长。",
      metric: "重点观察平均观看时长、弹幕反馈和收藏投币。"
    },
    "公众号": {
      fit: "强调观点完整、段落节奏和可转发价值，适合沉淀方法论。",
      hook: "用一个用户熟悉的问题开头，再承诺给出结构化答案。",
      structure: ["问题背景", "核心观点", "分点论证", "案例或清单", "行动建议"],
      cover: "标题清楚、配图克制，突出可信和可转发。",
      tags: ["内容策划", "品牌运营", "方法论", "创作 Brief"],
      publishTime: "工作日 8:00-9:30 或 20:00-22:00，优先测试读完率。",
      metric: "重点观察阅读完成率、在看、转发和留言质量。"
    },
    "视频号": {
      fit: "强调可信表达、社交转发和中等信息密度，适合观点型或服务型内容。",
      hook: "用一句贴近现实的判断切入，快速说明对谁有用。",
      structure: ["现实问题", "核心判断", "解决步骤", "案例补充", "转发理由"],
      cover: "清晰人物或场景 + 稳定标题，不做过度刺激。",
      tags: ["#视频号内容", "#内容策划", "#品牌增长", "#实用方法"],
      publishTime: "7:30-9:00 或 20:00-22:00，优先测试转发率。",
      metric: "重点观察转发率、点赞收藏和社群二次传播。"
    }
  };

  return strategies[platform] || strategies["小红书"];
}

function getStyleDirection(stylePreference) {
  const directions = {
    "清爽实用": "语言直接，少形容词，多清单和判断标准。",
    "松弛生活感": "语气自然，保留日常细节，让内容像一次可信分享。",
    "专业测评感": "增加对比、指标和判断依据，减少情绪化表达。",
    "强钩子爆款感": "强化冲突、反差和结果，但不使用无法兑现的承诺。",
    "温柔故事感": "用人物、场景和变化承接信息，让行动建议不生硬。"
  };

  return directions[stylePreference] || directions["清爽实用"];
}

function buildTitleOptions(input, strategy, round) {
  const banks = [
    [
      `我把「${input.topic}」拆成了一份可执行 Brief`,
      `${input.audience}最该先看的${input.contentForm}思路`,
      `别急着发布，先用这份 Brief 校准「${input.topic}」`
    ],
    [
      `${input.platform}内容别只写灵感，先写清楚这 5 件事`,
      `围绕「${input.topic}」，我会这样做标题和结构`,
      `一条能被收藏的${input.contentForm}，从 Brief 开始`
    ],
    [
      `如果要做「${input.topic}」，我会避开这几个坑`,
      `给${input.audience}看的内容，重点不是热闹`,
      `${input.platform}版「${input.topic}」：标题、封面、结构一次配齐`
    ]
  ];

  return banks[round % banks.length].map((title, index) => {
    if (index === 0) {
      return title;
    }
    return `${title}｜${strategy.metric.split("、")[0]}`;
  });
}

function buildAngles(input, round) {
  const angleBanks = [
    [
      {
        label: "实用角度",
        title: "把用户最卡的一步讲透",
        body: `围绕「${input.topic}」只解决一个真实问题，降低信息密度，强化收藏价值。`
      },
      {
        label: "故事角度",
        title: "从一个具体人物或场景进入",
        body: `用${input.audience}熟悉的日常场景开场，再把方案自然带出来。`
      },
      {
        label: "对比角度",
        title: "做前后变化或误区对照",
        body: "用“常见做法 vs 更好做法”制造阅读动力，适合标题和封面。"
      },
      {
        label: "清单角度",
        title: "压缩成可执行检查表",
        body: `把限制条件「${input.constraints}」转成发布前检查项。`
      }
    ],
    [
      {
        label: "反常识角度",
        title: "先推翻一个常见判断",
        body: "用一个不夸张但有反差的观点开场，提升继续阅读的理由。"
      },
      {
        label: "过程角度",
        title: "展示从草稿到成稿",
        body: "让用户看到判断过程，适合建立专业感和可信度。"
      },
      {
        label: "避坑角度",
        title: "把风险提前讲清楚",
        body: `结合「${input.constraints}」做成风险清单，减少内容翻车概率。`
      },
      {
        label: "复盘角度",
        title: "把发布结果变成下一条内容",
        body: "把评论问题、收藏点和流失点整理成第二版选题。"
      }
    ]
  ];

  return angleBanks[round % angleBanks.length];
}

function createAngleKey(angle) {
  return angle ? `${angle.label}::${angle.title}` : "";
}

function createBrief(input, options = {}) {
  const platform = options.platform || input.platform;
  const stylePreference = options.stylePreference || input.stylePreference;
  const contentForm = options.contentForm || input.contentForm;
  const audience = options.audience || input.audience;
  const goal = options.goal || input.goal;
  const constraints = options.constraints || input.constraints;
  const round = options.variantRound ?? variantRound;
  const selectedAngle = options.selectedAngle || null;
  const strategy = getPlatformStrategy(platform);
  const styleDirection = getStyleDirection(stylePreference);
  const titles = buildTitleOptions({ ...input, platform, stylePreference, contentForm, audience }, strategy, round);
  const focusedTitles = selectedAngle
    ? [
      `围绕「${selectedAngle.title}」生成一版「${input.topic}」Brief`,
      `${selectedAngle.label}优先：给${audience}看的${platform}${contentForm}`,
      `${input.topic}｜从「${selectedAngle.title}」切入更容易打动用户`
    ]
    : titles;
  const oneLiner = selectedAngle
    ? `为「${input.topic}」制作一条面向「${audience}」的${platform}${contentForm}，主打「${selectedAngle.title}」这个${selectedAngle.label}，用${stylePreference}表达完成「${goal}」。`
    : `为「${input.topic}」制作一条面向「${audience}」的${platform}${contentForm}，用${stylePreference}表达完成「${goal}」。`;
  const summary = {
    platform,
    contentForm,
    audience,
    goal,
    stylePreference,
    constraints
  };

  return normalizeBrief({
    one_liner: oneLiner,
    summary,
    meta: {
      ...summary,
      source: "local-rule"
    },
    selectedAngle,
    planning: [
      {
        title: "内容定位",
        items: [
          `围绕「${input.topic}」建立一个可执行内容方案，不做泛泛介绍。`,
          `核心任务是${goal}，让用户在 10 秒内理解“这和我有关”。`,
          `平台适配：${strategy.fit}`
        ]
      },
      {
        title: "选题角度",
        items: selectedAngle
          ? [
            `这一版 Brief 以「${selectedAngle.title}」作为主切口。`,
            selectedAngle.body,
            `所有标题、开头和结构都优先服务于${selectedAngle.label}，不要同时摊开太多方向。`
          ]
          : [
            `从“为什么现在要做「${input.topic}」”切入。`,
            "把用户已有困惑拆成 3 个判断问题，再给出明确答案。",
            "保留一个反差点：用户以为重要的事，可能不是转化关键。"
          ]
      },
      {
        title: "标题备选",
        items: focusedTitles
      },
      {
        title: "开头钩子",
        items: selectedAngle
          ? [
            strategy.hook,
            `第一屏先落在「${selectedAngle.title}」，让用户立刻知道这条内容会从哪个角度讲。`,
            "紧接着给出结果预告：这条内容会帮你定清楚定位、标题和发布动作。"
          ]
          : [
            strategy.hook,
            `第一句话点名人群：“如果你正在为${input.topic}做内容，先别急着发布。”`,
            "紧接着给出结果预告：这条内容会帮你定清楚定位、标题和发布动作。"
          ]
      },
      {
        title: "内容结构",
        items: strategy.structure.map((step, index) => `${index + 1}. ${step}`)
      }
    ],
    visual: [
      {
        title: "视觉风格",
        items: [
          `整体保持${stylePreference}：${styleDirection}`,
          "继续使用绿色、黄色、黑色粗线框作为识别元素。",
          "贴纸和拼贴元素只做辅助标注，不作为主体信息承载。"
        ]
      },
      {
        title: "封面建议",
        items: selectedAngle
          ? [
            strategy.cover,
            `封面主文案直接突出「${selectedAngle.title}」，不要再并列第二个大主题。`,
            `优先测试标题：“${focusedTitles[0]}”。`
          ]
          : [
            strategy.cover,
            "封面文案控制在 8-14 个字，保留一个具体名词或结果词。",
            `优先测试标题：“${focusedTitles[0]}”。`
          ]
      },
      {
        title: "拍摄清单",
        items: [
          "1 个主场景：能直接看出主题或使用情境。",
          "3 个细节镜头：人物动作、关键物件、结果对比。",
          "1 张封面备选：大字标题区域留白，主体不被遮挡。"
        ]
      }
    ],
    publishing: [
      {
        title: "标签",
        items: strategy.tags
      },
      {
        title: "发布时间建议",
        items: [strategy.publishTime]
      },
      {
        title: "互动问题",
        items: [
          `“你现在做「${input.topic}」最卡的是标题、结构还是封面？”`,
          "“要不要我把这个 Brief 拆成拍摄清单？”",
          `“如果换成你的行业，${constraints}里哪条最难做到？”`
        ]
      },
      {
        title: "风险提醒",
        items: [
          `限制条件：${constraints}。`,
          "避免绝对化承诺、虚构数据、过度制造焦虑。",
          "涉及效果、价格、健康或专业判断时，需要保留来源或经验边界。"
        ]
      },
      {
        title: "优化建议",
        items: selectedAngle
          ? [
            "发布前检查：标题是否具体、开头是否有冲突、封面是否一眼可读。",
            `检查整条内容有没有始终围绕「${selectedAngle.title}」，避免中途跑去讲别的卖点。`,
            `如果表现一般，下一版先调整${platform}钩子，再调整视觉包装。`
          ]
          : [
            "发布前检查：标题是否具体、开头是否有冲突、封面是否一眼可读。",
            "发布后优先根据收藏率和评论问题改第二版，而不是只看点赞。",
            `如果表现一般，下一版先调整${platform}钩子，再调整视觉包装。`
          ]
      }
    ],
    angles: buildAngles({ ...input, platform, contentForm, audience, goal, stylePreference, constraints }, round)
  });
}

function renderSummary(brief) {
  const meta = brief.meta;
  briefSummary.replaceChildren();
  [
    ["平台", meta.platform],
    ["内容形式", meta.contentForm],
    ["目标用户", meta.audience],
    ["内容目标", meta.goal]
  ].forEach(([label, value]) => {
    const row = document.createElement("div");
    row.className = "brief-summary-row";

    const term = document.createElement("dt");
    term.textContent = label;

    const description = document.createElement("dd");
    description.textContent = value;

    row.append(term, description);
    briefSummary.append(row);
  });
}

function createTuneButton(sectionType, sectionIndex, sectionTitle) {
  const button = document.createElement("button");
  button.className = "micro-tune-button";
  button.type = "button";
  button.dataset.sectionType = sectionType;
  button.dataset.sectionIndex = String(sectionIndex);
  button.setAttribute("aria-label", `再试一次：${sectionTitle}`);
  button.innerHTML = '<span aria-hidden="true">↻</span><span>再试一次</span>';
  return button;
}

function createCopySubsectionButton(sectionType, sectionIndex, sectionTitle) {
  const button = document.createElement("button");
  button.className = "micro-copy-button";
  button.type = "button";
  button.dataset.sectionType = sectionType;
  button.dataset.sectionIndex = String(sectionIndex);
  button.setAttribute("aria-label", `复制：${sectionTitle}`);
  button.innerHTML = '<svg aria-hidden="true"><use href="#icon-copy"></use></svg><span>复制</span>';
  return button;
}

function createSubsectionActions(sectionType, sectionIndex, sectionTitle) {
  const actions = document.createElement("div");
  actions.className = "brief-subsection-actions";
  actions.append(
    createTuneButton(sectionType, sectionIndex, sectionTitle),
    createCopySubsectionButton(sectionType, sectionIndex, sectionTitle)
  );
  return actions;
}

function renderSubsections(container, sections, sectionType) {
  container.replaceChildren();
  sections.forEach((section, index) => {
    const article = document.createElement("article");
    article.className = "brief-subsection";

    const head = document.createElement("div");
    head.className = "brief-subsection-head";

    const title = document.createElement("h4");
    title.textContent = section.title;
    head.append(title, createSubsectionActions(sectionType, index, section.title));

    const list = document.createElement("ul");
    section.items.forEach((itemText) => {
      const item = document.createElement("li");
      item.textContent = itemText;
      list.append(item);
    });

    article.append(head, list);
    container.append(article);
  });
}

function renderAngles(angles, selectedAngle = null) {
  angleOptions.replaceChildren();
  angles.forEach((angle) => {
    const article = document.createElement("button");
    article.className = "angle-card";
    article.type = "button";
    article.dataset.angleKey = createAngleKey(angle);
    article.setAttribute("aria-label", `生成 Brief：${angle.title}`);
    if (createAngleKey(selectedAngle) === createAngleKey(angle)) {
      article.classList.add("is-active");
    }

    const label = document.createElement("span");
    label.textContent = angle.label;

    const title = document.createElement("h4");
    title.textContent = angle.title;

    const body = document.createElement("p");
    body.textContent = angle.body;

    const action = document.createElement("span");
    action.className = "angle-card-action";
    action.innerHTML = '<span>生成 Brief</span><svg aria-hidden="true"><use href="#icon-arrow"></use></svg>';

    article.append(label, title, body, action);
    angleOptions.append(article);
  });
}

function setBriefCollapsed(collapsed) {
  briefCollapsed = collapsed;
  briefDocument.hidden = collapsed;
  briefCollapseButton.setAttribute("aria-expanded", String(!collapsed));
  briefCollapseButton.classList.toggle("is-collapsed", collapsed);
  briefCollapseButton.querySelector("span").textContent = collapsed ? "展开 Brief" : "折叠 Brief";
}

function setSampleCollapsed(collapsed) {
  sampleCollapsed = collapsed;
  if (samplePreview) {
    samplePreview.hidden = !collapsed;
  }
  sampleExpanded.hidden = collapsed;
  sampleBrief.classList.toggle("is-collapsed", collapsed);
  sampleCollapseButton.setAttribute("aria-expanded", String(!collapsed));
  sampleCollapseButton.classList.toggle("is-collapsed", collapsed);
  sampleCollapseButton.querySelector("span").textContent = collapsed ? "展开样例" : "折叠样例";
}

function hideApiError() {
  apiErrorPanel.hidden = true;
  apiErrorText.textContent = "";
  pendingFallback = null;
}

function showApiError(message, fallback) {
  pendingFallback = fallback;
  apiErrorText.textContent = message;
  apiErrorPanel.hidden = false;
}

function stopBriefLoadingMessages() {
  if (briefLoadingMessageTimer) {
    window.clearInterval(briefLoadingMessageTimer);
    briefLoadingMessageTimer = null;
  }
}

function startBriefLoadingMessages() {
  stopBriefLoadingMessages();
  briefLoadingMessageIndex = 0;
  briefLoadingText.textContent = briefLoadingMessages[briefLoadingMessageIndex];
  briefLoadingMessageTimer = window.setInterval(() => {
    briefLoadingMessageIndex = (briefLoadingMessageIndex + 1) % briefLoadingMessages.length;
    briefLoadingText.textContent = briefLoadingMessages[briefLoadingMessageIndex];
  }, 1800);
}

function setBriefOutputState(state) {
  const isReady = state === "ready";
  if (state !== "loading") {
    stopBriefLoadingMessages();
  }

  sparkOutput.dataset.briefState = state;
  sparkOutput.setAttribute("aria-busy", String(state === "loading"));
  briefLoading.hidden = isReady;
  briefOneLinerPanel.hidden = !isReady;
  angleBank.hidden = !isReady;

  if (isReady) {
    briefDocument.hidden = briefCollapsed;
    return;
  }

  briefDocument.hidden = true;
  if (state === "loading") {
    briefLoadingKicker.textContent = "brief loading";
    briefLoadingTitle.textContent = "正在整理 Brief";
    startBriefLoadingMessages();
  } else {
    briefLoadingKicker.textContent = "ready desk";
    briefLoadingTitle.textContent = "等待生成 Brief";
    briefLoadingText.textContent = "填好主题后点击“生成完整 Brief”，这里会先拆解方向，再拼成一份主 Brief 文档。";
  }
}

function renderBrief(brief) {
  currentBrief = normalizeBrief(brief);
  briefOneLiner.textContent = currentBrief.one_liner;
  renderSummary(currentBrief);
  renderSubsections(planningSection, currentBrief.planning, "planning");
  renderSubsections(visualSection, currentBrief.visual, "visual");
  renderSubsections(publishSection, currentBrief.publishing, "publishing");
  renderAngles(currentBrief.angles, currentBrief.selectedAngle);
  hideApiError();
  setBriefCollapsed(true);
  setBriefOutputState("ready");
}

function renderSingleSubsection(container, sectionType, sectionIndex, section) {
  const target = container.children[sectionIndex];
  if (!target) {
    renderSubsections(container, currentBrief[sectionType], sectionType);
    return;
  }

  const next = document.createElement("article");
  next.className = "brief-subsection is-local-loading";
  const head = document.createElement("div");
  head.className = "brief-subsection-head";
  const title = document.createElement("h4");
  title.textContent = section.title;
  head.append(title, createSubsectionActions(sectionType, sectionIndex, section.title));
  const list = document.createElement("ul");
  section.items.forEach((itemText) => {
    const item = document.createElement("li");
    item.textContent = itemText;
    list.append(item);
  });
  next.append(head, list);
  target.replaceWith(next);
  window.setTimeout(() => next.classList.remove("is-local-loading"), 520);
}

async function tuneSubsection(button) {
  if (!currentBrief) {
    return;
  }

  const sectionType = button.dataset.sectionType;
  const sectionIndex = Number(button.dataset.sectionIndex);
  const container = document.querySelector(`#${button.closest(".brief-subsections").id}`);
  const source = currentBrief[sectionType]?.[sectionIndex];
  if (!container || !source) {
    return;
  }

  const targetCard = button.closest(".brief-subsection");
  targetCard.classList.add("is-local-loading");
  button.disabled = true;

  try {
    const nextBrief = await briefApi.refineBrief("refine-section", {
      input: collectBriefInput(),
      brief: currentBrief,
      sectionType,
      sectionIndex
    });
    currentBrief = nextBrief;
    renderSingleSubsection(container, sectionType, sectionIndex, currentBrief[sectionType][sectionIndex]);
    hideApiError();
  } catch (error) {
    const localBrief = createBrief(collectBriefInput(), {
      platform: currentBrief.meta.platform,
      stylePreference: currentBrief.meta.stylePreference,
      selectedAngle: currentBrief.selectedAngle,
      variantRound: variantRound + sectionIndex + 1
    });
    currentBrief[sectionType][sectionIndex] = localBrief[sectionType][sectionIndex];
    currentBrief.meta.source = "local-rule";
    renderSingleSubsection(container, sectionType, sectionIndex, currentBrief[sectionType][sectionIndex]);
    showApiError(`API 调用失败：${error.message}`, () => renderBrief(localBrief));
  } finally {
    button.disabled = false;
    targetCard.classList.remove("is-local-loading");
  }
}

function formatSections(title, sections) {
  return [
    `## ${title}`,
    ...sections.map((section) => {
      const items = section.items.map((item) => `- ${item}`).join("\n");
      return `### ${section.title}\n${items}`;
    })
  ].join("\n\n");
}

function briefToText(brief) {
  const summaryText = [
    `- 平台：${brief.meta.platform}`,
    `- 内容形式：${brief.meta.contentForm}`,
    `- 目标用户：${brief.meta.audience}`,
    `- 内容目标：${brief.meta.goal}`,
    `- 风格偏好：${brief.meta.stylePreference}`,
    `- 限制条件：${brief.meta.constraints}`
  ].join("\n");

  const angleText = brief.angles
    .map((angle) => `- ${angle.label}：${angle.title}。${angle.body}`)
    .join("\n");

  return [
    `# ${textOrFallback(form.elements.topic.value, "AI 内容创作 Brief")}`,
    "",
    "## 一句话方案",
    brief.one_liner,
    "",
    "## 执行摘要",
    summaryText,
    "",
    formatSections("内容策划", brief.planning),
    "",
    formatSections("视觉与拍摄", brief.visual),
    "",
    formatSections("发布与优化", brief.publishing),
    "",
    "## 备选角度",
    angleText
  ].join("\n");
}

function sanitizeFileName(value) {
  const safeName = textOrFallback(value, "未命名项目").replace(/[\\/:*?"<>|]/g, "").trim();
  return safeName || "未命名项目";
}

function exportCurrentBriefMarkdown() {
  if (!currentBrief) {
    return;
  }

  const blob = new Blob([briefToText(currentBrief)], { type: "text/markdown;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${sanitizeFileName(form.elements.topic.value)}_内容Brief.md`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);

  exportBriefButton.querySelector("span").textContent = "已导出 Markdown";
  window.setTimeout(() => {
    exportBriefButton.querySelector("span").textContent = "导出为 Markdown";
  }, 1600);
}

function copyTextWithFallback(text) {
  const copyArea = document.createElement("textarea");
  copyArea.value = text;
  copyArea.setAttribute("readonly", "");
  copyArea.className = "clipboard-fallback";
  document.body.append(copyArea);
  copyArea.select();
  const copied = document.execCommand("copy");
  copyArea.remove();

  if (!copied) {
    throw new Error("Copy command was not accepted.");
  }
}

async function runGenerateBrief(overrides = {}) {
  const input = collectBriefInput();
  const requestInput = { ...input, ...overrides };
  hideApiError();
  setBriefOutputState("loading");

  try {
    renderBrief(await briefApi.generateBrief(requestInput));
  } catch (error) {
    setBriefOutputState(currentBrief ? "ready" : "idle");
    showApiError(`API 调用失败：${error.message}`, () => {
      renderBrief(createBrief(input, overrides));
    });
  }
}

async function runRefineBrief(action, overrides = {}) {
  const input = collectBriefInput();
  hideApiError();
  setBriefOutputState("loading");

  try {
    renderBrief(await briefApi.refineBrief(action, {
      input,
      brief: currentBrief,
      options: overrides
    }));
  } catch (error) {
    setBriefOutputState(currentBrief ? "ready" : "idle");
    showApiError(`API 调用失败：${error.message}`, () => {
      renderBrief(createBrief(input, overrides));
    });
  }
}

async function copySubsection(button) {
  if (!currentBrief) {
    return;
  }

  const sectionType = button.dataset.sectionType;
  const sectionIndex = Number(button.dataset.sectionIndex);
  const section = currentBrief[sectionType]?.[sectionIndex];
  if (!section) {
    return;
  }

  const text = [`## ${section.title}`, ...section.items.map((item) => `- ${item}`)].join("\n");

  try {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        copyTextWithFallback(text);
      }
    } else {
      copyTextWithFallback(text);
    }

    button.querySelector("span").textContent = "已复制";
    window.setTimeout(() => {
      button.querySelector("span").textContent = "复制";
    }, 1200);
  } catch {
    button.querySelector("span").textContent = "失败";
  }
}

async function copyCurrentBrief() {
  if (!currentBrief) {
    return;
  }

  const text = briefToText(currentBrief);

  try {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        copyTextWithFallback(text);
      }
    } else {
      copyTextWithFallback(text);
    }

    copyBriefButton.querySelector("span").textContent = "已复制完整 Brief";
    window.setTimeout(() => {
      copyBriefButton.querySelector("span").textContent = "复制完整 Brief";
    }, 1600);
  } catch {
    copyBriefButton.querySelector("span").textContent = "复制失败";
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  variantRound = 0;
  triggerAutofillHint();
  runGenerateBrief();
});

seedMaker.addEventListener("submit", async (event) => {
  event.preventDefault();
  const rawIdea = seedInput.value;
  seedStatus.textContent = "正在整理灵感种子。";

  try {
    const seed = await briefApi.generateSeed(rawIdea);
    animateSeedIntoWorkbench(seed, seedInput);
    window.setTimeout(() => {
      fillWorkbench(seed);
      seedStatus.textContent = "已通过 API 整理成灵感种子，工作台已预填。";
    }, 360);
    hideApiError();
  } catch (error) {
    const seed = buildSeedFromRawIdea(rawIdea);
    seedStatus.textContent = "API 暂不可用，可以使用本地 mock 生成。";
    showApiError(`API 调用失败：${error.message}`, () => {
      animateSeedIntoWorkbench(seed, seedInput);
      window.setTimeout(() => {
        fillWorkbench(seed);
        seedStatus.textContent = "已使用本地 mock 整理成灵感种子，工作台已预填。";
      }, 360);
    });
  }
});

localFallbackButton.addEventListener("click", () => {
  if (pendingFallback) {
    const fallback = pendingFallback;
    pendingFallback = null;
    fallback();
  }
});

seedGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-seed-index]");
  if (!button) {
    return;
  }

  const item = inspirationSeeds[Number(button.dataset.seedIndex)];
  scrollToWorkbench();
  window.setTimeout(() => {
    animateSeedIntoWorkbench(item.seed, seedInput);
    window.setTimeout(() => {
      fillWorkbench(item.seed);
      seedStatus.textContent = `已选择「${item.title}」，工作台已预填。`;
    }, 360);
  }, 320);
});

angleOptions.addEventListener("click", (event) => {
  const card = event.target.closest("[data-angle-key]");
  if (!card || !currentBrief) {
    return;
  }

  const selectedAngle = currentBrief.angles.find((angle) => createAngleKey(angle) === card.dataset.angleKey);
  if (!selectedAngle) {
    return;
  }

  runRefineBrief("selected-angle", {
    platform: currentBrief.meta.platform,
    stylePreference: currentBrief.meta.stylePreference,
    selectedAngle
  });
});

copyBriefButton.addEventListener("click", copyCurrentBrief);
exportBriefButton.addEventListener("click", exportCurrentBriefMarkdown);

document.addEventListener("click", (event) => {
  const tuneButton = event.target.closest(".micro-tune-button");
  if (tuneButton) {
    tuneSubsection(tuneButton);
    return;
  }

  const copyButton = event.target.closest(".micro-copy-button");
  if (copyButton) {
    copySubsection(copyButton);
  }
});

optionalFields.forEach((field) => {
  field.addEventListener("input", updateOptionalFieldStates);
  field.addEventListener("change", updateOptionalFieldStates);
});

briefCollapseButton.addEventListener("click", () => {
  setBriefCollapsed(!briefCollapsed);
});

sampleCollapseButton.addEventListener("click", () => {
  setSampleCollapsed(!sampleCollapsed);
});

regenerateBriefButton.addEventListener("click", () => {
  variantRound += 1;
  runRefineBrief("regenerate-brief", {
    platform: currentBrief?.meta.platform,
    stylePreference: currentBrief?.meta.stylePreference,
    selectedAngle: currentBrief?.selectedAngle,
    variantRound
  });
});

regenerateTitleButton.addEventListener("click", () => {
  variantRound += 1;
  runRefineBrief("regenerate-title", {
    platform: currentBrief?.meta.platform,
    stylePreference: currentBrief?.meta.stylePreference,
    selectedAngle: currentBrief?.selectedAngle,
    variantRound
  });
});

changeStyleButton.addEventListener("click", () => {
  const currentIndex = styleOptions.indexOf(styleSelect.value);
  const nextStyle = styleOptions[(currentIndex + 1) % styleOptions.length] || "清爽实用";
  styleSelect.value = nextStyle;
  variantRound += 1;
  runRefineBrief("change-style", {
    stylePreference: nextStyle,
    selectedAngle: currentBrief?.selectedAngle,
    variantRound
  });
});

function optimizeForPlatform(platform) {
  platformSelect.value = platform;
  variantRound += 1;
  runRefineBrief(`optimize-${platform}`, {
    platform,
    selectedAngle: currentBrief?.selectedAngle,
    variantRound
  });
}

optimizeXhsButton.addEventListener("click", () => optimizeForPlatform("小红书"));
optimizeDouyinButton.addEventListener("click", () => optimizeForPlatform("抖音"));
optimizeBilibiliButton.addEventListener("click", () => optimizeForPlatform("B站"));

themeToggle.addEventListener("click", () => {
  const current = document.documentElement.dataset.theme;
  const next = current === "dark" ? "" : "dark";

  if (next) {
    document.documentElement.dataset.theme = next;
    writeStoredTheme(next);
  } else {
    delete document.documentElement.dataset.theme;
    writeStoredTheme("");
  }
});

setBriefOutputState("idle");
renderInspirationSeeds();
setSampleCollapsed(true);
updateOptionalFieldStates();
