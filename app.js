/* PestiTox Atlas · 精细科研编辑风全站交互引擎（支持双语持久化、国家/地区档案、动态地图与异常兜底） */

const Client = window.AtlasDataClient;

const STATE = {
  page: "home",
  lang: (() => {
    try { return localStorage.getItem("pestitox_lang") === "en" ? "en" : "zh"; } catch { return "zh"; }
  })(),
  mapScales: { hero: 1, atlas: 1 },
  mapPan: { hero: { x: 0, y: 0 }, atlas: { x: 0, y: 0 } },
  justDragged: false,
  heroLayer: "usage",
  atlasLayer: "reg",
  atlasUsageCountry: "GLOBAL",
  atlasSelectedRegion: null,
  selectedRegionId: "US",
  regionActiveAi: null,
  regionCompareAis: new Set(),
  regionFilterClass: "",
  regionFilterFamily: "",
  regionFilterSearch: "",
  profileAi: "AI_CHLORPYRIFOS",
  profileTab: "family",
  compareTab: "cross",
  compareCrossMode: "pesticides", // pesticides | one_to_species | species_to_pesticides | countries
  compareSelectedAis: new Set(["AI_CHLORPYRIFOS", "AI_GLYPHOSATE"]),
  compareSingleAi: "AI_CHLORPYRIFOS",
  compareSingleSpecies: "Caenorhabditis elegans",
  compareCountryAi: "AI_CHLORPYRIFOS",
  compareLongAi: "AI_GLYPHOSATE",
  usageScale: "linear",
  selectedBenchmarkByKey: {},
  compareIds: new Set(),
  reviewOverrides: {},
  activeDrawerExtractId: null,
};

/* ==================== 双语词典与枚举映射 ==================== */
const T = (zh, en) => (STATE.lang === "en" ? en : zh);

const I18N = {
  zh: {
    brand_tag: "A Global Atlas of Pesticide Use & Ecotoxicity",
    nav_home: "首页",
    nav_atlas: "全球图谱",
    nav_regions: "国家档案",
    nav_profile: "农药档案",
    nav_db: "数据中心",
    nav_compare: "对比分析",
    nav_more: "更多",
    nav_methods: "方法与规范",
    nav_resources: "文献与资源",
    search_short: "检索农药、国家、CAS 或物种...",
    hero_title: "Pesticides across<br><em>a changing world.</em>",
    hero_desc: "探索全球农药施用格局、环境水体赋存、监管历史演变与生态毒理效应，支持从农药或国家/地区双向溯源科学证据。",
    hero_search_ph: "检索毒死蜱、草甘膦、美国、欧盟、中国、AMPA...",
    map_layers: "图层切换",
    layer_use: "农药施用量",
    layer_occ: "环境水体赋存",
    layer_reg: "全球监管状态",
    layer_tox: "生态毒理效应",
    browse_regions: "国家/地区档案 →",
    three_dim_title: "Three dimensions<br><em style=\"font-weight:400; color:#2D4F3F;\">of pesticide intelligence.</em>",
    dim_desc: "从全球施用格局到环境赋存与生态毒理效应，多维度呈现严谨可溯源的科学数据。",
    start_exp: "开始探索",
    card_use_desc: "区域与县级长期施用强度及 2015 口径断层追踪。",
    card_use_cta: "探索施用量 →",
    card_occ_desc: "水体单点实测、母体与代谢物共现及双轨 RQ 评估。",
    card_occ_cta: "探索环境赋存 →",
    card_tox_desc: "原药与制剂毒性隔离、文献数据提取与 AOP 机制。",
    card_tox_cta: "探索生态毒理 →",
    tl_desc: "全球监管演变关键里程碑，严格区分公布日与生效日。",
    feat_desc: "深入查看代表性农药的完整科学档案。",
    view_all: "查看全部 →",
    view_profile: "查看档案 →",
    adv_desc: "面向科研的深度对比与数据溯源工具",
    atlas_rule: "监管状态、施用量与环境监测浓度严格分图层显示",
    atlas_l_reg: "全球监管状态",
    atlas_l_use: "施用量分布（美国县级序列）",
    atlas_l_mon: "环境实测与区域快照",
    key_year_legend: "关键事件/数据节点",
    region_bidirectional: "支持“从国家/地区出发 → 追踪国内各农药监管、用量、监测与文献”双向检索",
    region_search_ph: "检索国家或地区（如 美国、欧盟、中国、US、EU）...",
    go_compare: "进入对比分析",
    go_atlas: "查看空间图谱",
    ptab_family: "01 概览与实体家族",
    ptab_physico: "02 理化与环境归趋",
    ptab_reg: "03 全球监管时间线",
    ptab_mon: "04 用量、监测与多标准 RQ",
    ptab_tox: "05 毒理、AOP 与专题文献",
    dc_search_ph: "检索农药名称、CAS、物种拉丁名、指标、DOI 或原文摘录...",
    dc_firewall_lbl: "包含未审核文献数据（默认防火墙隔离）",
    btn_reset: "重置筛选",
    dc_filter_title: "多维科研筛选",
    fl_ai: "农药有效成分",
    fl_mat: "受试物类型（R1/R2 隔离）",
    fl_pat: "记录模式",
    fl_conc: "浓度核验口径",
    fl_status: "审核状态",
    dc_tip: "点击任意数据行展开右侧原文证据抽屉；勾选复选框可加入底部比较篮自动检测口径冲突。",
    th_cmp: "比对",
    th_pest: "农药与受试物",
    th_spec: "物种 / 世代",
    th_metric: "终点与指标",
    th_raw: "原始报告值",
    th_std: "标准化值与口径",
    th_cond: "暴露条件摘要",
    th_src: "来源与定位",
    th_stat: "审核状态",
    th_origin: "来源渠道",
    th_dur: "暴露时长",
    th_ref: "文献 / 来源引用",
    uni_title: "统一生态毒理视图（v_ecotox_unified）",
    uni_sub: "合并权威数据库与文献提取池，自动执行审核防火墙过滤与同源 DOI 去重折叠",
    bm_title: "多体系风险基准表（fact_risk_benchmarks · 16 条）",
    bm_sub: "强制锁定保护目标（饮用水源 vs 纯生态）与时间尺度（慢性 AA vs 急性 MAC）",
    mon_title: "WQP 地表水真阳性实测明细（322 条，已隔离 23 条伪 0 值）",
    mon_sub: "统一换算至 µg/L，同时保留原始报告值与单位便于溯源复核",
    ctab_cross: "01 横向对比",
    ctab_long: "02 纵向分析",
    ctab_models: "03 文献比较篮与统计方法",
    res_lit: "前沿文献目录 (85)",
    res_src: "全球数据源地图 (22)",
    res_search_ph: "检索文献标题、作者、期刊、PMID 或 DOI...",
    ft_sources: "全球数据源",
    ft_methods: "方法与质控",
    ft_db: "数据中心",
    ft_lit: "前沿文献",
    btn_close: "关闭",
    btn_clear: "清空",
    cmp_bar_lbl: "已加入比较篮：",
    cmp_bar_open: "打开口径核查与对比",
    cmp_modal_title: "Compare & Analyze · 文献提取记录口径核查与对比",
    th_chem: "化学实体",
    th_auth: "监管机构",
    th_bm_name: "基准名称",
    th_target: "保护目标",
    th_scale: "时间尺度",
    th_limit: "限值 (µg/L)",
    th_eff_date: "生效日期",
    th_citation: "法规文号",
    th_state: "州",
    th_sample_date: "采样日期",
    th_site: "监测站点",
    th_std_conc: "标准化浓度 (µg/L)",
    th_qc: "质控标识",
    methods_qa_badge: "20 / 20 自动化 QA 校验通过 · 0 外键冲突",
    methods_rq_title: "风险商（RQ）计算与保护目标锁定",
    methods_rq_desc: "风险商定义为环境实测标准化浓度与对应环境质量基准之比：<span class=\"mono\">RQ = MEC (µg/L) / Benchmark (µg/L)</span>。任何跨农药或跨区域 RQ 排序前，必须同时锁定<strong>保护目标（饮用水源 vs 淡水生态）</strong>与<strong>时间尺度（慢性年均 AA vs 急性峰值 MAC）</strong>。",
    methods_ae_note: "<strong>酸当量折算公式（R1）：</strong>多盐形态农药统一按分子量比值 <span class=\"mono\">a.e. = MW(parent acid) / MW(salt)</span> 折算，如草甘膦异丙胺盐（0.7409）、钾盐（0.8161）、铵盐（0.9085）。",
    methods_lit_title: "文献提取四层模型与审核防火墙",
    methods_lit_desc: "采用 <span class=\"mono\">Publication → Experiment → Observation → Evidence</span> 四层关联结构。默认分析视图仅纳入权威库与 <strong>Verified / Revised</strong> 记录，并按 <span class=\"mono\">DOI + chem_id + 物种 + 指标 + 时长</span> 自动折叠同源重复项。",
    methods_client_note: "<strong>数据读取层解耦架构：</strong>所有页面均经由独立 <span class=\"mono\">AtlasDataClient</span> 接口读取数据并配置异常兜底，后续按模块拆分异步加载或接入动态服务时无需重构页面。",
    methods_rules_title: "七项数据库级清洗铁律（R1–R7）",
    th_src_id: "编号",
    th_src_name: "数据源名称与机构",
    th_src_themes: "覆盖主题",
    th_src_geo: "地理范围",
    th_src_api: "批量下载 / API",
    th_src_ver: "本地实测状态",
    th_src_lim: "主要局限与避坑说明",
  },
  en: {
    brand_tag: "A Global Atlas of Pesticide Use & Ecotoxicity",
    nav_home: "Home",
    nav_atlas: "Global Atlas",
    nav_regions: "Regions",
    nav_profile: "Pesticides",
    nav_db: "Data Center",
    nav_compare: "Compare",
    nav_more: "More",
    nav_methods: "Methods & QA",
    nav_resources: "Literature & Sources",
    search_short: "Search pesticide, country, CAS...",
    hero_title: "Pesticides across<br><em>a changing world.</em>",
    hero_desc: "Explore global pesticide usage, environmental occurrence, regulatory history, and ecotoxicity—navigable from both substances and countries/regions.",
    hero_search_ph: "Search Chlorpyrifos, Glyphosate, US, EU, China, AMPA...",
    map_layers: "Map Layers",
    layer_use: "Pesticide Use",
    layer_occ: "Environmental Occurrence",
    layer_reg: "Regulatory Status",
    layer_tox: "Ecotoxicity",
    browse_regions: "Country Profiles →",
    three_dim_title: "Three dimensions<br><em style=\"font-weight:400; color:#2D4F3F;\">of pesticide intelligence.</em>",
    dim_desc: "From global usage to environmental occurrence and ecological effects, curated across authoritative sources.",
    start_exp: "Start Exploring",
    card_use_desc: "County-level usage intensity (2013–2019) with 2015 seed-treatment discontinuity tracking.",
    card_use_cta: "Explore usage →",
    card_occ_desc: "Standardized surface-water monitoring, parent-metabolite co-occurrence, and dual-track RQ.",
    card_occ_cta: "Explore occurrence →",
    card_tox_desc: "Technical vs. formulation isolation, literature-derived data pool, and AOP pathways.",
    card_tox_cta: "Explore ecotoxicity →",
    tl_desc: "Key global regulatory milestones distinguishing announcement and effective dates.",
    feat_desc: "Dive into complete scientific profiles of representative pesticides.",
    view_all: "View all →",
    view_profile: "View profile →",
    adv_desc: "Research-grade comparative analytics and evidence provenance",
    atlas_rule: "Regulatory status, usage intensity, and occurrence are displayed in strictly separate layers",
    atlas_l_reg: "Global Regulatory Status",
    atlas_l_use: "Usage Distribution (US Counties)",
    atlas_l_mon: "Water Monitoring & Snapshots",
    key_year_legend: "Key Event / Data Year",
    region_bidirectional: "Bidirectional navigation: start from any Country/Region to inspect pesticides, regulations, monitoring & literature",
    region_search_ph: "Search country or region (e.g. US, EU, China)...",
    go_compare: "Compare & Analyze",
    go_atlas: "Open Global Atlas",
    ptab_family: "01 Chemical Family",
    ptab_physico: "02 PhysChem & Fate",
    ptab_reg: "03 Regulatory Timeline",
    ptab_mon: "04 Usage, Monitoring & RQ",
    ptab_tox: "05 Mechanisms, AOP & Lit",
    dc_search_ph: "Search pesticide, CAS, species, endpoint, DOI or excerpt...",
    dc_firewall_lbl: "Include Unverified Literature Data (Firewall Off)",
    btn_reset: "Reset Filters",
    dc_filter_title: "Faceted Filters",
    fl_ai: "Active Ingredient",
    fl_mat: "Test Material (R1/R2 Isolation)",
    fl_pat: "Record Pattern",
    fl_conc: "Concentration Verification",
    fl_status: "Review Status",
    dc_tip: "Click any row to open the 4-section Evidence Drawer; check rows to run compatibility checks in the Compare Basket.",
    th_cmp: "Compare",
    th_pest: "Pesticide & Material",
    th_spec: "Species / Gen",
    th_metric: "Effect / Metric",
    th_raw: "Reported Value",
    th_std: "Standardized Value",
    th_cond: "Exposure Context",
    th_src: "Source & Location",
    th_stat: "Review Status",
    th_origin: "Origin",
    th_dur: "Duration",
    th_ref: "Reference",
    uni_title: "Unified Ecotoxicity View (v_ecotox_unified)",
    uni_sub: "Merges authoritative databases and literature extracts with firewall filtering and DOI deduplication",
    bm_title: "Multi-Authority Risk Benchmarks (16 records)",
    bm_sub: "Locks protection target (drinking water vs. ecosystem) and time scale (chronic AA vs. acute MAC)",
    mon_title: "WQP Verified Surface-Water Detects (322 detects, 23 pseudo-zeros isolated)",
    mon_sub: "Standardized to µg/L while retaining original reported values and units for provenance",
    ctab_cross: "01 Cross-sectional",
    ctab_long: "02 Longitudinal",
    ctab_models: "03 Compare Basket & Models",
    res_lit: "Literature Library (85)",
    res_src: "Global Data Sources (22)",
    res_search_ph: "Search title, author, journal, PMID or DOI...",
    ft_sources: "Data Sources",
    ft_methods: "Methods & QA",
    ft_db: "Data Center",
    ft_lit: "Literature",
    btn_close: "Close",
    btn_clear: "Clear",
    cmp_bar_lbl: "Compare Basket: ",
    cmp_bar_open: "Open Compatibility Compare",
    cmp_modal_title: "Compare & Analyze · Literature Extract Compatibility Check",
    th_chem: "Chemical Entity",
    th_auth: "Authority",
    th_bm_name: "Benchmark Name",
    th_target: "Protection Target",
    th_scale: "Time Scale",
    th_limit: "Limit (µg/L)",
    th_eff_date: "Effective Date",
    th_citation: "Legal Citation",
    th_state: "State",
    th_sample_date: "Sample Date",
    th_site: "Monitoring Site",
    th_std_conc: "Std. Conc (µg/L)",
    th_qc: "QC Flag",
    methods_qa_badge: "20 / 20 Automated QA Checks Passed · 0 FK Violations",
    methods_rq_title: "Risk Quotient (RQ) & Protection Target Locking",
    methods_rq_desc: "Risk Quotient is defined as the ratio of standardized environmental concentration to a matched quality benchmark: <span class=\"mono\">RQ = MEC (µg/L) / Benchmark (µg/L)</span>. Before comparing RQs across pesticides or regions, both <strong>protection target (drinking water vs. aquatic ecosystem)</strong> and <strong>time scale (chronic AA vs. acute MAC)</strong> must be locked.",
    methods_ae_note: "<strong>Acid Equivalent Conversion (R1):</strong> Multi-salt formulations are standardized by molecular weight ratio <span class=\"mono\">a.e. = MW(parent acid) / MW(salt)</span>, e.g., glyphosate isopropylamine (0.7409), potassium (0.8161), and ammonium salts (0.9085).",
    methods_lit_title: "4-Tier Literature Model & Review Firewall",
    methods_lit_desc: "Structured as <span class=\"mono\">Publication → Experiment → Observation → Evidence</span>. Default views include authoritative databases and <strong>Verified / Revised</strong> records only, folding duplicate sources by <span class=\"mono\">DOI + chem_id + species + metric + duration</span>.",
    methods_client_note: "<strong>Decoupled Data Client:</strong> All views read through a standalone <span class=\"mono\">AtlasDataClient</span> layer with error fallbacks, enabling future modular async loading or backend API integration without UI rewrites.",
    methods_rules_title: "Seven Database-Level Cleaning Rules (R1–R7)",
    th_src_id: "ID",
    th_src_name: "Source & Organization",
    th_src_themes: "Covered Themes",
    th_src_geo: "Geographic Scope",
    th_src_api: "Bulk Download / API",
    th_src_ver: "Verification Status",
    th_src_lim: "Key Limitations & Caveats",
  },
};

const REG_STATUS_MAP = {
  first_registration: ["badge-warm", "首次登记注册", "First Registration", "#5C7769"],
  partial_phaseout: ["badge-amber", "部分淘汰限用", "Partial Phaseout", "#B45309"],
  restricted_partial_ban: ["badge-amber", "限制使用 / 部分禁用", "Restricted / Partial Ban", "#B45309"],
  non_renewal: ["badge-rust", "不予续批（禁用）", "Non-Renewal (Banned)", "#843838"],
  tolerance_revocation: ["badge-rust", "撤销全部食品残留限量", "Tolerance Revocation", "#843838"],
  court_vacatur_reinstatement: ["badge-amber", "法院撤销禁令 / 暂恢复", "Court Vacatur / Reinstated", "#B45309"],
  proposed_partial_revocation: ["badge-amber", "拟议部分撤销（保留 11 作物）", "Proposed Partial Revocation", "#B45309"],
  pops_annex_a_listing: ["badge-rust", "斯德哥尔摩公约附件 A 列管", "Stockholm Annex A Listing", "#843838"],
  pops_total_ban: ["badge-rust", "POPs 全面禁用", "POPs Total Ban", "#843838"],
  formulation_concentration_floor: ["badge-amber", "淘汰低含量水剂 (<30%)", "<30% Formulation Phaseout", "#B45309"],
  coformulant_ban: ["badge-rust", "禁用 POEA 助剂", "POEA Coformulant Ban", "#843838"],
  review_vacatur_reassessment: ["badge-amber", "法院发回重估中", "Vacatur & Reassessment", "#B45309"],
  approved_with_restrictions: ["badge-forest", "附条件批准 / 续批", "Approved with Restrictions", "#214234"],
};

function regStatusInfo(code) {
  const row = REG_STATUS_MAP[code];
  if (!row) return ["badge-warm", code || "—", "#5C7769"];
  return [row[0], STATE.lang === "en" ? row[2] : row[1], row[3]];
}

function propCatLabel(code) {
  const map = {
    physicochemical: T("理化性质", "Physicochemical"),
    adsorption: T("土壤吸附与分配", "Adsorption"),
    bioaccumulation: T("生物富集", "Bioaccumulation"),
    degradation: T("环境降解与半衰期", "Degradation"),
  };
  return map[code] || code;
}

function mechTypeLabel(code) {
  const map = {
    target_moa: T("靶标作用机制", "Target MoA"),
    aop_wiki_pathway: T("AOP 毒理路径", "AOP Pathway"),
    emerging_non_target_mechanism: T("前沿非靶标机制", "Emerging Non-Target"),
  };
  return map[code] || code;
}

function basisLabel(code) {
  const map = {
    "a.i.": T("有效成分 (a.i.)", "Active Ingredient (a.i.)"),
    "a.e.": T("酸当量 (a.e.)", "Acid Equivalent (a.e.)"),
    total_formulation: T("商业制剂总重", "Total Formulation"),
    unspecified: T("未标明口径", "Unspecified"),
  };
  return map[code] || code || "—";
}

function classLabel(raw) {
  if (!raw) return "—";
  if (STATE.lang === "en") return raw;
  const exact = {
    "Insecticide; Acaricide": "杀虫剂 / 杀螨剂",
    Insecticide: "杀虫剂",
    Herbicide: "除草剂",
    Fungicide: "杀菌剂",
    Acaricide: "杀螨剂",
    Nematicide: "杀线虫剂",
  };
  return exact[raw] || raw;
}

function familyLabel(raw) {
  if (!raw) return "—";
  if (STATE.lang === "en") return raw;
  const exact = {
    Organophosphate: "有机磷类",
    "Organophosphonate / Glycine derivative": "有机膦 / 甘氨酸衍生物",
    Organochlorine: "有机氯类",
    Neonicotinoid: "新烟碱类",
    Pyrethroid: "拟除虫菊酯类",
    Triazine: "三嗪类",
    Triazole: "三唑类",
    Bipyridylium: "联吡啶类",
  };
  return exact[raw] || raw;
}

function speciesGroupLabel(raw) {
  if (!raw) return "—";
  if (STATE.lang === "en") return raw;
  const exact = {
    "Freshwater invertebrate": "淡水无脊椎动物",
    "Freshwater fish": "淡水鱼类",
    "Wild freshwater fish": "野生淡水鱼类",
    "Freshwater invertebrate & fish": "淡水无脊椎动物与鱼类",
    "Terrestrial pollinator": "陆生传粉昆虫",
    "Soil/model nematode": "土壤 / 模式线虫",
    "Freshwater mollusk": "淡水软体动物",
    Amphibian: "两栖动物",
  };
  return exact[raw] || raw;
}

function effectCatLabel(raw) {
  if (!raw) return "—";
  if (STATE.lang === "en") return raw;
  const exact = {
    traditional_regulatory: "传统监管毒理终点",
    emerging_aging_lifespan: "衰老 / 寿命 / 端粒",
    emerging_microbiome: "肠道菌群扰乱",
    emerging_transgenerational: "跨代与表观遗传",
    emerging_c_elegans: "秀丽线虫亚致死效应",
    formulation_comparison: "原药 vs 商业制剂对比",
    Mortality: "死亡率",
    Neurotoxicity: "神经毒性",
    Reproduction: "生殖发育",
    "Aging / Lifespan": "衰老与寿命",
  };
  return exact[raw] || raw;
}

function mapJurisdictionToRegionId(jurisdictionName, locationId) {
  const j = String(jurisdictionName || "");
  if (locationId === "US" || j.includes("United States")) return "US";
  if (locationId === "EU_27" || j.includes("European")) return "EU_27";
  if (locationId === "CN" || j.includes("China")) return "CN";
  return "GLOBAL";
}

/* ==================== 通用工具与异常兜底 ==================== */
function safeRender(fn, fallbackElId) {
  try {
    fn();
  } catch (err) {
    console.error("[PestiTox Atlas] 渲染异常:", err);
    if (fallbackElId) {
      const el = document.getElementById(fallbackElId);
      if (el) {
        el.innerHTML = `<div class="notice notice-rust">${T("数据视图加载遇到异常，请刷新重试。", "Failed to render this section. Please reload.")}</div>`;
      }
    }
  }
}

function esc(v) {
  if (v === null || v === undefined) return "—";
  return String(v)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fmtNum(v, maxDigits = 3) {
  if (v === null || v === undefined || Number.isNaN(Number(v))) return "—";
  const n = Number(v);
  if (Math.abs(n) >= 1000) return n.toLocaleString("en-US", { maximumFractionDigits: 1 });
  if (Math.abs(n) < 0.01 && n !== 0) return n.toPrecision(3);
  return Number(n.toFixed(maxDigits)).toString();
}

function showTip(evt, html) {
  const tip = document.getElementById("svg-tooltip");
  tip.innerHTML = html;
  tip.style.display = "block";
  tip.style.left = `${Math.min(window.innerWidth - 290, evt.clientX + 14)}px`;
  tip.style.top = `${Math.max(12, evt.clientY - 12)}px`;
}

function hideTip() {
  document.getElementById("svg-tooltip").style.display = "none";
}

function copyText(text, btn) {
  if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
  const old = btn.textContent;
  btn.textContent = T("已复制", "Copied");
  setTimeout(() => (btn.textContent = old), 1200);
}

function getEffectiveReviewStatus(rec) {
  return STATE.reviewOverrides[rec.extract_id]?.status || rec.review_status;
}

function isVerifiedStatus(status) {
  return status === "Verified" || status === "Revised";
}

function statusBadge(status) {
  const map = {
    Verified: ["badge-forest", T("Verified · 已核验", "Verified")],
    Revised: ["badge-info", T("Revised · 已修订", "Revised")],
    "Pending Verification": ["badge-amber", T("Pending · 待复核", "Pending Verification")],
    "Automatically Extracted": ["badge-warm", T("Auto · 自动抽取", "Auto Extracted")],
    Rejected: ["badge-rust", T("Rejected · 已驳回", "Rejected")],
  };
  const [cls, label] = map[status] || ["badge-warm", status || "—"];
  return `<span class="badge ${cls}">${esc(label)}</span>`;
}

function materialBadge(type) {
  const map = {
    technical_grade: ["badge-forest", T("纯原药 Technical", "Technical Grade")],
    commercial_formulation: ["badge-rust", T("商业制剂 Formulation", "Commercial Formulation")],
    coformulant_only: ["badge-amber", T("单一助剂 Coformulant", "Coformulant Only")],
    mixture: ["badge-amber", T("混合物 Mixture", "Mixture")],
  };
  const [cls, label] = map[type] || ["badge-warm", type || "—"];
  return `<span class="badge ${cls}">${esc(label)}</span>`;
}

function roleBadge(role) {
  const map = {
    parent_technical: ["badge-solid-forest", T("母体原药", "Parent Technical")],
    parent_acid: ["badge-solid-forest", T("母体酸", "Parent Acid")],
    salt_form: ["badge-info", T("商业盐形态", "Salt Form")],
    metabolite: ["badge-amber", T("核心代谢物", "Metabolite")],
    coformulant: ["badge-rust", T("商业助剂", "Coformulant")],
  };
  const [cls, label] = map[role] || ["badge-warm", role];
  return `<span class="badge ${cls}">${esc(label)}</span>`;
}

function targetBadge(t) {
  if (t === "drinking_water_source") return `<span class="badge badge-info">${T("饮用水源保护", "Drinking Water")}</span>`;
  if (t === "aquatic_ecosystem") return `<span class="badge badge-forest">${T("淡水生态保护", "Aquatic Ecosystem")}</span>`;
  if (t === "estuarine_marine_ecosystem") return `<span class="badge badge-info">${T("河口与海洋生态保护", "Estuarine / Marine")}</span>`;
  return `<span class="badge badge-warm">${esc(t)}</span>`;
}

function scaleBadge(s) {
  if (s === "chronic_AA") return `<span class="badge badge-warm">${T("慢性年均 AA", "Chronic AA")}</span>`;
  if (s === "acute_MAC") return `<span class="badge badge-amber">${T("急性峰值 MAC", "Acute MAC")}</span>`;
  return `<span class="badge badge-warm">${esc(s)}</span>`;
}

function getMolSvg(aiId, size = 84) {
  if (aiId === "AI_GLYPHOSATE") {
    return `<svg viewBox="0 0 116 86" width="${size}" height="${Math.round(size * 0.74)}" style="color:#214234;" fill="none" stroke="currentColor" stroke-width="1.3">
      <text x="4" y="45" font-size="8.5" fill="currentColor" stroke="none">HO</text>
      <line x1="19" y1="42" x2="32" y2="34"/>
      <line x1="30" y1="34" x2="30" y2="20"/><line x1="34" y1="34" x2="34" y2="20"/>
      <text x="28" y="16" font-size="8.5" fill="currentColor" stroke="none">O</text>
      <line x1="32" y1="34" x2="46" y2="44"/>
      <line x1="46" y1="44" x2="58" y2="36"/><text x="58" y="37" font-size="8.5" fill="currentColor" stroke="none">NH</text>
      <line x1="71" y1="36" x2="83" y2="45"/>
      <line x1="83" y1="45" x2="93" y2="38"/><text x="93" y="40" font-size="8.5" fill="currentColor" stroke="none">P</text>
      <line x1="96" y1="30" x2="96" y2="18"/><text x="92" y="15" font-size="7.5" fill="currentColor" stroke="none">O</text>
      <line x1="96" y1="44" x2="96" y2="56"/><text x="89" y="66" font-size="7.5" fill="currentColor" stroke="none">OH</text>
    </svg>`;
  }
  return `<svg viewBox="0 0 116 86" width="${size}" height="${Math.round(size * 0.74)}" style="color:#214234;" fill="none" stroke="currentColor" stroke-width="1.3">
    <polygon points="34,26 48,18 62,26 62,42 48,50 34,42"/>
    <line x1="38" y1="28" x2="48" y2="22"/>
    <line x1="58" y1="28" x2="58" y2="40"/>
    <line x1="34" y1="26" x2="22" y2="20"/><text x="7" y="21" font-size="8.5" fill="currentColor" stroke="none">Cl</text>
    <line x1="34" y1="42" x2="22" y2="49"/><text x="7" y="54" font-size="8.5" fill="currentColor" stroke="none">Cl</text>
    <line x1="48" y1="50" x2="48" y2="63"/><text x="43" y="73" font-size="8.5" fill="currentColor" stroke="none">Cl</text>
    <line x1="62" y1="26" x2="74" y2="20"/><text x="75" y="22" font-size="8.5" fill="currentColor" stroke="none">O</text>
    <line x1="83" y1="22" x2="91" y2="32"/><text x="89" y="42" font-size="8.5" fill="currentColor" stroke="none">P</text>
    <line x1="96" y1="36" x2="106" y2="30"/><text x="106" y="30" font-size="7.5" fill="currentColor" stroke="none">S</text>
    <line x1="92" y1="45" x2="87" y2="58"/><line x1="96" y1="44" x2="106" y2="54"/>
  </svg>`;
}

/* ==================== 双语切换与动态下拉框填充 ==================== */
function setSelectOptions(id, options) {
  const el = document.getElementById(id);
  if (!el) return;
  const prev = el.value;
  el.innerHTML = options.map(([val, label]) => `<option value="${esc(val)}">${esc(label)}</option>`).join("");
  if (options.some(([val]) => val === prev)) el.value = prev;
}

function populateDynamicSelects() {
  const aiOpts = [
    ["", T("全部农药", "All Pesticides")],
    ["AI_CHLORPYRIFOS", T("毒死蜱 (Chlorpyrifos)", "Chlorpyrifos")],
    ["AI_GLYPHOSATE", T("草甘膦 (Glyphosate)", "Glyphosate")],
  ];
  setSelectOptions("f-ai", aiOpts);
  setSelectOptions("f-uni-ai", aiOpts);
  setSelectOptions("res-f-ai", aiOpts);
  setSelectOptions("atlas-ai-select", aiOpts.slice(1));

  setSelectOptions("f-material", [
    ["", T("全部类型", "All Materials")],
    ["technical_grade", T("纯原药 (Technical Grade)", "Technical Grade")],
    ["commercial_formulation", T("商业制剂 (Commercial Formulation)", "Commercial Formulation")],
    ["mixture", T("混合物 (Mixture)", "Mixture")],
  ]);
  setSelectOptions("f-pattern", [
    ["", T("全部模式", "All Patterns")],
    ["absolute_endpoint", T("绝对阈值 (LC50/EC50/NOEC)", "Absolute Endpoint")],
    ["relative_treatment_effect", T("相对效应变化 (亚致死/衰老/菌群)", "Relative Treatment Effect")],
    ["monitoring_conc", T("环境监测浓度", "Monitoring Concentration")],
  ]);
  setSelectOptions("f-conc", [
    ["", T("全部口径", "All Verification Types")],
    ["Measured", T("实测浓度 (Measured)", "Measured")],
    ["Nominal", T("名义浓度 (Nominal)", "Nominal")],
    ["Unspecified", T("未说明 (Unspecified)", "Unspecified")],
  ]);
  setSelectOptions("f-status", [
    ["", T("全部允许状态", "All Allowed Statuses")],
    ["Verified", T("已核验 (Verified)", "Verified")],
    ["Revised", T("已修订 (Revised)", "Revised")],
    ["Pending Verification", T("待复核 (Pending Verification)", "Pending Verification")],
    ["Automatically Extracted", T("自动抽取 (Auto Extracted)", "Auto Extracted")],
    ["Rejected", T("已驳回 (Rejected)", "Rejected")],
  ]);
  setSelectOptions("f-uni-origin", [
    ["", T("全部来源", "All Origins")],
    ["authority_database", T("权威数据库", "Authority Database")],
    ["literature_extracted", T("文献提取池", "Literature Extracted")],
  ]);
  setSelectOptions("f-mon-chem", [
    ["", T("全部化学实体", "All Chemical Entities")],
    ["CHEM_2921_88_2", T("毒死蜱（原药）", "Chlorpyrifos (Technical)")],
    ["CHEM_1071_83_6", T("草甘膦（母体酸）", "Glyphosate (Parent Acid)")],
    ["CHEM_1066_51_9", T("氨甲基膦酸（AMPA）", "AMPA (Metabolite)")],
  ]);
  setSelectOptions("f-mon-state", [
    ["", T("全部州", "All States")],
    ["CA", T("CA 加州", "California (CA)")],
    ["IA", T("IA 艾奥瓦州", "Iowa (IA)")],
  ]);

  const topics = [...new Set(Client.getLiteratureLibrary().map((l) => l.topic_category))].sort();
  setSelectOptions("res-f-topic", [["", T("全部前沿专题", "All Research Topics")], ...topics.map((t) => [t, t])]);
}

function applyI18n() {
  const dict = I18N[STATE.lang];
  document.documentElement.lang = STATE.lang === "en" ? "en" : "zh-CN";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const k = el.getAttribute("data-i18n");
    if (dict[k]) el.textContent = dict[k];
  });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const k = el.getAttribute("data-i18n-html");
    if (dict[k]) el.innerHTML = dict[k];
  });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
    const k = el.getAttribute("data-i18n-ph");
    if (dict[k]) el.setAttribute("placeholder", dict[k]);
  });
  document.getElementById("lang-toggle-btn").textContent = STATE.lang === "zh" ? "EN / 中" : "中 / EN";
  populateDynamicSelects();
}

function toggleLang() {
  STATE.lang = STATE.lang === "zh" ? "en" : "zh";
  try { localStorage.setItem("pestitox_lang", STATE.lang); } catch {}
  applyI18n();
  refreshActiveView();
}

function refreshActiveView() {
  renderHomeNumbers();
  selectHeroLayer(STATE.heroLayer);
  if (STATE.page === "atlas") renderAtlas();
  if (STATE.page === "regions") { renderRegionCards(); renderRegionDetail(STATE.selectedRegionId); }
  if (STATE.page === "profile") renderProfile();
  if (STATE.page === "compare") renderComparePane();
  initMethodsAndResources();
  updateUnverifiedBanner();
  renderDcLitTable();
  renderDcUnifiedTable();
  renderDcMonitoringTable();
  renderResourceLibrary();
  if (STATE.activeDrawerExtractId && document.getElementById("evidence-drawer").classList.contains("open")) {
    openEvidenceDrawer(STATE.activeDrawerExtractId);
  }
  if (document.getElementById("compare-modal-backdrop").classList.contains("open")) {
    openCompareModal();
  }
}

/* ==================== 导航与菜单 ==================== */
function toggleMoreMenu(evt) {
  evt.stopPropagation();
  const menu = document.getElementById("nav-more-menu");
  const btn = document.getElementById("nav-more-btn");
  const open = menu.classList.toggle("open");
  btn.setAttribute("aria-expanded", String(open));
}
function closeMoreMenu() {
  const menu = document.getElementById("nav-more-menu");
  const btn = document.getElementById("nav-more-btn");
  if (menu) menu.classList.remove("open");
  if (btn) btn.setAttribute("aria-expanded", "false");
}
function toggleMobileNav() {
  const panel = document.getElementById("mobile-nav-panel");
  const btn = document.getElementById("mobile-menu-btn");
  const open = panel.classList.toggle("open");
  btn.setAttribute("aria-expanded", String(open));
}
function closeMobileNav() {
  const panel = document.getElementById("mobile-nav-panel");
  const btn = document.getElementById("mobile-menu-btn");
  if (panel) panel.classList.remove("open");
  if (btn) btn.setAttribute("aria-expanded", "false");
}

let _isApplyingHash = false;

function buildCurrentHash() {
  const p = STATE.page || "home";
  if (p === "atlas") return `#atlas/${STATE.atlasLayer || "reg"}`;
  if (p === "regions") return `#regions/${STATE.selectedRegionId || "US"}`;
  if (p === "profile") return `#profile/${STATE.profileAi || "AI_CHLORPYRIFOS"}/${STATE.profileTab || "family"}`;
  if (p === "database") {
    const activeTab = document.querySelector("#dc-subtabs .pill-tab.active")?.dataset?.dctab || "lit-data";
    return `#database/${activeTab}`;
  }
  if (p === "compare") return `#compare/${STATE.compareTab || "cross"}`;
  if (p === "resources") {
    const activeRes = document.querySelector("#res-subtabs .pill-tab.active")?.dataset?.restab || "library";
    return `#resources/${activeRes}`;
  }
  return `#${p}`;
}

function syncUrlHash() {
  if (_isApplyingHash) return;
  const nextHash = buildCurrentHash();
  if (window.location.hash !== nextHash) {
    try {
      window.history.pushState(null, "", nextHash);
    } catch {
      window.location.hash = nextHash;
    }
  }
}

function applyHashRoute() {
  const raw = (window.location.hash || "").replace(/^#\/?/, "").trim();
  if (!raw) return false;
  const parts = raw.split("/").filter(Boolean);
  const page = parts[0];
  const validPages = new Set(["home", "atlas", "regions", "profile", "database", "compare", "methods", "resources"]);
  if (!validPages.has(page)) return false;

  const opts = { skipHash: true };
  if (page === "atlas" && parts[1]) opts.layer = parts[1];
  if (page === "regions" && parts[1]) opts.regionId = parts[1];
  if (page === "profile") {
    if (parts[1]) opts.aiId = parts[1];
    if (parts[2]) opts.ptab = parts[2];
  }
  if (page === "database" && parts[1]) opts.dcTab = parts[1];
  if (page === "compare" && parts[1]) opts.tab = parts[1];
  if (page === "resources" && parts[1]) opts.resTab = parts[1];

  _isApplyingHash = true;
  try {
    navigate(page, opts);
  } finally {
    _isApplyingHash = false;
  }
  return true;
}

function navigate(page, opts = {}) {
  STATE.page = page;
  document.querySelectorAll(".page-section").forEach((s) => s.classList.remove("active"));
  const target = document.getElementById(`page-${page}`);
  if (target) target.classList.add("active");

  document.querySelectorAll(".main-nav .nav-link, .nav-drop-item, .mobile-nav-item").forEach((b) => {
    if (b.dataset.page) b.classList.toggle("active", b.dataset.page === page);
  });
  const moreBtn = document.getElementById("nav-more-btn");
  if (moreBtn) moreBtn.classList.toggle("active", page === "methods" || page === "resources");

  if (page === "atlas") {
    if (opts.layer) STATE.atlasLayer = opts.layer;
    if (opts.aiId) document.getElementById("atlas-ai-select").value = opts.aiId;
    STATE.atlasSelectedRegion = null;
    setAtlasLayer(STATE.atlasLayer, true);
  } else if (page === "regions") {
    if (opts.regionId) STATE.selectedRegionId = opts.regionId;
    safeRender(() => { renderRegionCards(); renderRegionDetail(STATE.selectedRegionId); }, "region-detail-container");
  } else if (page === "profile") {
    if (opts.aiId) STATE.profileAi = opts.aiId;
    if (opts.ptab) STATE.profileTab = opts.ptab;
    safeRender(renderProfile, "profile-pane-container");
  } else if (page === "database") {
    if (opts.dcTab) switchDcTab(opts.dcTab, true);
    if (opts.doiFilter !== undefined) {
      ["f-ai", "f-material", "f-pattern", "f-conc", "f-status"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.value = "";
      });
      document.getElementById("dc-search-lit").value = opts.doiFilter;
      if (opts.includeUnverified) {
        document.getElementById("dc-toggle-unverified").checked = true;
        updateUnverifiedBanner();
      }
      renderDcLitTable();
      renderDcUnifiedTable();
    }
  } else if (page === "compare") {
    if (opts.tab) STATE.compareTab = opts.tab;
    setCompareTab(STATE.compareTab, true);
  } else if (page === "resources") {
    if (opts.resTab) switchResTab(opts.resTab, true);
  }
  if (!opts.skipHash) syncUrlHash();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ==================== 地图缩放、拖拽平移与矢量热图着色 ==================== */
function applyMapTransform(which) {
  const wrap = document.getElementById(`${which}-map-wrap`);
  if (!wrap) return;
  const s = STATE.mapScales[which] || 1;
  const pan = STATE.mapPan[which] || { x: 0, y: 0 };
  if (s <= 1) {
    pan.x = 0;
    pan.y = 0;
  } else {
    const maxX = (wrap.clientWidth * (s - 1)) / 2 + 40;
    const maxY = (wrap.clientHeight * (s - 1)) / 2 + 30;
    pan.x = Math.max(-maxX, Math.min(maxX, pan.x));
    pan.y = Math.max(-maxY, Math.min(maxY, pan.y));
  }
  wrap.style.transform = `translate(${pan.x.toFixed(1)}px, ${pan.y.toFixed(1)}px) scale(${s})`;
  wrap.classList.toggle("pannable", s > 1);
}

function zoomMap(which, delta) {
  if (delta === 0) {
    STATE.mapScales[which] = 1;
    STATE.mapPan[which] = { x: 0, y: 0 };
  } else {
    STATE.mapScales[which] = Math.min(2.4, Math.max(1, Number((STATE.mapScales[which] + delta).toFixed(2))));
  }
  applyMapTransform(which);
}

function initMapPanning(which) {
  const wrap = document.getElementById(`${which}-map-wrap`);
  if (!wrap || wrap.dataset.panReady) return;
  wrap.dataset.panReady = "1";
  let dragging = false;
  let startX = 0, startY = 0, originX = 0, originY = 0;

  wrap.addEventListener("mousedown", (e) => {
    if (STATE.mapScales[which] <= 1 || e.button !== 0) return;
    dragging = true;
    STATE.justDragged = false;
    startX = e.clientX;
    startY = e.clientY;
    originX = STATE.mapPan[which].x;
    originY = STATE.mapPan[which].y;
    wrap.classList.add("dragging");
    hideTip();
    e.preventDefault();
  });

  window.addEventListener("mousemove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.hypot(dx, dy) > 4) STATE.justDragged = true;
    STATE.mapPan[which].x = originX + dx;
    STATE.mapPan[which].y = originY + dy;
    applyMapTransform(which);
  });

  window.addEventListener("mouseup", () => {
    if (!dragging) return;
    dragging = false;
    wrap.classList.remove("dragging");
    if (STATE.justDragged) {
      setTimeout(() => { STATE.justDragged = false; }, 60);
    }
  });
}

function getPolyName(poly) {
  return STATE.lang === "en" ? poly.nameEn : poly.nameZh;
}

function hasDedicatedRegion(poly) {
  return poly.regionKey === "US" || poly.regionKey === "EU_27" || poly.regionKey === "CN";
}

function renderHeroChoropleth(layer) {
  if (!window.PestiToxWorldMap) return;
  const isEn = STATE.lang === "en";

  window.PestiToxWorldMap.renderChoroplethMap("hero-choropleth", {
    getStyle(poly) {
      const k = poly.regionKey;
      if (layer === "usage") {
        if (k === "US") return { fill: "#1D4A38", interactive: true };
        return { fill: "#E4E7E1", interactive: false };
      }
      if (layer === "mon") {
        if (k === "US") return { fill: "#9C443C", interactive: true };
        if (k === "EU_27") return { fill: "#2E6278", interactive: true };
        if (k === "CN") return { fill: "#4E7F67", interactive: true };
        return { fill: "#E4E7E1", interactive: false };
      }
      if (layer === "reg") {
        if (k === "EU_27") return { fill: "#843838", interactive: true };
        if (k === "US" || k === "CN") return { fill: "#B4712D", interactive: true };
        return { fill: "#E2D7BE", interactive: false };
      }
      // ecotox
      if (k === "US") return { fill: "#214234", interactive: true };
      if (k === "EU_27") return { fill: "#3E6B56", interactive: true };
      if (k === "CN") return { fill: "#628E78", interactive: true };
      return { fill: "#E4E7E1", interactive: false };
    },
    onHover(evt, poly) {
      const name = getPolyName(poly);
      const k = poly.regionKey;
      let body = "";
      if (layer === "usage") {
        body = k === "US"
          ? T("USGS PNSP 2013–2019 县级序列（42,268 条）<br/>草甘膦：12.2–13.2 万吨/年<br/>毒死蜱：1,613–4,716 吨/年", "USGS PNSP 2013–2019 (42,268 rows)<br/>Glyphosate: 122–132k t/yr<br/>Chlorpyrifos: 1.6–4.7k t/yr")
          : T("当前暂无公开单一有效成分官方统计（FAOSTAT 仅公布大类总量）", "No public single-AI official statistics (FAOSTAT reports class totals only)");
      } else if (layer === "mon") {
        if (k === "US") body = T("WQP 地表水 1,508 份清洗水样<br/>草甘膦 CA 检出 82.9% · IA AMPA 90.8%<br/>双轨 Max RQ：63.04（毒死蜱） / 72.0（草甘膦）", "WQP 1,508 water samples<br/>GLY CA 82.9% · IA AMPA 90.8%<br/>Dual-track Max RQ: 63.04 / 72.0");
        else if (k === "EU_27") body = T("NORMAN EMPODAT 欧洲监测快照<br/>毒死蜱 & 草甘膦/AMPA 累计 5.8 万+ 条记录（物理隔离）", "NORMAN EMPODAT EU snapshots<br/>58k+ monitoring records (physically isolated)");
        else if (k === "CN") body = T("中国流域与土壤实测文献库<br/>已策展 20 篇高核验实测研究（毒死蜱 10 篇 + 草甘膦 10 篇）", "20 curated Chinese watershed & soil monitoring studies");
        else body = T("暂未接入该区域单点实测监测库", "Regional point monitoring not yet ingested");
      } else if (layer === "reg") {
        if (k === "EU_27") body = T("毒死蜱：POPs 全面禁用 (EU 2026/1423)<br/>草甘膦：续批至 2033 年，已禁 POEA 助剂", "Chlorpyrifos: POPs total ban (2026/1423)<br/>Glyphosate: renewed to 2033; POEA banned");
        else if (k === "US") body = T("毒死蜱：司法反复后拟保留 11 种作物<br/>草甘膦：法院发回 EPA 重估中", "Chlorpyrifos: proposed partial revocation (11 crops)<br/>Glyphosate: under EPA reassessment");
        else if (k === "CN") body = T("毒死蜱：2016 年底起蔬菜全面禁用<br/>草甘膦：淘汰 <30% 低含量水剂", "Chlorpyrifos: banned on vegetables since 2016<br/>Glyphosate: <30% formulations phased out");
        else body = T("《斯德哥尔摩公约》附件 A（毒死蜱 2026-12-16 全球生效）", "Stockholm Convention Annex A (Chlorpyrifos effective 2026-12-16)");
      } else {
        if (k === "US") body = T("EPA ECOTOX / OPP 水生生物基准核心来源<br/>严格隔离纯原药与商业制剂毒性", "EPA ECOTOX & OPP benchmarks<br/>Strict technical vs. formulation isolation");
        else if (k === "EU_27") body = T("EFSA OpenFoodTox & EU WFD 2026/805 生态基准", "EFSA OpenFoodTox & EU WFD 2026/805 EQS");
        else if (k === "CN") body = T("覆盖衰老/端粒、跨代、秀丽线虫与菌群前沿文献", "Aging, transgenerational, C. elegans & microbiome literature");
        else body = T("暂未单列该国毒理数据库", "No country-specific ecotox database indexed");
      }
      const cta = hasDedicatedRegion(poly)
        ? `<div style="margin-top:6px; padding-top:5px; border-top:1px solid rgba(255,255,255,0.2); color:#CBE0D3; font-weight:600;">${T("点击进入该国家/地区独立档案 →", "Click to open Country/Region Profile →")}</div>`
        : "";
      showTip(evt, `<div style="font-weight:700; font-size:13px; margin-bottom:4px;">${esc(name)}</div><div>${body}</div>${cta}`);
    },
    onLeave() { hideTip(); },
    onClick(poly) {
      if (STATE.justDragged) return;
      hideTip();
      if (hasDedicatedRegion(poly)) navigate("regions", { regionId: poly.regionKey });
      else if (layer === "reg") navigate("regions", { regionId: "GLOBAL" });
    },
  });
}

/* ==================== 01 首页逻辑 ==================== */
function renderHomeNumbers() {
  const m = Client.getMeta();
  const regions = Client.getCountryProfiles();
  const items = [
    { val: m.total_rows.toLocaleString("en-US"), lbl: T("已核验结构化记录", "Verified Structured Records") },
    { val: (m.table_counts.fact_usage_county_us || 42268).toLocaleString("en-US"), lbl: T("美国县级施用量序列", "US County Usage Series") },
    { val: `${regions.length} <span style="font-size:14px; font-weight:400; color:var(--ink-muted);">${T("大法域", "Regions")}</span>`, lbl: T("独立国家/地区档案", "Country & Region Profiles") },
    { val: `${Client.getLiteratureLibrary().length} <span style="font-size:14px; font-weight:400; color:var(--ink-muted);">/ ${Client.getSources().length} ${T("源", "src")}</span>`, lbl: T("核验专题文献 / 权威来源", "Curated Papers / Sources") },
  ];
  document.getElementById("home-numbers-grid").innerHTML = items
    .map((x) => `<div><div class="num-val tabular">${x.val}</div><div class="num-lbl">${x.lbl}</div></div>`)
    .join("");
}

function selectHeroLayer(layer) {
  STATE.heroLayer = layer;
  document.querySelectorAll("#hero-layer-list [data-layer]").forEach((el) => {
    el.classList.toggle("active", el.dataset.layer === layer);
  });
  const isEn = STATE.lang === "en";
  const captions = isEn
    ? {
        usage: "USGS 42,268 US county-level usage series (2013–2019, 2015 seed-treatment break)",
        mon: "WQP 1,508 cleaned surface-water samples (322 detects) & NORMAN EU snapshots",
        reg: "14 versioned regulatory timeline events across EU, US EPA, Stockholm & China MARA",
        ecotox: "Strict technical vs. formulation isolation with 20 unified records & 85 curated papers",
      }
    : {
        usage: "USGS 42,268 条县级施用量序列（2013–2019，标注 2015 口径断层）",
        mon: "WQP 1,508 份实测水样（322 条真阳性，隔离 23 份伪 0 值）与 NORMAN 欧洲快照",
        reg: "欧盟、美国、斯德哥尔摩公约与中国 MARA 14 条版本化监管时间线",
        ecotox: "原药与商业制剂严格隔离，整合 20 条统一毒理记录与 85 篇前沿文献",
      };
  document.getElementById("hero-layer-caption").textContent = captions[layer] || "";

  const legendStyles = {
    usage: ["linear-gradient(90deg, #D9E2DC 0%, #6E9B82 55%, #214234 100%)", isEn ? "1.6k t/yr" : "1.6千吨/年", isEn ? "132k t/yr" : "13.2万吨/年"],
    mon: ["linear-gradient(90deg, #E6EFEA 0%, #C48B3B 55%, #843838 100%)", isEn ? "0.27% Detect" : "检出 0.27%", isEn ? "90.8% AMPA" : "AMPA 90.8%"],
    reg: ["linear-gradient(90deg, #214234 0%, #B45309 50%, #843838 100%)", isEn ? "Approved" : "续批/有效", isEn ? "POPs Ban" : "全面禁用"],
    ecotox: ["linear-gradient(90deg, #DCE7E0 0%, #3C5C4C 60%, #163025 100%)", isEn ? "Authority DB" : "权威数据库", isEn ? "Curated Lit" : "文献提取池"],
  };
  const [grad, lmin, lmax] = legendStyles[layer] || legendStyles.usage;
  document.getElementById("hero-legend-bar").style.background = grad;
  document.getElementById("hero-legend-min").textContent = lmin;
  document.getElementById("hero-legend-max").textContent = lmax;

  renderHeroChoropleth(layer);
}

/* ==================== 全局搜索（支持国家/地区 + 农药 + 文献） ==================== */
function buildSearchHits(q) {
  const hits = [];
  Client.getCountryProfiles().forEach((rg) => {
    const hay = `${rg.name_zh} ${rg.name_en} ${rg.region_id} ${rg.iso_code} ${rg.regulator_zh}`.toLowerCase();
    if (hay.includes(q)) {
      hits.push({
        tag: T("国家档案", "Region"),
        title: `${STATE.lang === "en" ? rg.name_en : rg.name_zh} (${rg.iso_code})`,
        sub: STATE.lang === "en" ? rg.regulator_en : rg.regulator_zh,
        go: () => navigate("regions", { regionId: rg.region_id }),
      });
    }
  });
  Client.getChemicalEntities().forEach((c) => {
    const hay = `${c.name_zh} ${c.name_en} ${c.casrn} ${c.inchikey || ""}`.toLowerCase();
    if (hay.includes(q)) {
      hits.push({
        tag: T("农药档案", "Pesticide"),
        title: `${c.name_zh} (${c.name_en})`,
        sub: `CAS ${c.casrn}`,
        go: () => navigate("profile", { aiId: c.ai_id, ptab: "family" }),
      });
    }
  });
  Client.getLitExtracted().forEach((d) => {
    const hay = `${d.ai_name_zh} ${d.ai_name_en} ${d.species_scientific} ${d.endpoint_metric} ${d.effect_category} ${d.doi || ""} ${d.source_excerpt || ""}`.toLowerCase();
    if (hay.includes(q) && hits.length < 10) {
      hits.push({
        tag: T("文献提取", "Extract"),
        title: `${d.ai_name_zh} · ${d.species_scientific} · ${d.endpoint_metric || d.effect_category}`,
        sub: `${d.raw_value} ${d.raw_unit || ""} · ${d.authors_short || ""}`,
        go: () => {
          navigate("database", { dcTab: "lit-data", doiFilter: d.species_scientific, includeUnverified: true });
          openEvidenceDrawer(d.extract_id);
        },
      });
    }
  });
  Client.getLiteratureLibrary().forEach((l) => {
    const hay = `${l.title} ${l.authors_short || ""} ${l.doi || ""} ${l.pmid || ""} ${l.topic_category}`.toLowerCase();
    if (hay.includes(q) && hits.length < 12) {
      hits.push({
        tag: T("专题文献", "Paper"),
        title: l.title.slice(0, 68) + (l.title.length > 68 ? "..." : ""),
        sub: `${l.ai_name_zh} · ${l.pub_date || ""} · ${l.topic_category}`,
        go: () => {
          navigate("resources", { resTab: "library" });
          document.getElementById("res-search-lit").value = l.pmid || l.doi || q;
          renderResourceLibrary();
        },
      });
    }
  });
  return hits;
}

function handleGlobalSearch(inputId, dropdownId) {
  const q = document.getElementById(inputId).value.trim().toLowerCase();
  const box = document.getElementById(dropdownId);
  if (!q) {
    box.classList.remove("open");
    return;
  }
  const hits = buildSearchHits(q);
  if (!hits.length) {
    box.innerHTML = `
      <div style="padding:12px 14px; font-size:12.5px; color:var(--ink-muted);">
        <div style="margin-bottom:8px;">${T(`未找到与“${esc(q)}”直接匹配的档案或文献。`, `No direct matches for "${esc(q)}".`)}</div>
        <button type="button" class="btn-forest btn-sm" onclick="navigate('database', {dcTab:'lit-data', doiFilter:'${esc(q).replace(/'/g, "")}', includeUnverified:true}); document.querySelectorAll('.search-dropdown').forEach(d=>d.classList.remove('open'));">
          ${T("前往数据中心全文检索 →", "Search full Data Center →")}
        </button>
      </div>`;
  } else {
    box.innerHTML = hits
      .slice(0, 9)
      .map(
        (h, i) => `
      <div class="search-hit" data-idx="${i}">
        <div>
          <div style="font-size:12.8px; font-weight:600; color:var(--ink);">${esc(h.title)}</div>
          <div style="font-size:11px; color:var(--ink-muted);">${esc(h.sub)}</div>
        </div>
        <span class="badge badge-forest">${esc(h.tag)}</span>
      </div>`
      )
      .join("");
    box.querySelectorAll(".search-hit").forEach((el, i) => {
      el.addEventListener("click", () => {
        box.classList.remove("open");
        hits[i].go();
      });
    });
  }
  box.classList.add("open");
}

function submitSearchFrom(inputId, dropdownId) {
  const q = document.getElementById(inputId).value.trim().toLowerCase();
  if (!q) {
    navigate("profile", { aiId: "AI_CHLORPYRIFOS" });
    return;
  }
  const hits = buildSearchHits(q);
  if (hits.length) {
    document.getElementById(dropdownId).classList.remove("open");
    hits[0].go();
  } else {
    handleGlobalSearch(inputId, dropdownId);
  }
}

document.addEventListener("click", (e) => {
  if (!e.target.closest(".hero-search-pill") && !e.target.closest(".header-search-wrap")) {
    document.querySelectorAll(".search-dropdown").forEach((d) => d.classList.remove("open"));
  }
  if (!e.target.closest(".nav-more-wrap")) closeMoreMenu();
});

/* ==================== 02 全球图谱页 GLOBAL ATLAS ==================== */
function setAtlasLayer(layer, skipHash = false) {
  STATE.atlasLayer = layer;
  STATE.atlasSelectedRegion = null;
  document.querySelectorAll("#atlas-layer-tabs .pill-tab").forEach((b) => {
    b.classList.toggle("active", b.dataset.layer === layer);
  });
  safeRender(renderAtlas, "atlas-detail-panel");
  if (!skipHash && STATE.page === "atlas") syncUrlHash();
}

function setAtlasYear(yr) {
  document.getElementById("atlas-year-slider").value = yr;
  safeRender(renderAtlas, "atlas-detail-panel");
}

function renderAtlasYearTicks(aiId, layer, currentYear) {
  const container = document.getElementById("atlas-year-ticks");
  if (!container) return;
  const years = Array.from({ length: 14 }, (_, i) => 2013 + i);
  const regs = Client.getRegulatoryTimeline(aiId);
  const usageYears = new Set(Client.getUsageAnnual(aiId).map((u) => u.year));
  const eventYears = new Set(regs.map((r) => Number(String(r.event_date).slice(0, 4))));
  const effYears = new Set(regs.filter((r) => r.effective_date).map((r) => Number(String(r.effective_date).slice(0, 4))));

  const hintEl = document.getElementById("atlas-timeline-hint");
  if (layer === "reg") hintEl.textContent = T("监管图层：深绿圆点为法规公布/生效关键年份，点击年份或拖动滑块查看全球演变", "Regulatory layer: solid dots mark key announcement/effective years");
  else if (layer === "usage") hintEl.textContent = T("用量图层：USGS 县级序列覆盖 2013–2019 年（2015 年起剔除种子处理统计）", "Usage layer: USGS county series spans 2013–2019 (2015 seed-treatment break)");
  else hintEl.textContent = T("监测图层：WQP 实测水样覆盖 2020–2024 年，同时叠加欧洲 NORMAN 体量快照", "Monitoring layer: WQP samples span 2020–2024 alongside EU NORMAN snapshots");

  container.innerHTML = years
    .map((yr) => {
      let cls = "";
      let tag = "";
      if (layer === "reg") {
        if (eventYears.has(yr) || effYears.has(yr)) {
          cls = "has-event";
          if (aiId === "AI_CHLORPYRIFOS" && yr === 2016) tag = T("中禁菜", "CN Ban");
          else if (aiId === "AI_CHLORPYRIFOS" && yr === 2020) tag = T("欧不续", "EU End");
          else if (aiId === "AI_CHLORPYRIFOS" && yr === 2021) tag = T("美禁令", "US Rev");
          else if (aiId === "AI_CHLORPYRIFOS" && yr === 2023) tag = T("美恢复", "Court");
          else if (aiId === "AI_CHLORPYRIFOS" && yr === 2025) tag = "POPs";
          else if (aiId === "AI_CHLORPYRIFOS" && yr === 2026) tag = T("生效", "Eff.");
          else if (aiId === "AI_GLYPHOSATE" && yr === 2021) tag = "POEA";
          else if (aiId === "AI_GLYPHOSATE" && yr === 2022) tag = T("美重估", "US Rev");
          else if (aiId === "AI_GLYPHOSATE" && yr === 2023) tag = T("欧续批", "EU 10y");
        }
      } else if (layer === "usage") {
        if (usageYears.has(yr)) {
          cls = yr === 2015 ? "has-event" : "has-data";
          if (yr === 2015) tag = T("断层", "Break");
          else if (yr === 2019) tag = T("终版", "Latest");
        }
      } else if (yr >= 2020 && yr <= 2024) {
        cls = "has-event";
        if (yr === 2020) tag = "WQP";
        else if (yr === 2024) tag = "2024";
      }
      return `
      <button type="button" class="year-tick ${cls} ${yr === currentYear ? "active" : ""}" onclick="setAtlasYear(${yr})">
        <span class="tick-dot"></span>
        <span class="mono">${yr}</span>
        <span class="tick-tag">${tag}</span>
      </button>`;
    })
    .join("");
}

function renderAtlas() {
  const aiId = document.getElementById("atlas-ai-select").value || "AI_CHLORPYRIFOS";
  const year = Number(document.getElementById("atlas-year-slider").value);
  document.getElementById("atlas-year-label").textContent = T(`${year} 年`, `${year}`);
  renderAtlasYearTicks(aiId, STATE.atlasLayer, year);

  const ai = Client.getActiveIngredients().find((x) => x.ai_id === aiId) || Client.getActiveIngredients()[0];
  const aiName = STATE.lang === "en" ? ai.common_name_en : ai.common_name_zh;
  const legendStrip = document.getElementById("atlas-legend-strip");
  const detail = document.getElementById("atlas-detail-panel");

  // 国家视角二级菜单仅在「施用量分布」图层显示
  const countryWrap = document.getElementById("atlas-usage-country-wrap");
  const countrySel = document.getElementById("atlas-usage-country");
  if (countryWrap && countrySel) {
    countryWrap.style.display = STATE.atlasLayer === "usage" ? "flex" : "none";
    const avail = Client.getAvailableUsageCountries();
    const opts = [["GLOBAL", T("全球总览 (Global)", "Global Overview")], ...avail.map((c) => [c.code, STATE.lang === "en" ? c.nameEn : c.nameZh])];
    countrySel.innerHTML = opts.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join("");
    countrySel.value = STATE.atlasUsageCountry || "GLOBAL";
  }

  if (STATE.atlasLayer === "reg") {
    const regsUpToYear = Client.getRegulatoryTimeline(aiId).filter((r) => Number(String(r.event_date).slice(0, 4)) <= year);
    const byRegion = {};
    ["US", "EU_27", "CN", "GLOBAL"].forEach((rk) => {
      byRegion[rk] = regsUpToYear.find((r) => mapJurisdictionToRegionId(r.jurisdiction_name, r.location_id) === rk) || null;
    });

    window.PestiToxWorldMap.renderChoroplethMap("atlas-choropleth", {
      getStyle(poly) {
        const ev = byRegion[poly.regionKey];
        if (ev) {
          const [, , color] = regStatusInfo(ev.status_category);
          return { fill: color, interactive: true };
        }
        // 斯德哥尔摩公约 2025+ 对其余国家以浅琥珀提示全球列管进程
        if (byRegion.GLOBAL && aiId === "AI_CHLORPYRIFOS") {
          return { fill: year >= 2026 ? "#D9B99B" : "#E6DEC8", interactive: true };
        }
        return { fill: "#DCE3DD", interactive: false };
      },
      onHover(evt, poly) {
        const name = getPolyName(poly);
        const ev = byRegion[poly.regionKey];
        if (ev) {
          const [, stLbl] = regStatusInfo(ev.status_category);
          showTip(
            evt,
            `<div style="font-weight:700; font-size:13px; margin-bottom:4px;">${esc(name)} · ${year}</div>
             <div style="color:#E7EFEA; font-weight:600; margin-bottom:4px;">${esc(aiName)}：${esc(stLbl)}</div>
             <div>${esc(ev.event_summary)}</div>
             <div style="opacity:0.8; font-size:11px; margin-top:4px;">${esc(ev.legal_citation)} (${esc(ev.event_date)})</div>
             <div style="margin-top:6px; padding-top:5px; border-top:1px solid rgba(255,255,255,0.2); color:#CBE0D3; font-weight:600;">${T("点击进入该国家/地区独立档案 →", "Click to open Country/Region Profile →")}</div>`
          );
        } else if (byRegion.GLOBAL && aiId === "AI_CHLORPYRIFOS") {
          showTip(
            evt,
            `<div style="font-weight:700; font-size:13px; margin-bottom:4px;">${esc(name)} · ${year}</div>
             <div>${T("适用《斯德哥尔摩公约》附件 A 全球淘汰框架（Decision SC-12/9，2026-12-16 生效）", "Covered under Stockholm Convention Annex A (effective 2026-12-16)")}</div>
             <div style="margin-top:6px; padding-top:5px; border-top:1px solid rgba(255,255,255,0.2); color:#CBE0D3; font-weight:600;">${T("点击查看国际公约档案 →", "Click for International Profile →")}</div>`
          );
        } else {
          showTip(evt, `<div style="font-weight:700; font-size:13px; margin-bottom:4px;">${esc(name)}</div><div>${T(`截至 ${year} 年暂未收录该国单列监管变迁记录`, `No standalone regulatory event recorded up to ${year}`)}</div>`);
        }
      },
      onLeave: hideTip,
      onClick(poly) {
        if (STATE.justDragged) return;
        hideTip();
        if (hasDedicatedRegion(poly)) navigate("regions", { regionId: poly.regionKey });
        else if (byRegion.GLOBAL) navigate("regions", { regionId: "GLOBAL" });
      },
    });

    legendStrip.innerHTML = `
      <div class="legend-chips">
        <span class="legend-chip"><i style="background:#214234;"></i>${T("批准 / 续批", "Approved / Renewed")}</span>
        <span class="legend-chip"><i style="background:#B45309;"></i>${T("限制使用 / 司法重估", "Restricted / Reassessment")}</span>
        <span class="legend-chip"><i style="background:#843838;"></i>${T("全面禁用 / POPs 列管", "Banned / POPs")}</span>
        <span class="legend-chip"><i style="background:#DCE3DD;"></i>${T("常规登记或未单列", "Baseline / Unlisted")}</span>
      </div>
      <span>${T("鼠标移至任意国家/地区预览详情，点击进入独立档案", "Hover any region to preview; click to open its Profile")}</span>`;

    detail.innerHTML = `
      <div class="soft-card" style="padding:22px 24px;">
        <h3 class="font-editorial" style="margin:0 0 12px; font-size:20px;">${T(`截至 ${year} 年主要法域监管快照（${aiName}，共 ${regsUpToYear.length} 项）`, `Regulatory Snapshot up to ${year} (${aiName}, ${regsUpToYear.length} events)`)}</h3>
        <div class="grid-2">
          ${regsUpToYear
            .map((r) => {
              const [bCls, statusLbl] = regStatusInfo(r.status_category);
              const rgId = mapJurisdictionToRegionId(r.jurisdiction_name, r.location_id);
              return `
              <div style="padding:14px 16px; border-radius:14px; background:var(--surface-warm); border:1px solid var(--paper-line);">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
                  <div>
                    <button type="button" class="badge badge-solid-forest" style="border:none; cursor:pointer;" onclick="navigate('regions', {regionId:'${rgId}'})">${esc(r.jurisdiction_name)} ↗</button>
                    <span class="badge ${bCls}">${esc(statusLbl)}</span>
                  </div>
                  <span class="mono" style="color:var(--ink-muted);">${esc(r.event_date)}</span>
                </div>
                <div style="font-size:13px; font-weight:600; color:var(--ink); margin-bottom:3px;">${esc(r.event_summary)}</div>
                <div class="mono" style="font-size:11.5px; color:var(--ink-muted);">${esc(r.legal_citation)}</div>
              </div>`;
            })
            .join("")}
        </div>
      </div>`;
  } else if (STATE.atlasLayer === "usage") {
    const usageAll = Client.getUsageAnnual(aiId);
    const clampedYr = Math.min(2019, Math.max(2013, year));
    const yrRow = usageAll.find((u) => u.year === clampedYr) || usageAll[usageAll.length - 1];
    const maxHigh = Math.max(...usageAll.map((u) => u.high_tonnes));
    const ratio = yrRow.high_tonnes / maxHigh;
    const topStates = Client.getUsageTopStates(aiId).slice(0, 10);
    const color = aiId === "AI_GLYPHOSATE" ? "#214234" : (ratio > 0.75 ? "#2B5B46" : ratio > 0.45 ? "#54826B" : "#7FA590");

    if (STATE.atlasUsageCountry === "US" && window.PestiToxUsMap) {
      const usData = Client.getCountryUsageMap("US", aiId, clampedYr);
      const maxSt = usData?.globalMaxHighTonnes || 1;
      const byFips = usData?.byAdminCode || {};
      const ramp = (val) => {
        if (!val || val <= 0) return "#EAECE7";
        const r = Math.sqrt(val / maxSt); // 平方根色阶，使中低用量州也有清晰层次
        if (r >= 0.75) return "#163B2C";
        if (r >= 0.50) return "#275A44";
        if (r >= 0.30) return "#4A7D65";
        if (r >= 0.14) return "#7FA692";
        return "#BFD4C8";
      };

      window.PestiToxUsMap.renderUsStatesMap("atlas-choropleth", {
        getStyle(st) {
          const rec = byFips[st.fips];
          return { fill: ramp(rec?.high_tonnes || 0), interactive: Boolean(rec) };
        },
        onHover(evt, st) {
          const rec = byFips[st.fips];
          const stName = STATE.lang === "en" ? st.nameEn : `${st.nameZh} (${st.nameEn})`;
          if (rec) {
            showTip(
              evt,
              `<div style="font-weight:700; font-size:13px; margin-bottom:4px;">${esc(stName)} · ${clampedYr}</div>
               <div>${esc(aiName)}：<strong>${fmtNum(rec.low_tonnes, 1)} – ${fmtNum(rec.high_tonnes, 1)} t</strong> (${esc(rec.basis_unit)})</div>
               <div style="margin-top:3px;">${T(`覆盖 ${rec.county_count} 个县 · ${rec.seed_treatment_included_flag ? "含种子处理" : "2015 起剔除种子处理"}`, `${rec.county_count} counties`)}</div>`
            );
          } else {
            showTip(evt, `<div style="font-weight:700;">${esc(stName)} · ${clampedYr}</div><div>${T("该州当年无估算施用量记录", "No usage estimate recorded for this year")}</div>`);
          }
        },
        onLeave: hideTip,
        onClick() { if (STATE.justDragged) return; hideTip(); navigate("regions", { regionId: "US" }); },
      });

      legendStrip.innerHTML = `
        <div class="legend-chips">
          <span class="legend-chip"><i style="background:#163B2C;"></i>${T("极高强度", "Very High")}</span>
          <span class="legend-chip"><i style="background:#275A44;"></i>${T("高强度", "High")}</span>
          <span class="legend-chip"><i style="background:#4A7D65;"></i>${T("中等", "Moderate")}</span>
          <span class="legend-chip"><i style="background:#7FA692;"></i>${T("较低", "Low")}</span>
          <span class="legend-chip"><i style="background:#BFD4C8;"></i>${T("微量", "Minimal")}</span>
          <span class="legend-chip"><i style="background:#EAECE7;"></i>${T("无记录", "No Data")}</span>
        </div>
        <button type="button" class="btn-paper btn-sm" onclick="STATE.atlasUsageCountry='GLOBAL'; renderAtlas();">${T("← 返回全球总览", "← Back to Global")}</button>`;
    } else {
      window.PestiToxWorldMap.renderChoroplethMap("atlas-choropleth", {
        getStyle(poly) {
          if (poly.regionKey === "US") return { fill: color, interactive: true };
          return { fill: "#E7EAE4", interactive: false };
        },
        onHover(evt, poly) {
          const name = getPolyName(poly);
          if (poly.regionKey === "US") {
            showTip(
              evt,
              `<div style="font-weight:700; font-size:13px; margin-bottom:4px;">${esc(name)} · ${clampedYr}${year > 2019 ? T("（序列截至 2019）", " (latest 2019)") : ""}</div>
               <div>${esc(aiName)}：<strong>${fmtNum(yrRow.low_tonnes, 0)} – ${fmtNum(yrRow.high_tonnes, 0)} t</strong> (${esc(yrRow.basis_unit)})</div>
               <div style="margin-top:6px; padding-top:5px; border-top:1px solid rgba(255,255,255,0.2); color:#CBE0D3; font-weight:600;">${T("点击下钻至美国 48 州分州热图 →", "Click to drill down to US State Heatmap →")}</div>`
            );
          } else {
            showTip(
              evt,
              `<div style="font-weight:700; font-size:13px; margin-bottom:4px;">${esc(name)}</div>
               <div>${T("全球公开数据口径说明：FAOSTAT 与多数国家统计年鉴仅公布农药大类总量，未公开单一有效成分用量。", "Data boundary: FAOSTAT & most national yearbooks report class totals only, not single-AI tonnage.")}</div>`
            );
          }
        },
        onLeave: hideTip,
        onClick(poly) {
          if (STATE.justDragged) return;
          hideTip();
          if (poly.regionKey === "US") {
            STATE.atlasUsageCountry = "US";
            zoomMap("atlas", 0);
            renderAtlas();
          }
        },
      });

      legendStrip.innerHTML = `
        <div class="legend-chips">
          <span class="legend-chip"><i style="background:#1D4A38;"></i>${T("高强度（草甘膦 12–13 万吨/年）", "High (122–132k t/yr)")}</span>
          <span class="legend-chip"><i style="background:#54826B;"></i>${T("中等（毒死蜱 2–5 千吨/年）", "Moderate (2–5k t/yr)")}</span>
          <span class="legend-chip"><i style="background:#E7EAE4;"></i>${T("无公开单成分官方统计", "No public single-AI data")}</span>
        </div>
        <span>${T("在上方“国家视角”或点击地图上的美国板块可切换为美国分州热图", "Select US above or click the US on the map for the state-level heatmap")}</span>`;
    }

    detail.innerHTML = `
      <div class="grid-2">
        <div class="soft-card" style="padding:22px 24px;">
          <h3 class="font-editorial" style="margin:0 0 10px; font-size:19px;">${T("美国 2013–2019 年度用量区间（吨/年）", "US Annual Usage Range 2013–2019 (tonnes/yr)")}</h3>
          <div id="atlas-usage-line" class="chart-box"></div>
        </div>
        <div class="soft-card" style="padding:22px 24px;">
          <h3 class="font-editorial" style="margin:0 0 10px; font-size:19px;">${T("累计用量 Top 10 州（高值估算，吨）", "Top 10 US States (7-yr High Estimate, t)")}</h3>
          <div id="atlas-states-bar" class="chart-box"></div>
        </div>
      </div>`;
    renderUsageLineSvg("atlas-usage-line", usageAll, aiId === "AI_GLYPHOSATE" ? "#214234" : "#3C6E58");
    renderTopStatesSvg("atlas-states-bar", topStates, aiId === "AI_GLYPHOSATE" ? "#214234" : "#3C6E58");
  } else {
    const monSums = Client.getMonitoringSummary(aiId);
    const snaps = Client.getExternalSnapshots(aiId);
    const cnLits = Client.getLiteratureLibrary(aiId).filter((l) => l.topic_category.includes("China") || l.topic_category.includes("中国"));
    const maxDetRate = Math.max(0, ...monSums.map((m) => m.detect_rate_pct));
    const totalEu = snaps.reduce((acc, s) => acc + Number(s.total_records_reported || 0), 0);

    window.PestiToxWorldMap.renderChoroplethMap("atlas-choropleth", {
      getStyle(poly) {
        if (poly.regionKey === "US") return { fill: maxDetRate > 50 ? "#9C443C" : "#4E7F67", interactive: true };
        if (poly.regionKey === "EU_27" && snaps.length) return { fill: "#2E6278", interactive: true };
        if (poly.regionKey === "CN" && cnLits.length) return { fill: "#5C8772", interactive: true };
        return { fill: "#E4E7E1", interactive: false };
      },
      onHover(evt, poly) {
        const name = getPolyName(poly);
        if (poly.regionKey === "US") {
          const lines = monSums.map((m) => `${STATE.lang === "en" ? m.chem_name_en : m.chem_name_zh} (${m.state_code}): ${m.detect_rate_pct}% · Max ${m.max_detect_ug_l} µg/L`).join("<br/>");
          showTip(evt, `<div style="font-weight:700; font-size:13px; margin-bottom:4px;">${esc(name)} · WQP (2020–2024)</div><div>${lines}</div><div style="margin-top:6px; padding-top:5px; border-top:1px solid rgba(255,255,255,0.2); color:#CBE0D3; font-weight:600;">${T("点击进入美国独立国家档案 →", "Click to open US Profile →")}</div>`);
        } else if (poly.regionKey === "EU_27" && snaps.length) {
          showTip(evt, `<div style="font-weight:700; font-size:13px; margin-bottom:4px;">${esc(name)} · NORMAN EMPODAT</div><div>${T(`累计体量快照：${totalEu.toLocaleString("en-US")} 条监测记录（物理隔离）`, `External snapshot: ${totalEu.toLocaleString("en-US")} records (isolated)`)}</div><div style="margin-top:6px; padding-top:5px; border-top:1px solid rgba(255,255,255,0.2); color:#CBE0D3; font-weight:600;">${T("点击进入欧盟独立档案 →", "Click to open EU Profile →")}</div>`);
        } else if (poly.regionKey === "CN" && cnLits.length) {
          showTip(evt, `<div style="font-weight:700; font-size:13px; margin-bottom:4px;">${esc(name)} · ${T("区域实测文献", "Field Studies")}</div><div>${T(`已收录 ${cnLits.length} 篇中国河湖/水体/土壤实测文献（${aiName}）`, `${cnLits.length} curated Chinese watershed & soil studies (${aiName})`)}</div><div style="margin-top:6px; padding-top:5px; border-top:1px solid rgba(255,255,255,0.2); color:#CBE0D3; font-weight:600;">${T("点击进入中国独立档案 →", "Click to open China Profile →")}</div>`);
        } else {
          showTip(evt, `<div style="font-weight:700; font-size:13px; margin-bottom:4px;">${esc(name)}</div><div>${T("暂未接入该区域公开水体监测数据", "Regional water monitoring not yet ingested")}</div>`);
        }
      },
      onLeave: hideTip,
      onClick(poly) {
        if (STATE.justDragged) return;
        hideTip();
        if (hasDedicatedRegion(poly)) navigate("regions", { regionId: poly.regionKey });
      },
    });

    legendStrip.innerHTML = `
      <div class="legend-chips">
        <span class="legend-chip"><i style="background:#9C443C;"></i>${T("高频检出（>50%，美国 WQP）", "High detection (>50%, US WQP)")}</span>
        <span class="legend-chip"><i style="background:#4E7F67;"></i>${T("低检出高风险（美国 WQP）", "Low detection / high RQ (US WQP)")}</span>
        <span class="legend-chip"><i style="background:#2E6278;"></i>${T("欧洲大库体量快照（NORMAN）", "EU NORMAN snapshot")}</span>
        <span class="legend-chip"><i style="background:#5C8772;"></i>${T("区域实测文献覆盖（中国）", "Regional field literature (China)")}</span>
      </div>
      <span>${T("鼠标悬浮预览各区域监测概览，点击进入独立档案", "Hover any region to preview; click to open Profile")}</span>`;

    detail.innerHTML = `
      <div class="grid-2">
        <div class="soft-card" style="padding:22px 24px;">
          <h3 class="font-editorial" style="margin:0 0 12px; font-size:19px;">${T("美国 WQP 地表水清洗实测汇总", "US WQP Cleaned Surface-Water Summary")}</h3>
          <div class="table-wrap">
            <table class="sci-table">
              <thead><tr><th>${T("化学实体", "Entity")}</th><th>${T("州", "State")}</th><th>${T("总样本", "Total")}</th><th>${T("真阳性", "Detects")}</th><th>${T("检出率", "Rate")}</th><th>Max (µg/L)</th></tr></thead>
              <tbody>
                ${monSums.map((m) => `<tr><td><strong>${esc(STATE.lang === "en" ? m.chem_name_en : m.chem_name_zh)}</strong></td><td>${esc(m.state_code)}</td><td>${m.total_samples}</td><td>${m.true_detects}</td><td><strong>${m.detect_rate_pct}%</strong></td><td class="mono">${m.max_detect_ug_l}</td></tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
        <div class="soft-card" style="padding:22px 24px;">
          <h3 class="font-editorial" style="margin:0 0 12px; font-size:19px;">${T("欧洲 NORMAN EMPODAT 体量快照（物理隔离）", "EU NORMAN EMPODAT Snapshots (Isolated)")}</h3>
          ${snaps.map((s) => `
            <div style="padding:13px 15px; border-radius:12px; background:var(--surface-warm); border:1px solid var(--paper-line); margin-bottom:10px; font-size:12.5px;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                <strong>${esc(STATE.lang === "en" ? s.chem_name_en : s.chem_name_zh)}</strong>
                <span class="badge badge-forest">${Number(s.total_records_reported).toLocaleString("en-US")}</span>
              </div>
              <div style="color:var(--ink-body);">${esc(s.matrix_breakdown_summary)}</div>
              <div class="mono" style="font-size:11px; color:var(--ink-faint); margin-top:4px;">${esc(s.temporal_span)} · ${esc(s.snapshot_date)}</div>
            </div>`).join("")}
        </div>
      </div>`;
  }
}

/* ==================== 03 国家/地区独立档案 COUNTRY & REGION PROFILES ==================== */
function renderRegionCards() {
  const q = (document.getElementById("region-search-input")?.value || "").trim().toLowerCase();
  const all = Client.getCountryProfiles();
  const list = all.filter((r) => !q || `${r.name_zh} ${r.name_en} ${r.region_id} ${r.iso_code} ${r.regulator_zh}`.toLowerCase().includes(q));

  document.getElementById("region-quick-tabs").innerHTML = all
    .map((r) => `<button type="button" class="pill-tab ${r.region_id === STATE.selectedRegionId ? "active" : ""}" onclick="selectRegion('${r.region_id}')">${esc(STATE.lang === "en" ? r.name_en : r.name_zh)}</button>`)
    .join("");

  document.getElementById("region-cards-grid").innerHTML = list.length
    ? list
        .map(
          (r) => `
        <div class="soft-card soft-card-hover region-card ${r.region_id === STATE.selectedRegionId ? "active" : ""}" onclick="selectRegion('${r.region_id}')">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <span class="badge ${r.region_id === STATE.selectedRegionId ? "badge-solid-forest" : "badge-forest"} mono">${esc(r.iso_code)}</span>
            <span style="font-size:11px; color:var(--ink-faint);">${esc(r.level)}</span>
          </div>
          <div class="font-editorial" style="font-size:21px; color:var(--ink);">${esc(STATE.lang === "en" ? r.name_en : r.name_zh)}</div>
          <div style="font-size:11.5px; color:var(--ink-muted); margin:4px 0 12px;">${esc(STATE.lang === "en" ? r.regulator_en : r.regulator_zh)}</div>
          <div style="display:flex; flex-wrap:wrap; gap:6px;">
            <span class="badge badge-warm">${T("监管", "Reg")} ${r.reg_event_count}</span>
            <span class="badge badge-warm">${T("基准", "EQS")} ${r.benchmark_count}</span>
            ${r.wqp_total_samples ? `<span class="badge badge-forest">WQP ${r.wqp_total_samples}</span>` : ""}
            ${r.norman_total_records ? `<span class="badge badge-info">NORMAN ${(r.norman_total_records / 1000).toFixed(1)}k</span>` : ""}
            ${r.regional_lit_count ? `<span class="badge badge-forest">${T("文献", "Lit")} ${r.regional_lit_count}</span>` : ""}
          </div>
        </div>`
        )
        .join("")
    : `<div class="notice notice-amber" style="grid-column:1/-1;">${T("未找到匹配的国家或地区档案。", "No matching country or region found.")}</div>`;
}

function selectRegion(regionId) {
  STATE.selectedRegionId = regionId;
  STATE.regionActiveAi = null; // 切换国家时默认回到该国宏观概览 + 操作提示
  STATE.regionCompareAis.clear();
  STATE.regionFilterClass = "";
  STATE.regionFilterFamily = "";
  STATE.regionFilterSearch = "";
  renderRegionCards();
  renderRegionDetail(regionId);
  if (STATE.page === "regions") syncUrlHash();
}

function toggleRegionCompareAi(aiId, checked) {
  if (checked) STATE.regionCompareAis.add(aiId);
  else STATE.regionCompareAis.delete(aiId);
  renderRegionDetail(STATE.selectedRegionId);
}

function selectRegionSingleAi(aiId) {
  STATE.regionActiveAi = STATE.regionActiveAi === aiId ? null : aiId;
  STATE.regionCompareAis.clear();
  renderRegionDetail(STATE.selectedRegionId);
}

function renderRegionDetail(regionId) {
  const rg = Client.getCountryProfileById(regionId) || Client.getCountryProfiles()[0];
  if (!rg) return;

  const links = rg.pesticide_links || [];
  const allClasses = [...new Set(links.map((p) => p.pesticide_classes).filter(Boolean))];
  const allFamilies = [...new Set(links.map((p) => p.chemical_family).filter(Boolean))];

  const filteredLinks = links.filter((p) => {
    if (STATE.regionFilterClass && p.pesticide_classes !== STATE.regionFilterClass) return false;
    if (STATE.regionFilterFamily && p.chemical_family !== STATE.regionFilterFamily) return false;
    if (STATE.regionFilterSearch) {
      const q = STATE.regionFilterSearch.toLowerCase();
      if (!`${p.ai_name_zh} ${p.ai_name_en} ${p.chemical_family || ""} ${p.pesticide_classes || ""}`.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const isMultiCompare = STATE.regionCompareAis.size >= 2;
  const activeAiObj = !isMultiCompare && STATE.regionActiveAi ? links.find((p) => p.ai_id === STATE.regionActiveAi) : null;

  // 右侧工作区内容：3 种状态（多药对比 / 单药聚焦 / 默认宏观概览+引导）
  let rightHtml = "";

  if (isMultiCompare) {
    const picked = links.filter((p) => STATE.regionCompareAis.has(p.ai_id));
    rightHtml = `
      <div class="soft-card" style="padding:24px 26px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
          <div>
            <div class="kicker">INTRA-COUNTRY COMPARISON</div>
            <h3 class="font-editorial" style="margin:4px 0 0; font-size:22px;">${esc(STATE.lang === "en" ? rg.name_en : rg.name_zh)} · ${T(`多农药横向对比（已选 ${picked.length} 种）`, `Multi-Pesticide Comparison (${picked.length} selected)`)}</h3>
          </div>
          <button type="button" class="btn-paper btn-sm" onclick="STATE.regionCompareAis.clear(); renderRegionDetail('${rg.region_id}');">${T("返回国家宏观概览", "Back to Overview")}</button>
        </div>
        <div class="table-wrap">
          <table class="sci-table">
            <thead>
              <tr>
                <th>${T("农药名称", "Pesticide")}</th>
                <th>${T("用途 / 化学家族", "Class / Family")}</th>
                <th>${T("该国现行状态", "Latest Status")}</th>
                <th>${T("监管记录", "Reg Events")}</th>
                <th>${T("风险基准", "Benchmarks")}</th>
                <th>${T("2019 用量 / 监测", "Usage / Monitoring")}</th>
                <th>${T("全局药档", "Profile")}</th>
              </tr>
            </thead>
            <tbody>
              ${picked
                .map((p) => {
                  const [bCls, stLbl] = p.latest_status_category ? regStatusInfo(p.latest_status_category) : ["badge-warm", T("无单列事件", "Unlisted")];
                  const monInfo = p.usage_2019_high_tonnes
                    ? `${fmtNum(p.usage_2019_high_tonnes, 0)} t · WQP ${p.wqp_samples}`
                    : p.norman_records
                      ? `NORMAN ${p.norman_records.toLocaleString("en-US")}`
                      : p.regional_lit_count
                        ? `${T("区域文献", "Studies")} ${p.regional_lit_count}`
                        : "—";
                  return `
                  <tr>
                    <td><strong>${esc(STATE.lang === "en" ? p.ai_name_en : p.ai_name_zh)}</strong><div class="mono" style="font-size:11px; color:var(--ink-muted);">${esc(p.moa_code || "")}</div></td>
                    <td style="font-size:12px;">${esc(classLabel(p.pesticide_classes))}<div style="color:var(--ink-muted);">${esc(familyLabel(p.chemical_family))}</div></td>
                    <td><span class="badge ${bCls}">${esc(stLbl)}</span></td>
                    <td>${p.reg_count}</td>
                    <td>${p.benchmark_count}</td>
                    <td class="mono" style="font-size:12px;">${esc(monInfo)}</td>
                    <td><button type="button" class="btn-paper btn-sm" onclick="navigate('profile', {aiId:'${p.ai_id}'})">${T("药档 →", "Open →")}</button></td>
                  </tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      </div>`;
  } else if (activeAiObj) {
    const regs = Client.getRegulatoryTimeline(activeAiObj.ai_id).filter((r) => rg.reg_event_ids.includes(r.reg_event_id));
    const bms = Client.getRiskBenchmarks().filter((b) => b.ai_id === activeAiObj.ai_id && rg.benchmark_ids.includes(b.benchmark_id));
    const lits = Client.getLiteratureLibrary(activeAiObj.ai_id).filter((l) => rg.lit_ids.includes(l.lit_id));
    const [bCls, stLbl] = activeAiObj.latest_status_category ? regStatusInfo(activeAiObj.latest_status_category) : ["badge-warm", T("无单列事件", "Unlisted")];

    rightHtml = `
      <div class="soft-card" style="padding:24px 26px; margin-bottom:18px;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:12px; padding-bottom:14px; border-bottom:1px solid var(--paper-line);">
          <div>
            <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
              <span class="badge badge-solid-forest">${esc(STATE.lang === "en" ? rg.name_en : rg.name_zh)}</span>
              <span class="badge ${bCls}">${esc(stLbl)}</span>
              <span class="badge badge-warm">${esc(activeAiObj.chemical_family || "")}</span>
            </div>
            <h3 class="font-editorial" style="margin:0; font-size:24px;">${esc(activeAiObj.ai_name_zh)} <em style="color:var(--forest-mid); font-weight:400;">${esc(activeAiObj.ai_name_en)}</em></h3>
          </div>
          <div style="display:flex; gap:8px;">
            <button type="button" class="btn-forest btn-sm" onclick="navigate('profile', {aiId:'${activeAiObj.ai_id}'})">${T("进入全球农药档案 →", "Global Pesticide Profile →")}</button>
            <button type="button" class="btn-paper btn-sm" onclick="STATE.regionActiveAi=null; renderRegionDetail('${rg.region_id}');">${T("返回宏观概览", "Overview")}</button>
          </div>
        </div>

        <div class="grid-2" style="margin-top:16px;">
          <div>
            <h4 class="font-editorial" style="margin:0 0 10px; font-size:17px;">${T(`该国监管历程（${regs.length} 条）`, `Regulatory Timeline (${regs.length})`)}</h4>
            ${
              regs.length
                ? regs
                    .map((r) => {
                      const [rc, rl] = regStatusInfo(r.status_category);
                      return `<div style="padding:11px 13px; border-radius:11px; background:var(--surface-warm); border:1px solid var(--paper-line); margin-bottom:8px;">
                        <div style="display:flex; justify-content:space-between; gap:6px; margin-bottom:4px;"><span class="badge ${rc}">${esc(rl)}</span><span class="mono" style="color:var(--ink-muted);">${esc(r.event_date)}</span></div>
                        <div style="font-size:12.5px; color:var(--ink);">${esc(r.event_summary)}</div>
                        <div class="mono" style="font-size:11px; color:var(--ink-faint); margin-top:3px;">${esc(r.legal_citation)}</div>
                      </div>`;
                    })
                    .join("")
                : `<div class="notice notice-forest">${T("该法域下暂无此农药的单列监管变迁。", "No standalone regulatory events for this pesticide here.")}</div>`
            }
          </div>

          <div>
            <h4 class="font-editorial" style="margin:0 0 10px; font-size:17px;">${bms.length ? T(`风险基准（${bms.length} 条）`, `Risk Benchmarks (${bms.length})`) : T(`区域实测与里程碑文献（${lits.length} 篇）`, `Regional Studies (${lits.length})`)}</h4>
            ${
              bms.length
                ? `<div class="table-wrap"><table class="sci-table">
                    <thead><tr><th class="left">${T("基准", "Benchmark")}</th><th>${T("保护目标", "Target")}</th><th>µg/L</th></tr></thead>
                    <tbody>${bms.map((b) => `<tr><td class="left" style="font-size:12px;">${esc(b.benchmark_name)}</td><td>${targetBadge(b.protection_target)}</td><td class="mono"><strong>${b.value_ug_l}</strong></td></tr>`).join("")}</tbody>
                  </table></div>`
                : lits
                    .slice(0, 6)
                    .map((l) => `<div style="padding:9px 12px; border-radius:10px; background:var(--surface-warm); border:1px solid var(--paper-line); margin-bottom:8px; font-size:12px;"><div style="font-weight:600;">${esc(l.title)}</div><div style="color:var(--ink-muted);">${esc(l.authors_short || "")} (${esc(l.pub_date || "")}) ${l.doi ? `· <a class="mono" href="https://doi.org/${esc(l.doi)}" target="_blank">DOI ↗</a>` : ""}</div></div>`)
                    .join("") || `<div class="notice notice-forest">${T("暂无单列基准或区域文献。", "No regional benchmarks or studies.")}</div>`
            }
          </div>
        </div>
      </div>`;
  } else {
    // 默认：国家宏观概览 + 操作提示
    rightHtml = `
      <div class="soft-card" style="padding:26px 28px;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:14px; padding-bottom:18px; border-bottom:1px solid var(--paper-line);">
          <div style="max-width:720px;">
            <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
              <span class="badge badge-solid-forest mono">${esc(rg.iso_code)}</span>
              <span class="badge badge-warm">${esc(STATE.lang === "en" ? rg.regulator_en : rg.regulator_zh)}</span>
            </div>
            <h2 class="font-editorial" style="margin:0; font-size:28px;">${esc(STATE.lang === "en" ? rg.name_en : rg.name_zh)}</h2>
            <p style="font-size:13.5px; color:var(--ink-body); margin:8px 0 0;">${esc(STATE.lang === "en" ? rg.summary_en : rg.summary_zh)}</p>
          </div>
          <button type="button" class="btn-forest btn-sm" onclick="navigate('atlas', {layer:'${rg.region_id === "US" ? "usage" : "reg"}'})">${T("在地图中查看 →", "Open on Atlas →")}</button>
        </div>

        <div class="grid-4" style="margin:18px 0; text-align:center;">
          <div style="padding:14px; border-radius:14px; background:var(--surface-warm);"><div class="font-editorial" style="font-size:26px;">${links.length}</div><div style="font-size:11.5px; color:var(--ink-muted);">${T("已建档农药品种", "Indexed Pesticides")}</div></div>
          <div style="padding:14px; border-radius:14px; background:var(--surface-warm);"><div class="font-editorial" style="font-size:26px;">${rg.reg_event_count}</div><div style="font-size:11.5px; color:var(--ink-muted);">${T("监管演变事件", "Regulatory Events")}</div></div>
          <div style="padding:14px; border-radius:14px; background:var(--surface-warm);"><div class="font-editorial" style="font-size:26px;">${rg.benchmark_count}</div><div style="font-size:11.5px; color:var(--ink-muted);">${T("环境风险基准", "Risk Benchmarks")}</div></div>
          <div style="padding:14px; border-radius:14px; background:var(--forest-soft);"><div class="font-editorial" style="font-size:26px; color:var(--forest);">${rg.wqp_total_samples || (rg.norman_total_records ? (rg.norman_total_records / 1000).toFixed(1) + "k" : rg.regional_lit_count)}</div><div style="font-size:11.5px; color:var(--forest);">${rg.wqp_total_samples ? T("WQP 实测水样", "WQP Samples") : rg.norman_total_records ? "NORMAN" : T("区域实测文献", "Regional Papers")}</div></div>
        </div>

        <div class="notice notice-forest" style="margin:0;">
          <strong>${T("操作提示：", "How to explore:")}</strong>
          ${T("请在左侧分类目录中按「用途大类 / 化学家族」筛选，<strong>点击任意单一农药</strong>展开其在本国的监管、基准与实测详情；或<strong>勾选 2 种及以上农药</strong>直接在本国视角下进行横向对比。", "Filter by class or chemical family on the left. Click any pesticide to inspect its jurisdiction-specific evidence, or check 2+ pesticides to compare them side by side.")}
        </div>
      </div>`;
  }

  document.getElementById("region-detail-container").innerHTML = `
    <div class="region-workspace">
      <aside class="soft-card region-sidebar">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <strong style="font-size:13.5px; color:var(--ink);">${T("本国农药分类目录", "Pesticide Directory")}</strong>
          <span class="badge badge-forest">${filteredLinks.length} / ${links.length}</span>
        </div>

        <div class="filter-group">
          <input type="text" class="field-input" value="${esc(STATE.regionFilterSearch)}" placeholder="${T("检索农药或化学家族...", "Search pesticide or family...")}" oninput="STATE.regionFilterSearch=this.value; renderRegionDetail('${rg.region_id}');" />
        </div>
        <div class="filter-group">
          <label>${T("用途大类", "Pesticide Class")}</label>
          <select class="field-select" onchange="STATE.regionFilterClass=this.value; renderRegionDetail('${rg.region_id}');">
            <option value="">${T("全部用途", "All Classes")}</option>
            ${allClasses.map((c) => `<option value="${esc(c)}" ${STATE.regionFilterClass === c ? "selected" : ""}>${esc(classLabel(c))}</option>`).join("")}
          </select>
        </div>
        <div class="filter-group">
          <label>${T("化学家族", "Chemical Family")}</label>
          <select class="field-select" onchange="STATE.regionFilterFamily=this.value; renderRegionDetail('${rg.region_id}');">
            <option value="">${T("全部家族", "All Families")}</option>
            ${allFamilies.map((f) => `<option value="${esc(f)}" ${STATE.regionFilterFamily === f ? "selected" : ""}>${esc(familyLabel(f))}</option>`).join("")}
          </select>
        </div>

        <div class="region-pest-list">
          ${filteredLinks
            .map((p) => {
              const [, stLbl, dotColor] = p.latest_status_category ? regStatusInfo(p.latest_status_category) : ["", T("无单列", "Unlisted"), "#9AA9A0"];
              const isAct = STATE.regionActiveAi === p.ai_id && !isMultiCompare;
              const isChk = STATE.regionCompareAis.has(p.ai_id);
              return `
              <div class="region-pest-row ${isAct ? "active" : ""}" onclick="selectRegionSingleAi('${p.ai_id}')">
                <input type="checkbox" ${isChk ? "checked" : ""} aria-label="${T("勾选对比", "Select to compare")}" onclick="event.stopPropagation()" onchange="toggleRegionCompareAi('${p.ai_id}', this.checked)" />
                <span class="status-dot" style="background:${dotColor};" title="${esc(stLbl)}"></span>
                <div style="flex:1; min-width:0;">
                  <div style="font-size:13px; font-weight:600; color:var(--ink);">${esc(STATE.lang === "en" ? p.ai_name_en : p.ai_name_zh)}</div>
                  <div style="font-size:11px; color:var(--ink-muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(familyLabel(p.chemical_family || p.pesticide_classes))} · ${esc(stLbl)}</div>
                </div>
              </div>`;
            })
            .join("")}
        </div>
        ${
          STATE.regionCompareAis.size === 1
            ? `<div style="font-size:11px; color:var(--amber); margin-top:8px;">${T("已勾选 1 种，再勾选 1 种即可启动同国多药对比", "Check 1 more pesticide to start comparison")}</div>`
            : ""
        }
      </aside>
      <div>${rightHtml}</div>
    </div>`;
}

/* ==================== 04 农药档案 PESTICIDE PROFILE ==================== */
function setProfileTab(tab) {
  STATE.profileTab = tab;
  document.querySelectorAll("#profile-subtabs .pill-tab").forEach((b) => b.classList.toggle("active", b.dataset.ptab === tab));
  safeRender(renderProfilePane, "profile-pane-container");
  if (STATE.page === "profile") syncUrlHash();
}

function renderProfile() {
  const allAi = Client.getActiveIngredients();
  const ai = allAi.find((x) => x.ai_id === STATE.profileAi) || allAi[0];
  STATE.profileAi = ai.ai_id;

  const chems = Client.getChemicalEntities(ai.ai_id);
  const mainChem = chems.find((c) => c.entity_role.startsWith("parent")) || chems[0];

  document.getElementById("profile-mol-box").innerHTML = getMolSvg(ai.ai_id, 84);
  document.getElementById("profile-badges").innerHTML = `
    <span class="badge badge-forest mono">CAS ${esc(mainChem?.casrn)}</span>
    <span class="badge badge-warm">${esc(ai.moa_committee)} ${esc(ai.moa_group_code)} · ${esc(classLabel(ai.pesticide_classes))}</span>`;
  document.getElementById("profile-title").innerHTML =
    STATE.lang === "en"
      ? `${esc(ai.common_name_en)}`
      : `${esc(ai.common_name_zh)} <em style="color:var(--forest-mid); font-weight:400;">${esc(ai.common_name_en)}</em>`;
  document.getElementById("profile-chem-line").innerHTML = `${esc(mainChem?.molecular_formula)} · MW ${fmtNum(mainChem?.molecular_weight, 2)} g/mol · InChIKey ${esc(mainChem?.inchikey)} <button type="button" class="btn-paper btn-sm" style="padding:2px 8px; font-size:11px; margin-left:6px;" onclick="copyText('${esc(mainChem?.inchikey)}', this)">${T("复制", "Copy")}</button>`;

  document.getElementById("profile-ai-switcher").innerHTML = allAi
    .map((item) => `<button type="button" class="pill-tab ${item.ai_id === ai.ai_id ? "active" : ""}" onclick="STATE.profileAi='${item.ai_id}'; renderProfile(); syncUrlHash();">${esc(STATE.lang === "en" ? item.common_name_en : `${item.common_name_zh} (${item.common_name_en})`)}</button>`)
    .join("");

  document.querySelectorAll("#profile-subtabs .pill-tab").forEach((b) => b.classList.toggle("active", b.dataset.ptab === STATE.profileTab));
  renderProfilePane();
}

function renderProfilePane() {
  const aiId = STATE.profileAi;
  const pane = document.getElementById("profile-pane-container");

  if (STATE.profileTab === "family") {
    const chems = Client.getChemicalEntities(aiId);
    const forms = Client.getFormulations(aiId);
    pane.innerHTML = `
      <div class="grid-3" style="margin-bottom:20px;">
        ${chems
          .map(
            (c) => `
          <div class="soft-card" style="padding:20px 22px; ${c.entity_role.startsWith("parent") ? "border-top:4px solid var(--forest);" : ""}">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
              ${roleBadge(c.entity_role)}
              <span class="mono" style="color:var(--ink-muted);">${esc(c.casrn)}</span>
            </div>
            <div class="font-editorial" style="font-size:19px; color:var(--ink); margin-bottom:4px;">${esc(STATE.lang === "en" ? c.name_en : c.name_zh)}</div>
            <div style="font-size:12px; color:var(--ink-muted); margin-bottom:10px;">${esc(STATE.lang === "en" ? c.name_zh : c.name_en)}</div>
            <div style="font-size:12px; color:var(--ink-body); margin-bottom:10px;">
              ${c.acid_equivalent_factor ? `${T("酸当量折算系数 (a.e.)", "Acid Equivalent Factor (a.e.)")}：<strong>${c.acid_equivalent_factor}</strong><br/>` : ""}
              ${c.molecular_formula ? `${T("分子式", "Formula")}：<span class="mono">${esc(c.molecular_formula)}</span> · MW ${fmtNum(c.molecular_weight, 2)}` : T("商业混合物（无单一分子式）", "Commercial mixture")}
              ${
                c.non_pesticide_source_flag
                  ? `<div style="margin-top:6px;"><span class="badge badge-amber">⚠ ${
                      c.chem_id === "CHEM_1066_51_9" || c.entity_role === "metabolite"
                        ? T("含非农药来源（如膦酸盐洗涤剂降解）", "Non-pesticide sources (e.g., phosphonate detergents)")
                        : c.entity_role === "coformulant"
                          ? T("含非农药工业用途（通用表面活性剂）", "Non-pesticide industrial uses (general surfactant)")
                          : T("存在非农药来源", "Non-pesticide sources exist")
                    }</span></div>`
                  : ""
              }
            </div>
            <div class="mono" style="padding-top:10px; border-top:1px solid var(--paper-line); font-size:11px; color:var(--ink-faint);">
              ${c.pubchem_cid ? `PubChem CID ${c.pubchem_cid}` : "Mixture"}${c.dtxsid ? ` · ${c.dtxsid}` : ""}
            </div>
          </div>`
          )
          .join("")}
      </div>

      <div class="soft-card" style="padding:22px 24px;">
        <h3 class="font-editorial" style="margin:0 0 6px; font-size:20px;">${T("商业制剂与助剂档案（R2：原药与商业制剂毒性强制隔离）", "Commercial Formulations & Coformulants (R2 Isolation)")}</h3>
        <div style="font-size:12px; color:var(--ink-muted); margin-bottom:14px;">${T("官方登记库将完整助剂比例列为商业机密（CBI），生态毒理评估严禁将商业制剂混入纯原药", "Exact coformulant ratios are CBI-protected; formulation toxicity is strictly separated from technical grade.")}</div>
        <div class="grid-2">
          ${forms
            .map(
              (f) => `
            <div style="padding:16px 18px; border-radius:14px; background:var(--rust-bg); border:1px solid #EBCACA;">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
                <strong style="color:var(--ink);">${esc(f.formulation_name)}</strong>
                <div><span class="badge badge-warm">${esc(f.formulation_type)}</span> ${f.cbi_protected_flag ? `<span class="badge badge-amber">CBI</span>` : ""}</div>
              </div>
              <div style="font-size:12.5px; color:var(--ink-body); margin-bottom:6px;"><strong>${T("已知助剂：", "Known Coformulants: ")}</strong>${esc(f.known_coformulants)}</div>
              <div style="font-size:12.5px; color:var(--rust);"><strong>${T("毒性放大警示：", "Toxicity Amplification: ")}</strong>${esc(f.toxicity_amplification_note)}</div>
            </div>`
            )
            .join("")}
        </div>
      </div>`;
  } else if (STATE.profileTab === "physico") {
    const rows = Client.getPhysicochemFate(aiId);
    pane.innerHTML = `
      <div class="soft-card" style="padding:22px 24px;">
        <div style="font-size:12.5px; color:var(--ink-muted); margin-bottom:14px;">${T("遵循铁律 R3：实验测定值、模型计算值（如 XLogP3）与监管代表值严格分列呈现", "Rule R3: Experimental, predicted, and regulatory values are strictly separated")}</div>
        <div class="table-wrap">
          <table class="sci-table">
            <thead>
              <tr><th>${T("属性大类", "Category")}</th><th class="left">${T("参数名称", "Parameter")}</th><th>${T("数值与单位", "Value & Unit")}</th><th>${T("口径类型", "Value Type")}</th><th class="left">${T("测定条件与上下文", "Conditions")}</th><th>${T("参考来源", "Reference")}</th></tr>
            </thead>
            <tbody>
              ${rows
                .map((p) => {
                  const vt = {
                    experimental: ["badge-forest", T("实验测定值", "Experimental")],
                    predicted: ["badge-amber", T("模型计算值", "Predicted")],
                    regulatory_representative: ["badge-info", T("监管代表值", "Regulatory")],
                  }[p.value_type] || ["badge-warm", p.value_type];
                  return `
                  <tr>
                    <td><span class="badge badge-warm">${esc(propCatLabel(p.property_category))}</span></td>
                    <td class="left"><strong>${esc(p.property_name)}</strong></td>
                    <td class="mono"><strong>${esc(p.value_text)}</strong> ${esc(p.unit)}</td>
                    <td><span class="badge ${vt[0]}">${vt[1]}</span></td>
                    <td class="left" style="font-size:12px;">${esc(p.experimental_conditions)}</td>
                    <td style="font-size:12px;">${esc(p.source_reference)}</td>
                  </tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      </div>`;
  } else if (STATE.profileTab === "reg") {
    const regs = Client.getRegulatoryTimeline(aiId);
    pane.innerHTML = `
      <div class="soft-card" style="padding:24px 26px;">
        <div style="font-size:12.5px; color:var(--ink-muted); margin-bottom:16px;">${T("点击任意法域徽章可直达该国家/地区独立档案", "Click any jurisdiction badge to open its Country/Region Profile")}</div>
        <div style="display:flex; flex-direction:column; gap:12px;">
          ${regs
            .map((r) => {
              const [bCls, statusLbl] = regStatusInfo(r.status_category);
              const rgId = mapJurisdictionToRegionId(r.jurisdiction_name, r.location_id);
              return `
              <div style="padding:15px 18px; border-radius:14px; background:${r.is_current_flag ? "var(--forest-soft)" : "var(--surface-warm)"}; border:1px solid ${r.is_current_flag ? "#C3D8CB" : "var(--paper-line)"};">
                <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
                  <div>
                    <button type="button" class="badge badge-solid-forest" style="border:none; cursor:pointer;" onclick="navigate('regions', {regionId:'${rgId}'})">${esc(r.jurisdiction_name)} ↗</button>
                    <strong class="mono" style="margin-left:8px;">${esc(r.event_date)}</strong>
                    ${r.effective_date ? `<span style="font-size:12px; color:var(--ink-muted);">（${T("生效", "Effective")}: ${esc(r.effective_date)}）</span>` : ""}
                  </div>
                  <div>
                    <span class="badge ${bCls}">${esc(statusLbl)}</span>
                    ${r.is_current_flag ? `<span class="badge badge-forest">${T("现行有效", "Current")}</span>` : ""}
                  </div>
                </div>
                <div style="font-size:13.5px; color:var(--ink); margin-bottom:4px;">${esc(r.event_summary)}</div>
                <div style="font-size:12px; color:var(--ink-muted);">
                  ${T("法规文号", "Citation")}：<span class="mono">${esc(r.legal_citation)}</span>${r.scope_and_exemptions ? ` · ${esc(r.scope_and_exemptions)}` : ""}
                </div>
              </div>`;
            })
            .join("")}
        </div>
      </div>`;
  } else if (STATE.profileTab === "mon") {
    const usageAll = Client.getUsageAnnual(aiId);
    const monSums = Client.getMonitoringSummary(aiId);
    monSums.forEach((ms) => {
      const key = `${ms.chem_id}|${ms.state_code}`;
      if (!STATE.selectedBenchmarkByKey[key]) {
        const bms = Client.getRiskBenchmarks(ms.chem_id);
        if (bms.length) STATE.selectedBenchmarkByKey[key] = bms[0].benchmark_id;
      }
    });

    pane.innerHTML = `
      <div class="soft-card" style="padding:22px 24px; margin-bottom:20px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
          <div>
            <h3 class="font-editorial" style="margin:0; font-size:20px;">${T("美国县级农业用量趋势（USGS PNSP 2013–2019）", "US County Agricultural Usage (USGS PNSP 2013–2019)")}</h3>
            <div style="font-size:12px; color:var(--ink-muted);">${T("显示 EPest-low 至 EPest-high 估算区间，虚线标注 2015 年起剔除种子处理口径断层", "EPest-low to EPest-high range with 2015 seed-treatment discontinuity marked")}</div>
          </div>
          <span class="badge badge-forest">${esc(usageAll[0]?.basis_unit)}</span>
        </div>
        <div id="prof-usage-svg" class="chart-box"></div>
      </div>

      <div class="soft-card" style="padding:22px 24px;">
        <h3 class="font-editorial" style="margin:0 0 4px; font-size:20px;">${T("WQP 地表水监测与多标准风险商（RQ）实时切换", "WQP Surface-Water Monitoring & Live Multi-Benchmark RQ")}</h3>
        <div style="font-size:12px; color:var(--ink-muted); margin-bottom:16px;">${T("点击不同监管基准按钮，实时基于库内真阳性实测点位重算超标数、超标率与阈值红线", "Click benchmark buttons to recalculate exceedance rates and Max RQ live")}</div>
        <div id="prof-rq-panels"></div>
      </div>`;

    renderUsageLineSvg("prof-usage-svg", usageAll, aiId === "AI_GLYPHOSATE" ? "#3C6E58" : "#214234");
    renderProfileRqPanels(monSums);
  } else if (STATE.profileTab === "tox") {
    const mechs = Client.getMechanismsAop(aiId);
    const lits = Client.getLiteratureLibrary(aiId);
    const extrs = Client.getLitExtracted(aiId);
    const topicCounts = {};
    lits.forEach((l) => (topicCounts[l.topic_category] = (topicCounts[l.topic_category] || 0) + 1));

    pane.innerHTML = `
      <div class="grid-2" style="margin-bottom:20px;">
        <div class="soft-card" style="padding:22px 24px;">
          <div class="kicker">AOP & MOLECULAR MECHANISMS</div>
          <h3 class="font-editorial" style="margin:6px 0 12px; font-size:20px;">${T(`作用机制与 AOP 路径（${mechs.length} 条）`, `Mechanisms & AOP Pathways (${mechs.length})`)}</h3>
          ${mechs
            .map(
              (m) => `
            <div style="padding:12px 14px; border-radius:12px; background:var(--surface-warm); border:1px solid var(--paper-line); margin-bottom:10px;">
              <div style="display:flex; justify-content:space-between; gap:8px; margin-bottom:4px;">
                <strong style="font-size:13px;">${esc(m.title)}</strong>
                <span class="badge badge-forest">${esc(m.pathway_or_aop_id || mechTypeLabel(m.mechanism_type))}</span>
              </div>
              <div style="font-size:12px; color:var(--ink-body);">${esc(m.mie_ke_ao_summary)}</div>
              <div style="font-size:11px; color:var(--ink-faint); margin-top:4px;">${esc(m.oecd_endorsement_status || "Non-AOP")} · ${esc(m.evidence_grade)}</div>
            </div>`
            )
            .join("")}
        </div>

        <div class="soft-card" style="padding:22px 24px;">
          <div class="kicker">CURATED LITERATURE & EXTRACTED DATA</div>
          <h3 class="font-editorial" style="margin:6px 0 12px; font-size:20px;">${T(`前沿专题文献（${lits.length} 篇）与提取池（${extrs.length} 条）`, `Curated Papers (${lits.length}) & Extracts (${extrs.length})`)}</h3>
          <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:16px;">
            ${Object.entries(topicCounts).map(([k, v]) => `<span class="badge badge-warm" style="padding:5px 11px;">${esc(k)} (${v})</span>`).join("")}
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" class="btn-forest btn-sm" onclick="navigate('database', {dcTab:'lit-data'}); document.getElementById('f-ai').value='${aiId}'; renderDcLitTable();">${T("去 Data Center 检索提取数据 →", "Open Data Center Extracts →")}</button>
            <button type="button" class="btn-paper btn-sm" onclick="navigate('resources', {resTab:'library'}); document.getElementById('res-f-ai').value='${aiId}'; renderResourceLibrary();">${T(`查看全部 ${lits.length} 篇文献 →`, `View All ${lits.length} Papers →`)}</button>
          </div>
        </div>
      </div>`;
  }
}

function renderProfileRqPanels(monSums) {
  const container = document.getElementById("prof-rq-panels");
  container.innerHTML = monSums
    .map((ms) => {
      const key = `${ms.chem_id}|${ms.state_code}`;
      const bms = Client.getRiskBenchmarks(ms.chem_id);
      const selectedId = STATE.selectedBenchmarkByKey[key] || bms[0]?.benchmark_id;
      const bm = bms.find((b) => b.benchmark_id === selectedId) || bms[0];
      const bval = bm ? Number(bm.value_ug_l) : 1;
      const vals = ms.detect_values_ug_l || [];
      const exceedCnt = vals.filter((v) => v > bval).length;
      const exceedAllPct = ms.total_samples ? ((exceedCnt * 100) / ms.total_samples).toFixed(2) : "0.00";
      const maxRq = ms.max_detect_ug_l ? ms.max_detect_ug_l / bval : 0;
      const rqCls = maxRq >= 10 ? "badge-rust" : maxRq >= 1 ? "badge-amber" : "badge-forest";
      const chartId = `rq-dot-${ms.chem_id}-${ms.state_code}`;

      return `
      <div style="border:1px solid var(--paper-line); border-radius:16px; padding:16px 18px; margin-bottom:16px; background:var(--surface-warm);">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:10px;">
          <div>
            <strong style="font-size:14.5px; color:var(--ink);">${esc(STATE.lang === "en" ? ms.chem_name_en : ms.chem_name_zh)} · ${esc(ms.state_code)} (WQP 2020–2024)</strong>
            <div style="font-size:12px; color:var(--ink-muted);">
              ${T(`总样本 ${ms.total_samples} 份 · 真阳性 ${ms.true_detects} 份（${ms.detect_rate_pct}%）· 最高 ${ms.max_detect_ug_l} µg/L`, `Total ${ms.total_samples} · Detects ${ms.true_detects} (${ms.detect_rate_pct}%) · Max ${ms.max_detect_ug_l} µg/L`)}
            </div>
          </div>
          <span class="badge ${rqCls}" style="font-size:13px; padding:5px 12px;">Max RQ = ${fmtNum(maxRq, 2)}</span>
        </div>

        <div class="pill-tabs" style="margin-bottom:12px;">
          ${bms
            .map(
              (b) => `
            <button type="button" class="pill-tab ${b.benchmark_id === selectedId ? "active" : ""}" style="font-size:11.8px; padding:5px 12px;"
              onclick="STATE.selectedBenchmarkByKey['${key}']='${b.benchmark_id}'; renderProfileRqPanels(Client.getMonitoringSummary(STATE.profileAi));">
              ${esc(b.authority.includes("EU") ? "EU" : "EPA")} · ${esc(b.benchmark_name.replace(/EU WFD |Aquatic Life Benchmark /g, "").slice(0, 32))} (${b.value_ug_l} µg/L)
            </button>`
            )
            .join("")}
        </div>

        <div class="grid-4" style="margin-bottom:12px;">
          <div style="background:#fff; border-radius:12px; padding:11px 13px; border:1px solid var(--paper-line);">
            <div style="font-size:11px; color:var(--ink-faint);">${T("当前基准限值", "Benchmark Limit")}</div>
            <div class="font-editorial" style="font-size:20px; color:var(--ink);">${bm.value_ug_l} µg/L</div>
            <div style="margin-top:4px;">${targetBadge(bm.protection_target)} ${scaleBadge(bm.time_scale)}</div>
          </div>
          <div style="background:#fff; border-radius:12px; padding:11px 13px; border:1px solid var(--paper-line);">
            <div style="font-size:11px; color:var(--ink-faint);">${T("超标样本数", "Exceedances")}</div>
            <div class="font-editorial" style="font-size:20px; color:${exceedCnt > 0 ? "var(--rust)" : "var(--forest)"};">${exceedCnt} / ${ms.true_detects}</div>
            <div style="font-size:11px; color:var(--ink-muted); margin-top:4px;">${T(`全样本超标率 ${exceedAllPct}%`, `Overall rate ${exceedAllPct}%`)}</div>
          </div>
          <div style="background:#fff; border-radius:12px; padding:11px 13px; border:1px solid var(--paper-line);">
            <div style="font-size:11px; color:var(--ink-faint);">${T("最大风险商 (Max RQ)", "Max Risk Quotient")}</div>
            <div class="font-editorial" style="font-size:20px; color:${maxRq >= 1 ? "var(--rust)" : "var(--forest)"};">${fmtNum(maxRq, 2)}</div>
            <div style="font-size:11px; color:var(--ink-muted); margin-top:4px;">${maxRq >= 1 ? T("存在超标风险", "Exceeds benchmark") : T("低于当前基准", "Below benchmark")}</div>
          </div>
          <div style="background:#fff; border-radius:12px; padding:11px 13px; border:1px solid var(--paper-line);">
            <div style="font-size:11px; color:var(--ink-faint);">${T("法规文号", "Legal Citation")}</div>
            <div class="mono" style="font-size:12px; color:var(--ink); margin-top:4px;">${esc(bm.legal_reference)}</div>
            <div style="font-size:11px; color:var(--ink-muted); margin-top:4px;">${esc(bm.effective_date || "Current")}</div>
          </div>
        </div>
        <div id="${chartId}" class="chart-box"></div>
      </div>`;
    })
    .join("");

  monSums.forEach((ms) => {
    const key = `${ms.chem_id}|${ms.state_code}`;
    const bms = Client.getRiskBenchmarks(ms.chem_id);
    const bm = bms.find((b) => b.benchmark_id === STATE.selectedBenchmarkByKey[key]) || bms[0];
    if (bm) renderConcStripSvg(`rq-dot-${ms.chem_id}-${ms.state_code}`, ms.detect_values_ug_l, Number(bm.value_ug_l), bm.benchmark_name);
  });
}

/* ==================== 05 数据中心 DATA CENTER ==================== */
function switchDcTab(tab, skipHash = false) {
  document.querySelectorAll("#dc-subtabs .pill-tab").forEach((b) => b.classList.toggle("active", b.dataset.dctab === tab));
  ["lit-data", "unified", "monitoring"].forEach((t) => {
    document.getElementById(`dc-view-${t}`).style.display = t === tab ? "block" : "none";
  });
  if (!skipHash && STATE.page === "database") syncUrlHash();
}

function updateUnverifiedBanner() {
  const checked = document.getElementById("dc-toggle-unverified")?.checked;
  const banner = document.getElementById("dc-unverified-banner");
  if (!banner) return;
  if (checked) {
    banner.style.display = "block";
    banner.innerHTML = T(
      "<strong>⚠ 审核防火墙已放开：</strong>当前表格叠加展示了「待复核 / 自动抽取 / 已驳回」记录（行首以琥珀色竖线标出），仅供科研溯源与人工复核参考，不可直接作为已核验定量结论。",
      "<strong>⚠ Review Firewall Relaxed:</strong> Unverified records (Pending / Auto / Rejected) are shown with amber left markers for inspection only and are excluded from default verified analyses."
    );
  } else {
    banner.style.display = "none";
  }
}

function onToggleUnverified() {
  updateUnverifiedBanner();
  renderDcLitTable();
  renderDcUnifiedTable();
}

function resetDcFilters() {
  ["dc-search-lit", "f-ai", "f-material", "f-pattern", "f-conc", "f-status"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
  const unv = document.getElementById("dc-toggle-unverified");
  if (unv) unv.checked = false;
  updateUnverifiedBanner();
  renderDcLitTable();
  renderDcUnifiedTable();
}

function renderDcLitTable() {
  safeRender(() => {
    const q = (document.getElementById("dc-search-lit")?.value || "").trim().toLowerCase();
    const fAi = document.getElementById("f-ai")?.value || "";
    const fMat = document.getElementById("f-material")?.value || "";
    const fPat = document.getElementById("f-pattern")?.value || "";
    const fConc = document.getElementById("f-conc")?.value || "";
    const fStatus = document.getElementById("f-status")?.value || "";
    const includeUnverified = document.getElementById("dc-toggle-unverified")?.checked || false;

    const allLit = Client.getLitExtracted();
    const filtered = allLit.filter((d) => {
      const st = getEffectiveReviewStatus(d);
      if (!includeUnverified && !isVerifiedStatus(st)) return false;
      if (fAi && d.ai_id !== fAi) return false;
      if (fMat && d.test_material_type !== fMat) return false;
      if (fPat && d.record_pattern !== fPat) return false;
      if (fConc && d.conc_verification !== fConc) return false;
      if (fStatus && st !== fStatus) return false;
      if (q) {
        const hay = `${d.ai_name_zh} ${d.ai_name_en} ${d.casrn} ${d.species_scientific} ${d.effect_category} ${d.endpoint_metric} ${d.doi || ""} ${d.source_excerpt || ""} ${d.lit_title || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    document.getElementById("dc-lit-match-count").textContent = `${filtered.length} / ${allLit.length}`;
    document.getElementById("dc-cnt-lit").textContent = `(${filtered.length}/${allLit.length})`;

    const tbody = document.getElementById("dc-lit-tbody");
    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="9" style="padding:28px; color:var(--ink-muted);">${T("当前筛选条件下无匹配记录（可勾选上方“包含未审核文献数据”或重置筛选）。", "No matching records under current filters.")}</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map((d) => {
        const st = getEffectiveReviewStatus(d);
        const unv = !isVerifiedStatus(st);
        const checked = STATE.compareIds.has(d.extract_id) ? "checked" : "";
        const rawValStr = d.record_pattern === "relative_treatment_effect"
          ? `${esc(d.effect_direction || "")} ${esc(d.relative_magnitude || d.raw_value || "")}`
          : `${esc(d.value_qualifier === "=" ? "" : d.value_qualifier + " ")}${esc(d.raw_value)} ${esc(d.raw_unit || "")}`;
        const stdStr = d.std_value !== null && d.std_value !== undefined
          ? `<strong>${fmtNum(d.std_value)}</strong> ${esc(d.std_unit || "")}`
          : `<span style="color:var(--ink-muted);">${T("相对变化", "Relative")}</span>`;

        return `
        <tr class="clickable ${unv ? "unverified-row" : ""}" onclick="openEvidenceDrawer('${d.extract_id}')">
          <td onclick="event.stopPropagation()">
            <input type="checkbox" aria-label="${T("加入比较篮", "Add to compare basket")}" ${checked} onchange="toggleCompareItem('${d.extract_id}', this.checked)" />
          </td>
          <td><strong>${esc(STATE.lang === "en" ? d.ai_name_en : d.ai_name_zh)}</strong><div style="margin-top:3px;">${materialBadge(d.test_material_type)}</div></td>
          <td><em>${esc(d.species_scientific)}</em><div style="font-size:11px; color:var(--ink-muted);">${esc(d.life_stage || "—")} · ${esc(d.generation)}</div></td>
          <td><div>${esc(d.effect_category)}</div><span class="badge badge-info" style="margin-top:2px;">${esc(d.endpoint_metric || d.record_pattern)}</span></td>
          <td><strong>${rawValStr}</strong></td>
          <td><div>${stdStr}</div><div style="font-size:11px; color:var(--ink-muted);">${esc(d.conc_verification)} · ${esc(basisLabel(d.basis_type))}</div></td>
          <td class="left" style="font-size:12px; max-width:210px;">${esc(d.exposure_duration_raw || "—")} · ${esc(d.exposure_medium)} / ${esc(d.exposure_route)}</td>
          <td style="font-size:12px;"><div>${esc(d.authors_short || "—")}</div><div style="font-size:11px; color:var(--ink-muted);">${esc(d.source_location || "—")}</div></td>
          <td>${statusBadge(st)}${d.is_duplicate_with_authority ? `<div style="margin-top:3px;"><span class="badge badge-amber">${T("同源 DOI 已折叠", "Duplicate DOI")}</span></div>` : ""}</td>
        </tr>`;
      })
      .join("");
  }, "dc-lit-tbody");
}

function renderDcUnifiedTable() {
  safeRender(() => {
    const fAi = document.getElementById("f-uni-ai")?.value || "";
    const fOrigin = document.getElementById("f-uni-origin")?.value || "";
    const includeUnverified = document.getElementById("dc-toggle-unverified")?.checked || false;
    const allUni = Client.getUnifiedEcotox();

    const rows = allUni.filter((r) => {
      const st = r.data_origin === "literature_extracted" ? (STATE.reviewOverrides[r.source_record_id]?.status || r.review_status) : r.review_status;
      if (!includeUnverified && !isVerifiedStatus(st)) return false;
      if (fAi && r.ai_id !== fAi) return false;
      if (fOrigin && r.data_origin !== fOrigin) return false;
      return true;
    });

    document.getElementById("dc-cnt-uni").textContent = `(${rows.length}/${allUni.length})`;
    document.getElementById("dc-uni-tbody").innerHTML = rows
      .map((r) => {
        const st = r.data_origin === "literature_extracted" ? (STATE.reviewOverrides[r.source_record_id]?.status || r.review_status) : r.review_status;
        const isLit = r.data_origin === "literature_extracted";
        return `
        <tr class="clickable ${!isVerifiedStatus(st) ? "unverified-row" : ""}" onclick="openUnifiedDetailDrawer('${r.unified_record_id}')">
          <td>${isLit ? `<span class="badge badge-info">${T("文献提取池", "Literature")}</span>` : `<span class="badge badge-solid-forest">${T("权威数据库", "Authority DB")}</span>`}</td>
          <td><strong>${esc(STATE.lang === "en" ? r.ai_name_en : r.ai_name_zh)}</strong><div style="margin-top:2px;">${materialBadge(r.test_material_type)}</div></td>
          <td><em>${esc(r.species_scientific)}</em></td>
          <td>${esc(effectCatLabel(r.effect_category))}<div style="font-size:11px; color:var(--ink-muted);">${esc(r.endpoint_metric)}</div></td>
          <td><strong>${esc(r.raw_value)} ${esc(r.raw_unit || "")}</strong></td>
          <td>${esc(r.exposure_duration || "—")}</td>
          <td class="left" style="font-size:12px;">${esc(r.source_reference)}</td>
          <td>${statusBadge(st)}${r.is_duplicate_with_authority ? `<div style="margin-top:3px;"><span class="badge badge-amber">${T("同源 DOI", "Dup DOI")}</span></div>` : ""}</td>
        </tr>`;
      })
      .join("");
  }, "dc-uni-tbody");
}

function renderDcMonitoringTable() {
  safeRender(() => {
    const detects = Client.getMonitoringDetects();
    document.getElementById("dc-cnt-mon").textContent = `(${detects.length})`;

    document.getElementById("dc-bm-tbody").innerHTML = Client.getRiskBenchmarks()
      .map(
        (b) => `
      <tr>
        <td><strong>${esc(STATE.lang === "en" ? b.chem_name_en : b.chem_name_zh)}</strong></td>
        <td>${esc(b.authority)}</td>
        <td class="left">${esc(b.benchmark_name)}</td>
        <td>${targetBadge(b.protection_target)}</td>
        <td>${scaleBadge(b.time_scale)}</td>
        <td class="mono"><strong>${b.value_ug_l}</strong></td>
        <td class="mono">${esc(b.effective_date || "—")}</td>
        <td class="mono" style="font-size:11.5px;">${esc(b.legal_reference)}</td>
      </tr>`
      )
      .join("");

    const fChem = document.getElementById("f-mon-chem")?.value || "";
    const fState = document.getElementById("f-mon-state")?.value || "";
    const rows = detects.filter((r) => (!fChem || r.chem_id === fChem) && (!fState || r.state_code === fState));
    document.getElementById("dc-mon-count").textContent = T(`显示 ${rows.length} 条`, `${rows.length} rows`);

    document.getElementById("dc-mon-tbody").innerHTML = rows
      .slice(0, 200)
      .map(
        (r) => `
      <tr>
        <td><strong>${esc(STATE.lang === "en" ? (r.chem_name_en || r.chem_name_zh) : r.chem_name_zh)}</strong></td>
        <td><span class="badge badge-forest">${esc(r.state_code)}</span></td>
        <td class="mono">${esc(r.activity_date)}</td>
        <td class="left" style="font-size:12px;">${esc(r.site_name || r.location_id)}</td>
        <td>${esc(r.raw_value)} ${esc(r.raw_unit || "")}</td>
        <td class="mono"><strong>${r.standardized_value_ug_l}</strong></td>
        <td><span class="badge badge-forest">${T("真阳性标准化", "Verified Detect")}</span>${r.non_pesticide_source_flag ? ` <span class="badge badge-amber">${T("非农药来源", "Non-pesticide")}</span>` : ""}</td>
      </tr>`
      )
      .join("");
  }, "dc-mon-tbody");
}

/* ==================== 右侧详情抽屉（同时支持文献提取与权威数据库记录） ==================== */
function openUnifiedDetailDrawer(unifiedRecordId) {
  const rec = Client.getUnifiedEcotox().find((r) => r.unified_record_id === unifiedRecordId);
  if (!rec) return;
  if (rec.data_origin === "literature_extracted") {
    openEvidenceDrawer(rec.source_record_id);
    return;
  }
  // 权威数据库记录详情抽屉
  STATE.activeDrawerExtractId = null;
  document.getElementById("drawer-kicker").textContent = `${rec.unified_record_id} · ${T("权威生态毒理主库", "Authoritative Ecotoxicity Record")}`;
  document.getElementById("drawer-title").textContent = `${rec.species_scientific} · ${rec.endpoint_metric}`;
  document.getElementById("drawer-body").innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
      <div>${statusBadge(rec.review_status)} ${materialBadge(rec.test_material_type)}</div>
      <span class="badge badge-solid-forest">${T("权威数据库来源", "Authority Database")}</span>
    </div>

    <div class="drawer-card">
      <h4>${T("1. 核心毒理指标与受试物口径", "1. Toxicity Endpoint & Test Material")}</h4>
      <div class="kv-grid">
        <div><div class="kv-k">${T("农药有效成分", "Active Ingredient")}</div><div class="kv-v">${esc(STATE.lang === "en" ? rec.ai_name_en : `${rec.ai_name_zh} (${rec.ai_name_en})`)}</div></div>
        <div><div class="kv-k">${T("化学实体 / CAS", "Chemical Entity / CAS")}</div><div class="kv-v">${esc(STATE.lang === "en" ? rec.chem_name_en : rec.chem_name_zh)} · <span class="mono">${esc(rec.casrn)}</span></div></div>
        <div><div class="kv-k">${T("效应类别", "Effect Category")}</div><div class="kv-v">${esc(effectCatLabel(rec.effect_category))}</div></div>
        <div><div class="kv-k">${T("毒性指标", "Endpoint Metric")}</div><div class="kv-v"><strong>${esc(rec.endpoint_metric)}</strong></div></div>
        <div><div class="kv-k">${T("报告数值与单位", "Reported Value")}</div><div class="kv-v"><strong>${esc(rec.raw_value)} ${esc(rec.raw_unit || "")}</strong></div></div>
        <div><div class="kv-k">${T("关联商业制剂", "Formulation")}</div><div class="kv-v">${esc(rec.formulation_name || T("纯原药 / 非商业制剂", "Technical / Non-formulation"))}</div></div>
      </div>
    </div>

    <div class="drawer-card">
      <h4>${T("2. 生物物种与暴露条件", "2. Species & Exposure Conditions")}</h4>
      <div class="kv-grid">
        <div><div class="kv-k">${T("物种学名", "Species")}</div><div class="kv-v"><em>${esc(rec.species_scientific)}</em></div></div>
        <div><div class="kv-k">${T("生物类群", "Taxa Group")}</div><div class="kv-v">${esc(speciesGroupLabel(rec.species_group))}</div></div>
        <div><div class="kv-k">${T("暴露时长", "Duration")}</div><div class="kv-v">${esc(rec.exposure_duration || "—")}</div></div>
        <div><div class="kv-k">${T("世代", "Generation")}</div><div class="kv-v">${esc(rec.generation || "P0")}</div></div>
      </div>
    </div>

    <div class="drawer-card">
      <h4>${T("3. 权威来源溯源", "3. Authoritative Source Provenance")}</h4>
      <div style="font-size:13px; color:var(--ink); margin-bottom:10px;">${esc(rec.source_reference)}</div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" class="btn-forest btn-sm" onclick="closeDrawer(); navigate('profile', {aiId:'${rec.ai_id}'});">${T("进入该农药全景档案 →", "Open Pesticide Profile →")}</button>
        ${rec.doi_normalized ? `<a class="btn-paper btn-sm" href="https://doi.org/${esc(rec.doi_normalized)}" target="_blank">DOI ↗</a>` : ""}
      </div>
    </div>`;

  document.getElementById("drawer-backdrop").classList.add("open");
  document.getElementById("evidence-drawer").classList.add("open");
}

function openEvidenceDrawer(extractId) {
  const d = Client.getLitExtracted().find((x) => x.extract_id === extractId);
  if (!d) return;
  STATE.activeDrawerExtractId = extractId;
  const st = getEffectiveReviewStatus(d);
  const sameLit = Client.getLitExtracted().filter((x) => x.lit_id === d.lit_id);

  document.getElementById("drawer-kicker").textContent = `${d.extract_id} · ${STATE.lang === "en" ? d.ai_name_en : d.ai_name_zh}`;
  document.getElementById("drawer-title").textContent = `${d.species_scientific} · ${d.endpoint_metric || d.effect_category}`;

  const hist = [...(d.revision_history || [])];
  if (STATE.reviewOverrides[d.extract_id]) hist.push(STATE.reviewOverrides[d.extract_id].log);

  document.getElementById("drawer-body").innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
      <div>${statusBadge(st)} ${materialBadge(d.test_material_type)}</div>
      <span class="badge badge-warm">${T("提取方式", "Method")}：${esc(d.extraction_method || "—")}</span>
    </div>

    <div class="drawer-card">
      <h4>${T("1. 核心数值与换算对照", "1. Reported vs. Standardized Values")}</h4>
      <div class="kv-grid">
        <div><div class="kv-k">${T("原始报告数值", "Reported Value")}</div><div class="kv-v">${esc(d.value_qualifier)} ${esc(d.raw_value)} ${esc(d.raw_unit || "")}</div></div>
        <div><div class="kv-k">${T("标准化数值", "Standardized")}</div><div class="kv-v">${d.std_value !== null ? `${fmtNum(d.std_value)} ${esc(d.std_unit || "")}` : T("相对变化型指标", "Relative effect")}</div></div>
        <div><div class="kv-k">${T("浓度核验方式", "Verification")}</div><div class="kv-v">${esc(d.conc_verification)}</div></div>
        <div><div class="kv-k">${T("计重口径 / 误差范围", "Basis / CI")}</div><div class="kv-v">${esc(basisLabel(d.basis_type))} · ${esc(d.error_or_ci || "—")}</div></div>
        <div><div class="kv-k">${T("受试物 / 制剂纯度", "Material / Purity")}</div><div class="kv-v">${esc(d.formulation_name_or_purity || d.formulation_name || "—")}</div></div>
        <div><div class="kv-k">${T("换算说明", "Conversion Note")}</div><div class="kv-v">${esc(d.conversion_note || T("原口径直录", "Direct record"))}</div></div>
      </div>
    </div>

    <div class="drawer-card">
      <h4>${T("2. 完整实验上下文", "2. Experiment Context")}</h4>
      <div class="kv-grid">
        <div><div class="kv-k">${T("物种与品系", "Species & Strain")}</div><div class="kv-v"><em>${esc(d.species_scientific)}</em> (${esc(d.strain_or_population || "—")})</div></div>
        <div><div class="kv-k">${T("生命阶段 / 世代", "Life Stage / Gen")}</div><div class="kv-v">${esc(d.life_stage || "—")} · ${esc(d.generation)}</div></div>
        <div><div class="kv-k">${T("暴露介质 / 途径", "Medium / Route")}</div><div class="kv-v">${esc(d.exposure_medium)} / ${esc(d.exposure_route)}</div></div>
        <div><div class="kv-k">${T("暴露时长 / 方式", "Duration / Regime")}</div><div class="kv-v">${esc(d.exposure_duration_raw || "—")} · ${esc(d.exposure_regime || "—")}</div></div>
        <div><div class="kv-k">${T("温度 / pH / 光周期", "Temp / pH / Light")}</div><div class="kv-v">${esc(d.temperature_c || "—")} / ${esc(d.ph_value || "—")} / ${esc(d.photoperiod || "—")}</div></div>
        <div><div class="kv-k">${T("溶剂对照与导则", "Control / Guideline")}</div><div class="kv-v">${esc(d.solvent_and_control || "—")} · ${esc(d.test_guideline || "—")}</div></div>
      </div>
    </div>

    <div class="drawer-card">
      <h4>${T("3. 原文证据与定位", "3. Evidence & Source Provenance")}</h4>
      <div style="font-weight:600; font-size:13px; margin-bottom:4px;">${esc(d.lit_title)}</div>
      <div style="font-size:12px; color:var(--ink-muted); margin-bottom:6px;">
        ${esc(d.authors_short)} (${esc(d.pub_date)}) · ${esc(d.journal)}
        ${d.doi ? ` · <a href="https://doi.org/${esc(d.doi)}" target="_blank">DOI: ${esc(d.doi)} ↗</a>` : ""}
      </div>
      <div style="font-size:12px;"><strong>${T("原文定位：", "Location: ")}</strong><span class="badge badge-forest">${esc(d.source_location || "Text")}</span></div>
      <div class="excerpt-box">“${esc(d.source_excerpt || "—")}”</div>
      ${
        sameLit.length > 1
          ? `<div style="font-size:12px; margin-top:6px;">${T(`同篇文献共提取 ${sameLit.length} 条：`, `${sameLit.length} extracts from this paper: `)}
              ${sameLit.map((x) => `<button type="button" class="btn-paper btn-sm" style="margin:2px;" onclick="openEvidenceDrawer('${x.extract_id}')">${esc(x.endpoint_metric || x.extract_id)}</button>`).join("")}
            </div>`
          : ""
      }
    </div>

    <div class="drawer-card">
      <h4>${T("4. 审核日志与人工复核", "4. Audit Trail & Review Actions")}</h4>
      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
        <button type="button" class="btn-forest btn-sm" onclick="simulateReview('${d.extract_id}', 'Verified')">✓ Verified</button>
        <button type="button" class="btn-paper btn-sm" onclick="simulateReview('${d.extract_id}', 'Revised')">✎ Revised</button>
        <button type="button" class="btn-paper btn-sm" style="color:var(--rust);" onclick="simulateReview('${d.extract_id}', 'Rejected')">✕ Rejected</button>
      </div>
      <div style="display:flex; flex-direction:column; gap:6px; font-size:12px;">
        ${
          hist.length
            ? hist.map((h) => `<div style="padding:8px 10px; background:var(--surface-warm); border:1px solid var(--paper-line); border-radius:8px;"><strong>${esc(h.action || h.status || "Log")}</strong> · ${esc(h.timestamp || h.date || "")}<div style="color:var(--ink-muted);">${esc(h.note || h.comment || "")}</div></div>`).join("")
            : `<div style="color:var(--ink-muted);">${T("初始入库状态：", "Initial status: ")}${esc(d.review_status)}</div>`
        }
      </div>
    </div>`;

  document.getElementById("drawer-backdrop").classList.add("open");
  document.getElementById("evidence-drawer").classList.add("open");
}

function closeDrawer() {
  STATE.activeDrawerExtractId = null;
  document.getElementById("drawer-backdrop").classList.remove("open");
  document.getElementById("evidence-drawer").classList.remove("open");
}

function simulateReview(extractId, newStatus) {
  STATE.reviewOverrides[extractId] = {
    status: newStatus,
    log: { action: `Review → ${newStatus}`, timestamp: new Date().toLocaleString("zh-CN"), note: T("当前会话内状态实时生效", "Applied in current session") },
  };
  openEvidenceDrawer(extractId);
  renderDcLitTable();
  renderDcUnifiedTable();
}

/* ==================== 比较篮（支持单条移除与同步取消勾选） ==================== */
function toggleCompareItem(extractId, checked) {
  if (checked) STATE.compareIds.add(extractId);
  else STATE.compareIds.delete(extractId);
  updateCompareBar();
}

function removeCompareItem(extractId) {
  STATE.compareIds.delete(extractId);
  updateCompareBar();
  renderDcLitTable();
  if (document.getElementById("compare-modal-backdrop").classList.contains("open")) {
    openCompareModal();
  }
  if (STATE.page === "compare" && STATE.compareTab === "models") {
    renderComparePane();
  }
}

function clearCompareBasket() {
  STATE.compareIds.clear();
  updateCompareBar();
  renderDcLitTable();
  if (STATE.page === "compare" && STATE.compareTab === "models") {
    renderComparePane();
  }
}

function updateCompareBar() {
  const n = STATE.compareIds.size;
  document.getElementById("compare-bar-cnt").textContent = n;
  document.getElementById("compare-bar").classList.toggle("visible", n > 0);
}

function buildCompareBasketHtml() {
  const items = Client.getLitExtracted().filter((d) => STATE.compareIds.has(d.extract_id));
  if (!items.length) {
    return `<div class="notice notice-forest">${T("比较篮为空。请前往「数据中心 → Literature-derived Data」勾选至少 2 条记录进行口径核查与对比。", "Compare basket is empty. Select 2+ records in Data Center → Literature-derived Data.")}</div>`;
  }
  const warnings = [];
  if (new Set(items.map((x) => x.test_material_type)).size > 1) warnings.push(T("受试物类型不一致（如纯原药与商业制剂混比），受助剂毒性放大效应影响，不建议直接等权比较。", "Mixed test materials (technical vs. formulation); direct equal-weight comparison is not recommended."));
  if (new Set(items.map((x) => x.conc_verification)).size > 1) warnings.push(T("浓度核验口径不一致（Nominal 名义浓度 vs Measured 实测浓度）。", "Mixed concentration verification (Nominal vs. Measured)."));
  if (new Set(items.map((x) => x.record_pattern)).size > 1) warnings.push(T("记录模式不一致（绝对阈值与相对变化率混合），请分组解读。", "Mixed record patterns (absolute vs. relative effect)."));
  if (new Set(items.map((x) => x.exposure_mixture_flag)).size > 1) warnings.push(T("包含单一暴露与混合暴露记录。", "Mixed single-substance and mixture exposures."));

  return `
    ${
      warnings.length
        ? `<div class="notice notice-amber"><strong>⚠ ${T("科学前提校验警示：", "Compatibility Warnings:")}</strong><ul style="margin:6px 0 0; padding-left:18px;">${warnings.map((w) => `<li>${esc(w)}</li>`).join("")}</ul></div>`
        : `<div class="notice notice-forest">✓ ${T("当前选中记录在受试物类型、浓度核验方式与记录模式上口径一致，可直接横向比较。", "Selected records share compatible material type, verification method, and pattern.")}</div>`
    }
    <div class="table-wrap">
      <table class="sci-table">
        <thead>
          <tr><th>${T("农药与受试物", "Pesticide & Material")}</th><th>${T("物种 / 世代", "Species")}</th><th>${T("终点与指标", "Metric")}</th><th>${T("原始值", "Reported")}</th><th>${T("标准化值", "Standardized")}</th><th>${T("浓度口径", "Conc")}</th><th>${T("审核状态", "Status")}</th><th>${T("操作", "Action")}</th></tr>
        </thead>
        <tbody>
          ${items
            .map(
              (d) => `
            <tr>
              <td><strong>${esc(STATE.lang === "en" ? d.ai_name_en : d.ai_name_zh)}</strong><div style="margin-top:2px;">${materialBadge(d.test_material_type)}</div></td>
              <td><em>${esc(d.species_scientific)}</em> · ${esc(d.generation)}</td>
              <td>${esc(d.effect_category)} (${esc(d.endpoint_metric)})</td>
              <td><strong>${esc(d.raw_value)} ${esc(d.raw_unit || "")}</strong></td>
              <td>${d.std_value !== null ? `${fmtNum(d.std_value)} ${esc(d.std_unit || "")}` : "—"}</td>
              <td>${esc(d.conc_verification)}</td>
              <td>${statusBadge(getEffectiveReviewStatus(d))}</td>
              <td><button type="button" class="btn-paper btn-sm" style="color:var(--rust);" onclick="removeCompareItem('${d.extract_id}')" aria-label="从比较篮移出">${T("移出", "Remove")} ✕</button></td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>
    </div>`;
}

function openCompareModal() {
  document.getElementById("compare-modal-body").innerHTML = buildCompareBasketHtml();
  document.getElementById("compare-modal-backdrop").classList.add("open");
}

function closeCompareModal() {
  document.getElementById("compare-modal-backdrop").classList.remove("open");
}

/* ==================== 06 对比分析 COMPARE & ANALYZE ==================== */
function setCompareTab(tab, skipHash = false) {
  STATE.compareTab = tab;
  document.querySelectorAll("#compare-subtabs .pill-tab").forEach((b) => b.classList.toggle("active", b.dataset.ctab === tab));
  safeRender(renderComparePane, "compare-pane-container");
  if (!skipHash && STATE.page === "compare") syncUrlHash();
}

function toggleCompareCrossAi(aiId, checked) {
  if (checked) STATE.compareSelectedAis.add(aiId);
  else if (STATE.compareSelectedAis.size > 1) STATE.compareSelectedAis.delete(aiId);
  renderComparePane();
}

function renderComparePane() {
  const pane = document.getElementById("compare-pane-container");
  const allAi = Client.getActiveIngredients();
  const includeUnv = document.getElementById("dc-toggle-unverified")?.checked || false;

  if (STATE.compareTab === "cross") {
    const mode = STATE.compareCrossMode || "pesticides";
    const subBar = `
      <div class="submode-bar">
        <div class="pill-tabs">
          <button type="button" class="pill-tab ${mode === "pesticides" ? "active" : ""}" onclick="STATE.compareCrossMode='pesticides'; renderComparePane();">${T("多农药横向对比", "Pesticide vs. Pesticide")}</button>
          <button type="button" class="pill-tab ${mode === "one_to_species" ? "active" : ""}" onclick="STATE.compareCrossMode='one_to_species'; renderComparePane();">${T("一药对多生物", "1 Pesticide → Multi-Species")}</button>
          <button type="button" class="pill-tab ${mode === "species_to_pesticides" ? "active" : ""}" onclick="STATE.compareCrossMode='species_to_pesticides'; renderComparePane();">${T("一生物对多农药", "1 Species → Multi-Pesticide")}</button>
          <button type="button" class="pill-tab ${mode === "countries" ? "active" : ""}" onclick="STATE.compareCrossMode='countries'; renderComparePane();">${T("跨国家/地区对比", "Country vs. Country")}</button>
        </div>
        <span style="font-size:11.5px; color:var(--ink-muted);">${T("全库动态聚合 · 自动标明纳入记录数与口径前提", "Dynamic DB aggregation · shows record counts & compatibility warnings")}</span>
      </div>`;

    if (mode === "pesticides") {
      const pickedAis = allAi.filter((a) => STATE.compareSelectedAis.has(a.ai_id));
      const rqAll = Client.getRqMatrix();
      pane.innerHTML = `
        ${subBar}
        <div class="soft-card" style="padding:18px 22px; margin-bottom:20px; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px;">
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:12px;">
            <strong style="font-size:13px;">${T("选择参与对比的农药：", "Select pesticides:")}</strong>
            ${allAi
              .map(
                (a) => `<label style="display:inline-flex; align-items:center; gap:6px; cursor:pointer; font-size:13px; padding:5px 12px; border-radius:99px; background:var(--surface-warm); border:1px solid var(--paper-line);">
                  <input type="checkbox" ${STATE.compareSelectedAis.has(a.ai_id) ? "checked" : ""} onchange="toggleCompareCrossAi('${a.ai_id}', this.checked)" />
                  <span>${esc(STATE.lang === "en" ? a.common_name_en : `${a.common_name_zh} (${a.common_name_en})`)}</span>
                </label>`
              )
              .join("")}
          </div>
          <span class="badge badge-forest">${T(`已纳入 ${pickedAis.length} 种农药`, `${pickedAis.length} pesticides selected`)}</span>
        </div>

        <div class="soft-card" style="padding:22px 24px; margin-bottom:20px;">
          <h3 class="font-editorial" style="margin:0 0 12px; font-size:20px;">${T("多农药关键理化、用量与双轨 RQ 对照矩阵", "Multi-Pesticide Key Properties, Usage & Dual-Track RQ Matrix")}</h3>
          <div class="table-wrap">
            <table class="sci-table">
              <thead>
                <tr>
                  <th>${T("农药名称", "Pesticide")}</th>
                  <th>${T("用途 / 化学家族", "Class / Family")}</th>
                  <th>${T("作用机制", "MoA")}</th>
                  <th>${T("2019 美国用量", "2019 US Usage")}</th>
                  <th>${T("最高水体检出率", "Max Detect Rate")}</th>
                  <th>${T("最高生态 / 饮水 Max RQ", "Max Ecosystem / Drinking RQ")}</th>
                  <th>${T("详情", "Profile")}</th>
                </tr>
              </thead>
              <tbody>
                ${pickedAis
                  .map((a) => {
                    const u2019 = Client.getUsageAnnual(a.ai_id).find((u) => u.year === 2019);
                    const mon = Client.getMonitoringSummary(a.ai_id);
                    const maxDet = mon.length ? Math.max(...mon.map((m) => m.detect_rate_pct)) : null;
                    const ecoRqs = rqAll.filter((r) => r.ai_id === a.ai_id && r.protection_target === "aquatic_ecosystem").map((r) => r.max_rq);
                    const dwRqs = rqAll.filter((r) => r.ai_id === a.ai_id && r.protection_target === "drinking_water_source").map((r) => r.max_rq);
                    return `
                    <tr>
                      <td><strong>${esc(STATE.lang === "en" ? a.common_name_en : a.common_name_zh)}</strong></td>
                      <td style="font-size:12px;">${esc(classLabel(a.pesticide_classes))}<div style="color:var(--ink-muted);">${esc(familyLabel(a.chemical_family))}</div></td>
                      <td class="mono">${esc(a.moa_committee)} ${esc(a.moa_group_code)}</td>
                      <td class="mono">${u2019 ? `${fmtNum(u2019.high_tonnes, 0)} t (${u2019.basis_unit})` : "—"}</td>
                      <td>${maxDet !== null ? `<strong>${maxDet}%</strong>` : "—"}</td>
                      <td class="mono">${ecoRqs.length ? `Eco ${Math.max(...ecoRqs)}` : "—"} / ${dwRqs.length ? `DW ${Math.max(...dwRqs)}` : "—"}</td>
                      <td><button type="button" class="btn-paper btn-sm" onclick="navigate('profile', {aiId:'${a.ai_id}', ptab:'mon'})">${T("查看 →", "Open →")}</button></td>
                    </tr>`;
                  })
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>

        <div class="soft-card" style="padding:22px 24px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
            <div>
              <h3 class="font-editorial" style="margin:0; font-size:20px;">${T("美国 2013–2019 年用量量级对比", "US Annual Usage Comparison (2013–2019)")}</h3>
              <div style="font-size:12px; color:var(--ink-muted);">${T("支持线性刻度与对数刻度切换，虚线标出 2015 年种子处理断层", "Switch linear/log scale; dashed line marks 2015 seed-treatment break")}</div>
            </div>
            <div class="pill-tabs">
              <button type="button" class="pill-tab ${STATE.usageScale === "linear" ? "active" : ""}" onclick="STATE.usageScale='linear'; renderComparePane();">${T("线性刻度", "Linear")}</button>
              <button type="button" class="pill-tab ${STATE.usageScale === "log" ? "active" : ""}" onclick="STATE.usageScale='log'; renderComparePane();">${T("对数刻度", "Log Scale")}</button>
            </div>
          </div>
          <div id="cmp-usage-svg" class="chart-box"></div>
        </div>`;
      renderCompareUsageSvg("cmp-usage-svg");
    } else if (mode === "one_to_species") {
      const targetAi = STATE.compareSingleAi || allAi[0].ai_id;
      const allUni = Client.getUnifiedEcotox().filter((r) => r.ai_id === targetAi && (includeUnv || isVerifiedStatus(r.review_status)));
      const mats = new Set(allUni.map((r) => r.test_material_type));

      pane.innerHTML = `
        ${subBar}
        <div class="soft-card" style="padding:22px 24px;">
          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; margin-bottom:14px;">
            <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
              <strong style="font-size:13.5px;">${T("选择目标农药：", "Target Pesticide:")}</strong>
              <select class="field-select" style="width:220px;" onchange="STATE.compareSingleAi=this.value; renderComparePane();">
                ${allAi.map((a) => `<option value="${a.ai_id}" ${a.ai_id === targetAi ? "selected" : ""}>${esc(STATE.lang === "en" ? a.common_name_en : `${a.common_name_zh} (${a.common_name_en})`)}</option>`).join("")}
              </select>
            </div>
            <span class="badge badge-forest">${T(`当前纳入 ${allUni.length} 条记录（覆盖 ${new Set(allUni.map((r) => r.species_scientific)).size} 个物种）`, `${allUni.length} records across ${new Set(allUni.map((r) => r.species_scientific)).size} species`)}</span>
          </div>

          ${
            mats.size > 1
              ? `<div class="notice notice-amber"><strong>⚠ ${T("口径提示：", "Compatibility Notice:")}</strong> ${T("当前结果同时包含「纯原药」与「商业制剂」毒性记录，受助剂毒性放大影响，跨物种敏感度排序时请严格区分受试物类型。", "Includes both technical grade and commercial formulation records. Compare species sensitivity within matched test material types.")}</div>`
              : ""
          }

          <div class="table-wrap">
            <table class="sci-table">
              <thead>
                <tr>
                  <th>${T("生物类群", "Taxa Group")}</th>
                  <th class="left">${T("物种学名", "Species")}</th>
                  <th>${T("受试物类型", "Test Material")}</th>
                  <th>${T("效应类别 / 指标", "Effect / Metric")}</th>
                  <th>${T("报告数值与单位", "Reported Value")}</th>
                  <th>${T("暴露时长", "Duration")}</th>
                  <th>${T("数据来源与状态", "Origin & Status")}</th>
                </tr>
              </thead>
              <tbody>
                ${allUni
                  .map(
                    (r) => `
                  <tr class="clickable" onclick="openUnifiedDetailDrawer('${r.unified_record_id}')">
                    <td><span class="badge badge-warm">${esc(speciesGroupLabel(r.species_group))}</span></td>
                    <td class="left"><em><strong>${esc(r.species_scientific)}</strong></em></td>
                    <td>${materialBadge(r.test_material_type)}</td>
                    <td>${esc(effectCatLabel(r.effect_category))}<div style="font-size:11px; color:var(--ink-muted);">${esc(r.endpoint_metric)}</div></td>
                    <td><strong>${esc(r.raw_value)} ${esc(r.raw_unit || "")}</strong></td>
                    <td>${esc(r.exposure_duration || "—")}</td>
                    <td>${statusBadge(r.review_status)}</td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>`;
    } else if (mode === "species_to_pesticides") {
      const allUniRaw = Client.getUnifiedEcotox().filter((r) => includeUnv || isVerifiedStatus(r.review_status));
      const speciesList = [...new Set(allUniRaw.map((r) => r.species_scientific))].sort();
      if (!speciesList.includes(STATE.compareSingleSpecies)) STATE.compareSingleSpecies = speciesList[0] || "";
      const targetSp = STATE.compareSingleSpecies;
      const rows = allUniRaw.filter((r) => r.species_scientific === targetSp);
      const units = new Set(rows.map((r) => r.raw_unit).filter(Boolean));
      const mats = new Set(rows.map((r) => r.test_material_type));

      pane.innerHTML = `
        ${subBar}
        <div class="soft-card" style="padding:22px 24px;">
          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; margin-bottom:14px;">
            <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
              <strong style="font-size:13.5px;">${T("选择目标物种：", "Target Species:")}</strong>
              <select class="field-select" style="width:280px;" onchange="STATE.compareSingleSpecies=this.value; renderComparePane();">
                ${speciesList.map((sp) => `<option value="${esc(sp)}" ${sp === targetSp ? "selected" : ""}>${esc(sp)}</option>`).join("")}
              </select>
            </div>
            <span class="badge badge-forest">${T(`当前纳入 ${rows.length} 条记录（涉及 ${new Set(rows.map((r) => r.ai_id)).size} 种农药）`, `${rows.length} records across ${new Set(rows.map((r) => r.ai_id)).size} pesticides`)}</span>
          </div>

          ${
            units.size > 1 || mats.size > 1
              ? `<div class="notice notice-amber"><strong>⚠ ${T("跨农药口径提醒：", "Cross-Pesticide Compatibility:")}</strong> ${T("当前物种下不同农药记录存在单位、效应指标或受试物类型（原药 vs 制剂）差异，请结合暴露时长与实验条件综合解读。", "Records vary in units, endpoints, or test materials (technical vs. formulation). Interpret alongside duration and exposure conditions.")}</div>`
              : ""
          }

          <div class="table-wrap">
            <table class="sci-table">
              <thead>
                <tr>
                  <th>${T("农药名称", "Pesticide")}</th>
                  <th>${T("受试物类型", "Material")}</th>
                  <th>${T("效应类别 / 指标", "Effect / Metric")}</th>
                  <th>${T("报告数值与单位", "Reported Value")}</th>
                  <th>${T("暴露时长", "Duration")}</th>
                  <th class="left">${T("文献 / 来源引用", "Reference")}</th>
                  <th>${T("审核状态", "Status")}</th>
                </tr>
              </thead>
              <tbody>
                ${rows
                  .map(
                    (r) => `
                  <tr class="clickable" onclick="openUnifiedDetailDrawer('${r.unified_record_id}')">
                    <td><strong>${esc(STATE.lang === "en" ? r.ai_name_en : r.ai_name_zh)}</strong></td>
                    <td>${materialBadge(r.test_material_type)}</td>
                    <td>${esc(effectCatLabel(r.effect_category))}<div style="font-size:11px; color:var(--ink-muted);">${esc(r.endpoint_metric)}</div></td>
                    <td><strong>${esc(r.raw_value)} ${esc(r.raw_unit || "")}</strong></td>
                    <td>${esc(r.exposure_duration || "—")}</td>
                    <td class="left" style="font-size:12px;">${esc(r.source_reference)}</td>
                    <td>${statusBadge(r.review_status)}</td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>`;
    } else {
      // countries: 跨国家/地区对比
      const targetAi = STATE.compareCountryAi || allAi[0].ai_id;
      const regions = Client.getCountryProfiles();
      pane.innerHTML = `
        ${subBar}
        <div class="soft-card" style="padding:22px 24px;">
          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; margin-bottom:14px;">
            <div style="display:flex; align-items:center; gap:10px;">
              <strong style="font-size:13.5px;">${T("选择农药对比各国监管与基准：", "Compare countries for pesticide:")}</strong>
              <select class="field-select" style="width:220px;" onchange="STATE.compareCountryAi=this.value; renderComparePane();">
                ${allAi.map((a) => `<option value="${a.ai_id}" ${a.ai_id === targetAi ? "selected" : ""}>${esc(STATE.lang === "en" ? a.common_name_en : `${a.common_name_zh} (${a.common_name_en})`)}</option>`).join("")}
              </select>
            </div>
            <span class="badge badge-forest">${T(`覆盖 ${regions.length} 大法域`, `${regions.length} jurisdictions`)}</span>
          </div>
          <div class="table-wrap">
            <table class="sci-table">
              <thead>
                <tr>
                  <th>${T("国家 / 地区", "Country / Region")}</th>
                  <th>${T("现行监管状态", "Current Status")}</th>
                  <th class="left">${T("最新政策摘要", "Latest Policy Summary")}</th>
                  <th>${T("风险基准数", "Benchmarks")}</th>
                  <th>${T("用量 / 监测 / 文献", "Usage / Monitoring / Lit")}</th>
                  <th>${T("国家档案", "Region Profile")}</th>
                </tr>
              </thead>
              <tbody>
                ${regions
                  .map((rg) => {
                    const link = (rg.pesticide_links || []).find((p) => p.ai_id === targetAi);
                    const [bCls, stLbl] = link?.latest_status_category ? regStatusInfo(link.latest_status_category) : ["badge-warm", T("无单列事件", "Unlisted")];
                    const dataStr = link?.usage_2019_high_tonnes
                      ? `2019 ${fmtNum(link.usage_2019_high_tonnes, 0)} t · WQP ${link.wqp_samples}`
                      : link?.norman_records
                        ? `NORMAN ${link.norman_records.toLocaleString("en-US")}`
                        : link?.regional_lit_count
                          ? `${T("文献", "Papers")} ${link.regional_lit_count}`
                          : "—";
                    return `
                    <tr>
                      <td><strong>${esc(STATE.lang === "en" ? rg.name_en : rg.name_zh)}</strong></td>
                      <td><span class="badge ${bCls}">${esc(stLbl)}</span></td>
                      <td class="left" style="font-size:12px;">${esc(link?.latest_summary || "—")}</td>
                      <td>${link?.benchmark_count || 0}</td>
                      <td class="mono" style="font-size:12px;">${esc(dataStr)}</td>
                      <td><button type="button" class="btn-paper btn-sm" onclick="navigate('regions', {regionId:'${rg.region_id}'})">${T("进入 →", "Open →")}</button></td>
                    </tr>`;
                  })
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>`;
    }
  } else if (STATE.compareTab === "long") {
    // 通用纵向分析：每种入库农药均可选
    const targetAi = STATE.compareLongAi || allAi[0].ai_id;
    const aiObj = allAi.find((a) => a.ai_id === targetAi) || allAi[0];
    const aiName = STATE.lang === "en" ? aiObj.common_name_en : aiObj.common_name_zh;
    const usageAll = Client.getUsageAnnual(targetAi);
    const regs = Client.getRegulatoryTimeline(targetAi);
    const monSums = Client.getMonitoringSummary(targetAi);
    const hasAmpaPair = targetAi === "AI_GLYPHOSATE";
    const a = Client.getAmpaCooccurrence();

    pane.innerHTML = `
      <div class="submode-bar">
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
          <strong style="font-size:13.5px;">${T("选择纵向追踪农药：", "Select Pesticide for Longitudinal Analysis:")}</strong>
          <select class="field-select" style="width:230px;" onchange="STATE.compareLongAi=this.value; renderComparePane();">
            ${allAi.map((item) => `<option value="${item.ai_id}" ${item.ai_id === targetAi ? "selected" : ""}>${esc(STATE.lang === "en" ? item.common_name_en : `${item.common_name_zh} (${item.common_name_en})`)}</option>`).join("")}
          </select>
        </div>
        <button type="button" class="btn-paper btn-sm" onclick="navigate('profile', {aiId:'${targetAi}'})">${T("进入该药全景档案 →", "Open Full Profile →")}</button>
      </div>

      <div class="grid-2" style="margin-bottom:20px;">
        <div class="soft-card" style="padding:22px 24px;">
          <h3 class="font-editorial" style="margin:0 0 8px; font-size:19px;">${T(`${aiName} · 美国施用量纵向演变（2013–2019）`, `${aiName} · US Usage Trend (2013–2019)`)}</h3>
          <div id="long-usage-svg" class="chart-box"></div>
        </div>
        <div class="soft-card" style="padding:22px 24px;">
          <h3 class="font-editorial" style="margin:0 0 10px; font-size:19px;">${T(`${aiName} · 全球监管政策演进（${regs.length} 个关键节点）`, `${aiName} · Regulatory Timeline (${regs.length} events)`)}</h3>
          <div style="max-height:260px; overflow-y:auto; display:flex; flex-direction:column; gap:8px;">
            ${regs
              .map((r) => {
                const [rc, rl] = regStatusInfo(r.status_category);
                return `<div style="padding:10px 12px; border-radius:10px; background:var(--surface-warm); border:1px solid var(--paper-line); font-size:12px;">
                  <div style="display:flex; justify-content:space-between; gap:6px; margin-bottom:3px;"><strong>${esc(r.jurisdiction_name)}</strong><span class="mono" style="color:var(--ink-muted);">${esc(r.event_date)}</span></div>
                  <div><span class="badge ${rc}" style="margin-right:4px;">${esc(rl)}</span>${esc(r.event_summary)}</div>
                </div>`;
              })
              .join("")}
          </div>
        </div>
      </div>

      ${
        hasAmpaPair
          ? `<div class="soft-card" style="padding:26px 28px;">
              <div class="mono" style="font-size:11px; color:var(--forest-mid);">PARENT VS. METABOLITE · ${T("艾奥瓦州 119 组同日同站点配对水样", "Iowa 119 Same-Site Same-Day Paired Samples")}</div>
              <h2 class="font-editorial" style="font-size:24px; margin:4px 0 16px;">${T("草甘膦母体酸与降解产物 <em style=\"color:var(--forest-mid); font-weight:400;\">AMPA 共现分布</em>", "Glyphosate & <em style=\"color:var(--forest-mid); font-weight:400;\">AMPA Co-occurrence</em>")}</h2>
              <div class="grid-4" style="text-align:center; margin-bottom:18px;">
                <div style="border-radius:16px; background:var(--surface-warm); padding:16px;"><div class="font-editorial" style="font-size:28px;">${a.paired_samples}</div><div style="font-size:12px; color:var(--ink-muted); margin-top:4px;">${T("同站同日配对水样", "Paired Samples")}</div></div>
                <div style="border-radius:16px; background:var(--surface-warm); padding:16px;"><div class="font-editorial" style="font-size:28px; color:var(--forest);">${a.both_detected}</div><div style="font-size:12px; color:var(--ink-muted); margin-top:4px;">${T("双检出样本 (61.3%)", "Both Detected (61.3%)")}</div></div>
                <div style="border-radius:16px; background:var(--surface-warm); padding:16px;"><div class="font-editorial" style="font-size:28px;">${a.ampa_only_detected} : ${a.gly_only_detected}</div><div style="font-size:12px; color:var(--ink-muted); margin-top:4px;">${T("仅 AMPA vs 仅母体", "AMPA-only vs GLY-only")}</div></div>
                <div style="border-radius:16px; background:var(--forest-soft); padding:16px;"><div class="font-editorial" style="font-size:28px; color:var(--forest);">${a.median_ampa_to_gly_ratio}×</div><div style="font-size:12px; color:var(--forest); margin-top:4px;">${T("AMPA / GLY 中位比", "Median AMPA/GLY Ratio")}</div></div>
              </div>
              <div id="cmp-ampa-scatter" class="chart-box"></div>
            </div>`
          : `<div class="soft-card" style="padding:24px 26px;">
              <h3 class="font-editorial" style="margin:0 0 8px; font-size:20px;">${T(`${aiName} · 环境监测与代谢物共现概况`, `${aiName} · Monitoring & Metabolite Co-occurrence`)}</h3>
              <div class="notice notice-forest" style="margin-bottom:12px;">
                ${T("当前数据库中该农药核心代谢物（如 TCPy、Chlorpyrifos-oxon）已建立化学身份锚定；WQP 同日同站点母体–代谢物配对实测序列目前以母体原药为主（如下表）。", "Parent and key metabolites (TCPy, Oxon) are chemically anchored; current WQP water series focuses on parent compound detections shown below.")}
              </div>
              <div class="table-wrap"><table class="sci-table">
                <thead><tr><th>${T("实体", "Entity")}</th><th>${T("州", "State")}</th><th>${T("总样本", "Total")}</th><th>${T("真阳性", "Detects")}</th><th>${T("检出率", "Rate")}</th><th>Max (µg/L)</th></tr></thead>
                <tbody>${monSums.map((m) => `<tr><td><strong>${esc(STATE.lang === "en" ? m.chem_name_en : m.chem_name_zh)}</strong></td><td>${esc(m.state_code)}</td><td>${m.total_samples}</td><td>${m.true_detects}</td><td><strong>${m.detect_rate_pct}%</strong></td><td class="mono">${m.max_detect_ug_l}</td></tr>`).join("")}</tbody>
              </table></div>
            </div>`
      }`;
    renderUsageLineSvg("long-usage-svg", usageAll, targetAi === "AI_GLYPHOSATE" ? "#214234" : "#3C6E58");
    if (hasAmpaPair) renderAmpaScatterSvg("cmp-ampa-scatter", a.paired_points || []);
  } else {
    pane.innerHTML = `
      <div class="soft-card" style="padding:24px 26px; margin-bottom:22px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
          <div>
            <h3 class="font-editorial" style="margin:0; font-size:20px;">${T("文献提取数据比较篮（口径冲突自动核查）", "Literature Extract Compare Basket")}</h3>
            <div style="font-size:12px; color:var(--ink-muted);">${T("自动校验受试物类型、浓度核验方式与暴露模式是否可等权比对", "Checks test material, concentration verification, and exposure compatibility")}</div>
          </div>
          <button type="button" class="btn-forest btn-sm" onclick="navigate('database', {dcTab:'lit-data'})">${T("去数据中心勾选记录 →", "Select Records in Data Center →")}</button>
        </div>
        ${buildCompareBasketHtml()}
      </div>

      <div class="grid-4">
        <div class="soft-card" style="padding:20px 22px;"><div class="mono" style="font-size:10.5px; color:var(--forest-mid);">STATISTICAL MODEL</div><div class="font-editorial" style="font-size:18px; margin:6px 0 8px;">${T("物种敏感度分布 (SSD)", "Species Sensitivity Distribution")}</div><p style="font-size:12px; color:var(--ink-muted); margin:0;">${T("拟合 HC5 及置信区间。科学前提：同端点、同暴露时长下覆盖 ≥ 8 个不同分类群物种。", "Fits HC5 & CI. Requires ≥8 taxonomic groups under matched endpoint & duration.")}</p></div>
        <div class="soft-card" style="padding:20px 22px;"><div class="mono" style="font-size:10.5px; color:var(--forest-mid);">DOSE-RESPONSE</div><div class="font-editorial" style="font-size:18px; margin:6px 0 8px;">${T("剂量-效应拟合", "Dose-Response Modeling")}</div><p style="font-size:12px; color:var(--ink-muted); margin:0;">${T("Logistic / Weibull 模型拟合 EC50 与 BMD。科学前提：完整多浓度梯度响应序列与实测浓度校验。", "Logistic/Weibull EC50 & BMD fitting requiring multi-concentration gradient series.")}</p></div>
        <div class="soft-card" style="padding:20px 22px;"><div class="mono" style="font-size:10.5px; color:var(--forest-mid);">MULTIVARIATE</div><div class="font-editorial" style="font-size:18px; margin:6px 0 8px;">${T("PCA 与聚类分析", "PCA & Clustering")}</div><p style="font-size:12px; color:var(--ink-muted); margin:0;">${T("多化合物理化归趋与毒理特征降维聚类，识别环境行为与毒理效应的共性模式。", "Multivariate grouping across physicochemical fate and ecotoxicity profiles.")}</p></div>
        <div class="soft-card" style="padding:20px 22px;"><div class="mono" style="font-size:10.5px; color:var(--forest-mid);">MIXTURE TOXICITY</div><div class="font-editorial" style="font-size:18px; margin:6px 0 8px;">${T("混合毒性评估", "Mixture Toxicity (CA / IA)")}</div><p style="font-size:12px; color:var(--ink-muted); margin:0;">${T("基于浓度相加（CA）与独立作用（IA）模型计算复合风险商（∑RQ），区分同靶标与异靶标组合。", "Computes cumulative risk (∑RQ) via Concentration Addition and Independent Action.")}</p></div>
      </div>`;
  }
}

/* ==================== 07 方法与规范 / 08 文献与资源 ==================== */
function initMethodsAndResources() {
  const rules = [
    [
      T("R1 · 多盐形态酸当量折算", "R1 · Multi-Salt Acid Equivalent (a.e.) Conversion"),
      T(
        "区分母体酸与各商业盐形态（如草甘膦异丙胺盐/钾盐/铵盐），按分子量比值强制计算 acid_equivalent_factor，杜绝混算。",
        "Separates parent acid from commercial salts (e.g., glyphosate isopropylamine/potassium/ammonium salts) and standardizes via molecular weight ratio (acid_equivalent_factor)."
      ),
    ],
    [
      T("R2 · 原药与商业制剂毒性隔离", "R2 · Technical Grade vs. Commercial Formulation Isolation"),
      T(
        "设立独立 dim_formulation 表并标注 CBI 机密状态；生态毒性记录强制区分 technical_grade 与 commercial_formulation。",
        "Maintains a dedicated dim_formulation table with CBI flags; ecotoxicity endpoints strictly separate technical_grade from commercial_formulation."
      ),
    ],
    [
      T("R3 · 理化实验值与计算值隔离", "R3 · Experimental vs. Predicted PhysChem Separation"),
      T(
        "严禁将 PubChem XLogP3 等模型计算值混作实测实验值，fact_physicochem_fate 强制分列 experimental / predicted / regulatory_representative。",
        "Prevents mixing model-predicted values (e.g., PubChem XLogP3) with laboratory measurements by explicitly separating experimental, predicted, and regulatory_representative entries."
      ),
    ],
    [
      T("R4 · 监管状态时间线版本化", "R4 · Versioned Regulatory Event Timelines"),
      T(
        "司法与行政状态高度动态，采用多行时间线记录公布日、生效日、文号与豁免范围，永不覆盖历史轨迹。",
        "Tracks dynamic judicial and regulatory decisions as append-only timeline events with announcement dates, effective dates, legal citations, and exemptions."
      ),
    ],
    [
      T("R5 · USGS 2015 种子处理口径断层", "R5 · USGS 2015 Seed-Treatment Discontinuity Flag"),
      T(
        "2015 年起 USGS PNSP 停止统计种子处理用量，表内强制携带 seed_treatment_included_flag 与 preliminary_flag 防趋势误判。",
        "Flags the 2015 USGS PNSP methodological break (exclusion of seed treatments) via seed_treatment_included_flag and preliminary_flag to prevent trend misinterpretation."
      ),
    ],
    [
      T("R6 · WQP 监测单位统一与伪 0 值隔离", "R6 · WQP Unit Standardization & Pseudo-Zero Isolation"),
      T(
        "所有浓度统一换算至 µg/L，同时保留原始值与单位；原始 0.0 记录隔离为 PSEUDO_ZERO_REVIEW_NEEDED，严禁混入真阳性检出率。",
        "Converts all monitoring concentrations to µg/L while retaining original units; isolates raw 0.0 entries as PSEUDO_ZERO_REVIEW_NEEDED to protect true detection rates."
      ),
    ],
    [
      T("R7 · 风险基准保护目标与时间尺度绑定", "R7 · Protection Target & Time-Scale Locking for Benchmarks"),
      T(
        "计算 RQ 前强制锁定 protection_target（饮用水源 vs 纯生态）与 time_scale（慢性 AA vs 急性 MAC），杜绝 867 倍双轨错配。",
        "Locks protection_target (drinking water vs. aquatic ecosystem) and time_scale (chronic AA vs. acute MAC) before computing RQ, preventing 867-fold dual-track mismatches."
      ),
    ],
  ];
  document.getElementById("methods-rules-grid").innerHTML = rules
    .map(([t, d]) => `<div class="soft-card" style="padding:18px 20px; border-left:4px solid var(--forest);"><div style="font-weight:650; color:var(--ink); margin-bottom:5px;">${esc(t)}</div><div style="font-size:12.8px; color:var(--ink-body);">${esc(d)}</div></div>`)
    .join("");

  document.getElementById("res-sources-tbody").innerHTML = Client.getSources()
    .map(
      (s) => `
    <tr>
      <td class="mono">${esc(s.source_id)}</td>
      <td class="left">
        <strong>${s.official_url ? `<a href="${esc(s.official_url)}" target="_blank">${esc(s.source_name)} ↗</a>` : esc(s.source_name)}</strong>
        <div style="font-size:11.5px; color:var(--ink-muted);">${esc(s.organization)}</div>
      </td>
      <td style="font-size:12px;">${esc(s.covered_themes)}</td>
      <td style="font-size:12px;">${esc(s.geographic_coverage)}</td>
      <td style="font-size:12px;">${esc(s.bulk_download_support)} / ${esc(s.api_support)}</td>
      <td><span class="badge ${String(s.verification_status).includes("PASS") || String(s.verification_status).includes("Verified") ? "badge-forest" : "badge-amber"}">${esc(s.verification_status)}</span></td>
      <td class="left" style="font-size:12px;">${esc(s.limitations)}</td>
    </tr>`
    )
    .join("");
}

function switchResTab(tab, skipHash = false) {
  document.querySelectorAll("#res-subtabs .pill-tab").forEach((b) => b.classList.toggle("active", b.dataset.restab === tab));
  document.getElementById("res-view-library").style.display = tab === "library" ? "block" : "none";
  document.getElementById("res-view-sources").style.display = tab === "sources" ? "block" : "none";
  if (!skipHash && STATE.page === "resources") syncUrlHash();
}

function renderResourceLibrary() {
  safeRender(() => {
    const q = (document.getElementById("res-search-lit")?.value || "").trim().toLowerCase();
    const fAi = document.getElementById("res-f-ai")?.value || "";
    const fTopic = document.getElementById("res-f-topic")?.value || "";
    const all = Client.getLiteratureLibrary();

    const rows = all.filter((l) => {
      if (fAi && l.ai_id !== fAi) return false;
      if (fTopic && l.topic_category !== fTopic) return false;
      if (q) {
        const hay = `${l.title} ${l.authors_short || ""} ${l.journal || ""} ${l.doi || ""} ${l.pmid || ""} ${l.topic_category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    document.getElementById("res-lit-count").textContent = `${rows.length} / ${all.length}`;
    document.getElementById("res-lit-list").innerHTML = rows
      .map(
        (l) => `
      <div class="soft-card" style="padding:16px 20px; margin-bottom:12px; display:flex; justify-content:space-between; align-items:center; gap:16px; flex-wrap:wrap;">
        <div style="flex:1; min-width:260px;">
          <div style="font-weight:600; color:var(--ink); margin-bottom:5px;">
            ${l.is_milestone_flag ? `<span class="badge badge-amber" style="margin-right:6px;">★ ${T("里程碑", "Milestone")}</span>` : ""}
            ${esc(l.title)}
          </div>
          <div style="font-size:12px; color:var(--ink-muted);">
            <span class="badge badge-forest">${esc(STATE.lang === "en" ? l.ai_name_en : l.ai_name_zh)}</span>
            <span class="badge badge-warm">${esc(l.topic_category)}</span>
            <span style="margin-left:6px;">${esc(l.authors_short || "")} · ${esc(l.journal || "")} (${esc(l.pub_date || "")})</span>
            ${l.pmid ? ` · <span class="mono">PMID: ${esc(l.pmid)}</span>` : ""}
            ${l.doi ? ` · <a class="mono" href="https://doi.org/${esc(l.doi)}" target="_blank">DOI: ${esc(l.doi)} ↗</a>` : ""}
          </div>
        </div>
        <div>
          ${
            l.extracted_data_count > 0
              ? `<button type="button" class="btn-forest btn-sm" onclick="navigate('database', {dcTab:'lit-data', doiFilter:'${esc(l.doi || l.pmid || "")}', includeUnverified:true})">${T(`查看已提取 ${l.extracted_data_count} 条数据 →`, `View ${l.extracted_data_count} Extracts →`)}</button>`
              : `<span class="badge badge-warm">${T("文献目录归档", "Indexed")}</span>`
          }
        </div>
      </div>`
      )
      .join("");
  }, "res-lit-list");
}

/* ==================== SVG 科研图表引擎 ==================== */
function renderUsageLineSvg(containerId, rows, color) {
  const el = document.getElementById(containerId);
  if (!el || !rows.length) return;
  const W = 560, H = 245, pad = { l: 64, r: 24, t: 24, b: 36 };
  const maxVal = Math.max(...rows.map((r) => r.high_tonnes)) * 1.12;
  const years = rows.map((r) => r.year);
  const x = (yr) => pad.l + ((yr - years[0]) / Math.max(1, years[years.length - 1] - years[0])) * (W - pad.l - pad.r);
  const y = (v) => H - pad.b - (v / maxVal) * (H - pad.t - pad.b);
  const highPts = rows.map((r) => `${x(r.year).toFixed(1)},${y(r.high_tonnes).toFixed(1)}`).join(" ");
  const lowPts = rows.map((r) => `${x(r.year).toFixed(1)},${y(r.low_tonnes).toFixed(1)}`).join(" ");
  const bandPts = highPts + " " + [...rows].reverse().map((r) => `${x(r.year).toFixed(1)},${y(r.low_tonnes).toFixed(1)}`).join(" ");
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => maxVal * t);

  el.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}">
      ${ticks.map((tv) => `<line x1="${pad.l}" y1="${y(tv)}" x2="${W - pad.r}" y2="${y(tv)}" stroke="#EFECE4"/><text x="${pad.l - 8}" y="${y(tv) + 4}" text-anchor="end" font-size="10.5" fill="#6A7C72">${fmtNum(tv, 0)}</text>`).join("")}
      <line x1="${x(2015)}" y1="${pad.t}" x2="${x(2015)}" y2="${H - pad.b}" stroke="#965A42" stroke-dasharray="4 3" stroke-width="1.4"/>
      <text x="${x(2015) + 5}" y="${pad.t + 12}" font-size="10.5" fill="#965A42" font-weight="600">${T("2015 起剔除种子处理", "Seed treatment excluded (2015)")}</text>
      <polygon points="${bandPts}" fill="${color}" fill-opacity="0.16"/>
      <polyline points="${highPts}" fill="none" stroke="${color}" stroke-width="2.4"/>
      <polyline points="${lowPts}" fill="none" stroke="${color}" stroke-width="1.5" stroke-dasharray="4 2"/>
      ${rows.map((r) => `<text x="${x(r.year)}" y="${H - 12}" text-anchor="middle" font-size="11" fill="#394A41">${r.year}${r.preliminary_flag ? "*" : ""}</text><circle cx="${x(r.year)}" cy="${y(r.high_tonnes)}" r="4.5" fill="${color}" stroke="#fff" stroke-width="1.6" style="cursor:pointer;" onmousemove="showTip(event, '<strong>${r.year} (${esc(r.ai_name_zh)})</strong><br/>High: ${fmtNum(r.high_tonnes, 1)} t<br/>Low: ${fmtNum(r.low_tonnes, 1)} t<br/>Counties: ${r.county_count}')" onmouseleave="hideTip()"/>`).join("")}
    </svg>`;
}

function renderTopStatesSvg(containerId, states, color) {
  const el = document.getElementById(containerId);
  if (!el || !states.length) return;
  const W = 540, H = 245, pad = { l: 108, r: 58, t: 10, b: 18 };
  const maxVal = Math.max(...states.map((s) => s.total_high_tonnes_7yr)) * 1.06;
  const rowH = (H - pad.t - pad.b) / states.length;
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${states.map((s, i) => {
    const yPos = pad.t + i * rowH + 3;
    const bw = ((s.total_high_tonnes_7yr / maxVal) * (W - pad.l - pad.r)).toFixed(1);
    return `<text x="${pad.l - 8}" y="${yPos + rowH * 0.56}" text-anchor="end" font-size="11" fill="#394A41">${esc(s.state_label)}</text><rect x="${pad.l}" y="${yPos}" width="${bw}" height="${Math.max(10, rowH - 6)}" rx="4" fill="${color}" fill-opacity="0.82" style="cursor:pointer;" onmousemove="showTip(event, '<strong>${esc(s.state_label)}</strong><br/>7yr High: ${fmtNum(s.total_high_tonnes_7yr, 1)} t<br/>2019 High: ${fmtNum(s.y2019_high_tonnes, 1)} t')" onmouseleave="hideTip()"/><text x="${pad.l + Number(bw) + 6}" y="${yPos + rowH * 0.56}" font-size="10.5" fill="#6A7C72">${fmtNum(s.total_high_tonnes_7yr, 0)}</text>`;
  }).join("")}</svg>`;
}

function renderConcStripSvg(containerId, values, benchmarkVal, bmName) {
  const el = document.getElementById(containerId);
  if (!el || !values.length) return;
  const W = 780, H = 98, pad = { l: 42, r: 28, t: 24, b: 28 };
  const allPos = [...values, benchmarkVal].filter((v) => v > 0);
  const minExp = Math.floor(Math.log10(Math.min(...allPos))) - 0.4;
  const maxExp = Math.ceil(Math.log10(Math.max(...allPos))) + 0.4;
  const x = (v) => pad.l + ((Math.log10(v) - minExp) / Math.max(0.5, maxExp - minExp)) * (W - pad.l - pad.r);
  const ticks = [];
  for (let e = Math.ceil(minExp); e <= Math.floor(maxExp); e++) ticks.push(Math.pow(10, e));
  const bx = x(benchmarkVal);

  el.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}">
      <line x1="${pad.l}" y1="${H - pad.b}" x2="${W - pad.r}" y2="${H - pad.b}" stroke="#C9D3CC"/>
      ${ticks.map((tv) => `<line x1="${x(tv)}" y1="${pad.t}" x2="${x(tv)}" y2="${H - pad.b}" stroke="#EFECE4"/><text x="${x(tv)}" y="${H - 10}" text-anchor="middle" font-size="10" fill="#6A7C72">${tv < 0.01 ? tv.toExponential(0) : tv}</text>`).join("")}
      ${values.map((v, i) => `<circle cx="${x(v).toFixed(1)}" cy="${((pad.t + (H - pad.b)) / 2 + (((i * 19) % 24) - 12)).toFixed(1)}" r="3.6" fill="${v > benchmarkVal ? "#843838" : "#214234"}" fill-opacity="0.74" style="cursor:pointer;" onmousemove="showTip(event, 'Conc: <strong>${v} µg/L</strong><br/>RQ = <strong>${fmtNum(v / benchmarkVal, 2)}</strong>')" onmouseleave="hideTip()"/>`).join("")}
      <line x1="${bx.toFixed(1)}" y1="${pad.t - 6}" x2="${bx.toFixed(1)}" y2="${H - pad.b}" stroke="#843838" stroke-width="2" stroke-dasharray="4 2"/>
      <text x="${Math.min(W - 150, Math.max(pad.l + 4, bx + 5))}" y="${pad.t - 8}" font-size="10.5" fill="#843838" font-weight="650">${benchmarkVal} µg/L</text>
    </svg>`;
}

function renderCompareUsageSvg(containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const chlor = Client.getUsageAnnual("AI_CHLORPYRIFOS");
  const gly = Client.getUsageAnnual("AI_GLYPHOSATE");
  const years = [2013, 2014, 2015, 2016, 2017, 2018, 2019];
  const W = 760, H = 250, pad = { l: 68, r: 24, t: 24, b: 36 };
  const isLog = STATE.usageScale === "log";
  const x = (yr) => pad.l + ((yr - 2013) / 6) * (W - pad.l - pad.r);
  const y = (v) => isLog ? H - pad.b - ((Math.log10(Math.max(100, v)) - 2.8) / 2.5) * (H - pad.t - pad.b) : H - pad.b - (v / 145000) * (H - pad.t - pad.b);
  const ticks = isLog ? [1000, 5000, 10000, 50000, 100000] : [0, 35000, 70000, 105000, 140000];
  const pts = (arr) => arr.map((r) => `${x(r.year).toFixed(1)},${y(r.high_tonnes).toFixed(1)}`).join(" ");

  el.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}">
      ${ticks.map((tv) => `<line x1="${pad.l}" y1="${y(tv)}" x2="${W - pad.r}" y2="${y(tv)}" stroke="#EFECE4"/><text x="${pad.l - 8}" y="${y(tv) + 4}" text-anchor="end" font-size="10.5" fill="#6A7C72">${fmtNum(tv, 0)}</text>`).join("")}
      <line x1="${x(2015)}" y1="${pad.t}" x2="${x(2015)}" y2="${H - pad.b}" stroke="#965A42" stroke-dasharray="4 3" stroke-width="1.4"/>
      <polyline points="${pts(gly)}" fill="none" stroke="#3C6E58" stroke-width="2.5"/>
      <polyline points="${pts(chlor)}" fill="none" stroke="#843838" stroke-width="2.5"/>
      ${years.map((yr) => `<text x="${x(yr)}" y="${H - 12}" text-anchor="middle" font-size="11" fill="#394A41">${yr}</text>`).join("")}
      ${gly.map((r) => `<circle cx="${x(r.year)}" cy="${y(r.high_tonnes)}" r="4.2" fill="#3C6E58" stroke="#fff" stroke-width="1.5" style="cursor:pointer;" onmousemove="showTip(event, '<strong>${r.year} Glyphosate</strong><br/>${fmtNum(r.high_tonnes, 0)} t (kg_ae)')" onmouseleave="hideTip()"/>`).join("")}
      ${chlor.map((r) => `<circle cx="${x(r.year)}" cy="${y(r.high_tonnes)}" r="4.2" fill="#843838" stroke="#fff" stroke-width="1.5" style="cursor:pointer;" onmousemove="showTip(event, '<strong>${r.year} Chlorpyrifos</strong><br/>${fmtNum(r.high_tonnes, 0)} t (kg_ai)')" onmouseleave="hideTip()"/>`).join("")}
    </svg>`;
}

function renderAmpaScatterSvg(containerId, points) {
  const el = document.getElementById(containerId);
  if (!el || !points.length) return;
  const W = 720, H = 300, pad = { l: 58, r: 28, t: 20, b: 42 };
  const minV = 0.01, maxV = 2.0;
  const lx = (v) => pad.l + ((Math.log10(Math.max(minV, v)) - Math.log10(minV)) / (Math.log10(maxV) - Math.log10(minV))) * (W - pad.l - pad.r);
  const ly = (v) => H - pad.b - ((Math.log10(Math.max(minV, v)) - Math.log10(minV)) / (Math.log10(maxV) - Math.log10(minV))) * (H - pad.t - pad.b);
  const ticks = [0.01, 0.05, 0.1, 0.5, 1.0];

  el.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}">
      ${ticks.map((t) => `<line x1="${lx(t)}" y1="${pad.t}" x2="${lx(t)}" y2="${H - pad.b}" stroke="#EFECE4"/><text x="${lx(t)}" y="${H - pad.b + 15}" text-anchor="middle" font-size="10.5" fill="#6A7C72">${t}</text><line x1="${pad.l}" y1="${ly(t)}" x2="${W - pad.r}" y2="${ly(t)}" stroke="#EFECE4"/><text x="${pad.l - 8}" y="${ly(t) + 4}" text-anchor="end" font-size="10.5" fill="#6A7C72">${t}</text>`).join("")}
      <line x1="${lx(minV)}" y1="${ly(minV)}" x2="${lx(maxV)}" y2="${ly(maxV)}" stroke="#7A8B81" stroke-dasharray="5 3" stroke-width="1.4"/>
      ${points.map((p) => `<circle cx="${lx(p.gly_ug_l).toFixed(1)}" cy="${ly(p.ampa_ug_l).toFixed(1)}" r="4.2" fill="${p.ampa_ug_l > p.gly_ug_l ? "#965A42" : "#214234"}" fill-opacity="0.78" stroke="#fff" stroke-width="0.9" style="cursor:pointer;" onmousemove="showTip(event, '<strong>${esc(p.site_name)}</strong><br/>${esc(p.activity_date)}<br/>GLY: ${p.gly_ug_l} µg/L · AMPA: ${p.ampa_ug_l} µg/L<br/>Ratio: <strong>${p.ratio}×</strong>')" onmouseleave="hideTip()"/>`).join("")}
    </svg>`;
}

/* ==================== 初始化 ==================== */
function init() {
  if (!Client.isReady()) {
    document.getElementById("main-content").innerHTML = `<div class="wrap page-pad"><div class="notice notice-rust">${T("未加载到本地数据包，请先运行 scripts/export_atlas_demo_data.py。", "Data bundle missing.")}</div></div>`;
    return;
  }
  applyI18n();
  initMapPanning("hero");
  initMapPanning("atlas");
  initMethodsAndResources();
  window.addEventListener("hashchange", () => { applyHashRoute(); });
  if (!applyHashRoute()) {
    syncUrlHash();
  }
  refreshActiveView();
  updateCompareBar();
}

init();
