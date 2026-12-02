/**
 * PestiTox Atlas 独立数据读取层（Data Client）
 * 当前模式：static（从本地 SQLite 导出的 atlas_demo_bundle.js 读取）
 * 后续数据扩容时，可按模块拆分按需异步加载或无缝切换动态后端 API，无需重构前端页面。
 */
(function (global) {
  const mode = "static";

  function safeRead(getter, fallback) {
    try {
      const b = global.PESTITOX_ATLAS_DATA;
      if (!b) return fallback;
      const res = getter(b);
      return res === undefined || res === null ? fallback : res;
    } catch (err) {
      console.error("[AtlasDataClient] 数据读取异常:", err);
      return fallback;
    }
  }

  const AtlasDataClient = {
    mode,
    isReady() { return Boolean(global.PESTITOX_ATLAS_DATA); },
    getMeta() { return safeRead((b) => b.meta, { total_rows: 0, table_counts: {} }); },
    getActiveIngredients() { return safeRead((b) => b.active_ingredients, []); },
    getChemicalEntities(aiId) {
      return safeRead((b) => {
        const list = b.chemical_entities || [];
        return aiId ? list.filter((x) => x.ai_id === aiId) : list;
      }, []);
    },
    getFormulations(aiId) {
      return safeRead((b) => {
        const list = b.formulations || [];
        return aiId ? list.filter((x) => x.ai_id === aiId) : list;
      }, []);
    },
    getPhysicochemFate(aiId) {
      return safeRead((b) => {
        const list = b.physicochem_fate || [];
        return aiId ? list.filter((x) => x.ai_id === aiId) : list;
      }, []);
    },
    getRegulatoryTimeline(aiId) {
      return safeRead((b) => {
        const list = b.regulatory_timeline || [];
        return aiId ? list.filter((x) => x.ai_id === aiId) : list;
      }, []);
    },
    getUsageAnnual(aiId) {
      return safeRead((b) => {
        const list = b.usage_annual || [];
        return aiId ? list.filter((x) => x.ai_id === aiId) : list;
      }, []);
    },
    getUsageTopStates(aiId) {
      return safeRead((b) => {
        const map = b.usage_top_states || {};
        return aiId ? (map[aiId] || []) : map;
      }, aiId ? [] : {});
    },
    getMonitoringSummary(aiId) {
      return safeRead((b) => {
        const list = b.monitoring_summary || [];
        return aiId ? list.filter((x) => x.ai_id === aiId) : list;
      }, []);
    },
    getMonitoringDetects() { return safeRead((b) => b.monitoring_detects, []); },
    getExternalSnapshots(aiId) {
      return safeRead((b) => {
        const list = b.monitoring_external_snapshots || [];
        return aiId ? list.filter((x) => x.ai_id === aiId) : list;
      }, []);
    },
    getAmpaCooccurrence() { return safeRead((b) => b.ampa_cooccurrence, {}); },
    getRiskBenchmarks(chemId) {
      return safeRead((b) => {
        const list = b.risk_benchmarks || [];
        return chemId ? list.filter((x) => x.chem_id === chemId) : list;
      }, []);
    },
    getRqMatrix() { return safeRead((b) => b.rq_matrix, []); },
    getMechanismsAop(aiId) {
      return safeRead((b) => {
        const list = b.mechanisms_aop || [];
        return aiId ? list.filter((x) => x.ai_id === aiId) : list;
      }, []);
    },
    getLitExtracted(aiId) {
      return safeRead((b) => {
        const list = b.lit_extracted || [];
        return aiId ? list.filter((x) => x.ai_id === aiId) : list;
      }, []);
    },
    getUnifiedEcotox() { return safeRead((b) => b.unified_ecotox, []); },
    getLiteratureLibrary(aiId) {
      return safeRead((b) => {
        const list = b.literature_library || [];
        return aiId ? list.filter((x) => x.ai_id === aiId) : list;
      }, []);
    },
    getSources() { return safeRead((b) => b.sources, []); },
    getCountryProfiles() { return safeRead((b) => b.country_profiles, []); },
    getCountryProfileById(regionId) {
      return safeRead((b) => (b.country_profiles || []).find((x) => x.region_id === regionId) || null, null);
    },
    // 标准分国施用量热图接口（后续扩展其他国家分省/州数据时直接在此注册）
    getAvailableUsageCountries() {
      return safeRead((b) => {
        const list = [];
        if (b.usage_state_by_year && Object.keys(b.usage_state_by_year).length) {
          list.push({ code: "US", nameZh: "美国 · 分州热图", nameEn: "United States (State-level)" });
        }
        return list;
      }, []);
    },
    getCountryUsageMap(countryCode, aiId, year) {
      return safeRead((b) => {
        if (countryCode !== "US") return null;
        const aiMap = (b.usage_state_by_year || {})[aiId] || {};
        const years = Object.keys(aiMap).map(Number).sort((a, c) => a - c);
        if (!years.length) return null;
        const clampedYr = Math.min(years[years.length - 1], Math.max(years[0], Number(year)));
        const byAdminCode = aiMap[String(clampedYr)] || {};
        // 使用该农药 7 年全州最大单年高值作为统一色阶上限，使跨年份拖动时颜色深浅真实可比
        let globalMax = 1;
        Object.values(aiMap).forEach((yrObj) => {
          Object.values(yrObj).forEach((st) => {
            if (st.high_tonnes > globalMax) globalMax = st.high_tonnes;
          });
        });
        const sample = Object.values(byAdminCode)[0];
        return {
          countryCode: "US",
          adminLevel: "state",
          year: clampedYr,
          unit: sample?.basis_unit || "kg",
          globalMaxHighTonnes: globalMax,
          byAdminCode,
        };
      }, null);
    },
  };

  global.AtlasDataClient = AtlasDataClient;
})(window);
