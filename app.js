const DATA = window.NEOCON_DATA;
const WINNERS = DATA.winners;
const EXHIBITORS = DATA.exhibitors;
const $ = (id) => document.getElementById(id);

const dims = {
  awardReason: "为什么获奖",
  productType: "产品细分类型",
  inferredMaterial: "材质判断",
  inferredAppearance: "外观风格",
  inferredColor: "颜色策略",
  sizeScale: "尺寸尺度",
  inferredStructure: "结构方式",
  innovationPoint: "创新点",
  differentiation: "差异化",
  styleTrend: "风格趋势",
  materialTrend: "材质趋势",
  colorTrend: "颜色趋势",
  formTrend: "结构趋势",
  strategicRole: "战略角色分配",
  brandNiche: "品牌生态位",
  categoryInnovation: "品类创新性",
  competitiveDNA: "竞争 DNA",
  profitModel: "盈利模型"
};

const state = {
  year: "all",
  cat: "all",
  subcat: "all",
  award: "all",
  brand: "all",
  q: "",
  chart: "category",
  table: false,
  page: "galleryPage",
  segmentCategory: "Furniture",
  segmentYear: "all",
  segmentType: "all"
};

const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  "\"": "&quot;",
  "'": "&#39;"
}[c]));
const uniq = (arr) => [...new Set(arr.filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b)));

function setOptions(id, values, label) {
  $(id).innerHTML = `<option value="all">${label}</option>` + values.map((v) => `<option>${esc(v)}</option>`).join("");
}

function init() {
  setOptions("year", uniq(WINNERS.map((w) => String(w.year))), "全部年份");
  setOptions("cat", uniq(WINNERS.map((w) => w.category)), "全部品类");
  updateGallerySubcategoryOptions();
  setOptions("award", uniq(WINNERS.map((w) => w.award)), "全部奖项");
  setOptions("brand", uniq(WINNERS.map((w) => w.exhibitor)), "全部品牌");

  $("segmentCategory").innerHTML = uniq(WINNERS.map((w) => w.category)).map((v) => `<option>${esc(v)}</option>`).join("");
  $("segmentCategory").value = state.segmentCategory;
  setOptions("segmentYear", uniq(WINNERS.map((w) => String(w.year))), "全部年份");
  updateSegmentTypeOptions();

  ["year", "award", "brand", "subcat"].forEach((id) => {
    $(id).addEventListener("change", (event) => {
      state[id] = event.target.value;
      render();
    });
  });
  $("cat").addEventListener("change", (event) => {
    state.cat = event.target.value;
    state.subcat = "all";
    updateGallerySubcategoryOptions();
    render();
  });
  $("filterToggle").addEventListener("click", () => {
    $("galleryPage").classList.toggle("filters-collapsed");
    $("filterToggle").textContent = $("galleryPage").classList.contains("filters-collapsed") ? "展开筛选" : "收起筛选";
  });
  $("segmentFilterToggle").addEventListener("click", () => {
    $("segmentPage").classList.toggle("filters-collapsed");
    $("segmentFilterToggle").textContent = $("segmentPage").classList.contains("filters-collapsed") ? "展开筛选" : "收起筛选";
  });
  $("q").addEventListener("input", (event) => {
    state.q = event.target.value.toLowerCase();
    render();
  });
  document.querySelectorAll(".tab").forEach((button) => {
    button.addEventListener("click", () => {
      state.chart = button.dataset.chart;
      document.querySelectorAll(".tab").forEach((x) => x.classList.toggle("on", x === button));
      render();
    });
  });
  document.querySelectorAll(".page-tab").forEach((button) => {
    button.addEventListener("click", () => {
      state.page = button.dataset.page;
      document.querySelectorAll(".page-tab").forEach((x) => x.classList.toggle("on", x === button));
      document.querySelectorAll(".page").forEach((page) => page.classList.toggle("active", page.id === state.page));
      render();
    });
  });
  $("tableBtn").addEventListener("click", () => {
    state.table = !state.table;
    renderProducts(filteredRows());
  });
  $("segmentCategory").addEventListener("change", (event) => {
    state.segmentCategory = event.target.value;
    state.segmentType = "all";
    updateSegmentTypeOptions();
    renderSegments();
  });
  $("segmentYear").addEventListener("change", (event) => {
    state.segmentYear = event.target.value;
    state.segmentType = "all";
    updateSegmentTypeOptions();
    renderSegments();
  });
  $("segmentType").addEventListener("change", (event) => {
    state.segmentType = event.target.value;
    renderSegments();
  });
  $("mq").addEventListener("input", renderMonitor);
  $("close").addEventListener("click", () => $("dialog").close());
  render();
  renderMonitor();
}

function filteredRows() {
  return WINNERS.filter((w) => {
    const haystack = [
      w.exhibitor,
      w.product,
      w.category,
      w.subCategory,
      w.award,
      w.booth,
      Object.values(w.analysis || {}).join(" ")
    ].join(" ").toLowerCase();
    return (state.year === "all" || String(w.year) === state.year)
      && (state.cat === "all" || w.category === state.cat)
      && (state.subcat === "all" || (w.analysis?.productType || w.subCategory) === state.subcat)
      && (state.award === "all" || w.award === state.award)
      && (state.brand === "all" || w.exhibitor === state.brand)
      && (!state.q || haystack.includes(state.q));
  }).sort((a, b) => b.awardScore - a.awardScore || b.year - a.year || a.exhibitor.localeCompare(b.exhibitor));
}

function countBy(rows, getter) {
  return rows.reduce((map, row) => {
    const key = getter(row) || "未标注";
    map[key] = (map[key] || 0) + 1;
    return map;
  }, {});
}

function render() {
  const rows = filteredRows();
  renderGallery(rows);
  renderSegments();
  renderMonitor();
}

function renderGallery(rows) {
  $("kpis").innerHTML = [
    ["获奖记录", rows.length],
    ["品牌", uniq(rows.map((x) => x.exhibitor)).length],
    ["品类", uniq(rows.map((x) => x.category)).length],
    ["有图产品", rows.filter((x) => x.imageUrl).length]
  ].map(([label, value]) => `<article><b>${value}</b><span>${label}</span></article>`).join("");
  renderChart(rows);
  renderInsights(rows);
  renderTrendBoard(rows);
  renderProducts(rows);
}

function renderChart(rows) {
  const map = countBy(rows, (w) => state.chart === "award" ? w.award : state.chart === "brand" ? w.exhibitor : w.category);
  const entries = Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 12);
  const max = Math.max(1, ...entries.map((x) => x[1]));
  $("chart").innerHTML = entries.map(([label, value]) => `
    <div class="bar">
      <div class="label" title="${esc(label)}">${esc(label)}</div>
      <div class="track"><div class="fill" style="width:${Math.round(value / max * 100)}%"></div></div>
      <b>${value}</b>
    </div>
  `).join("");
}

function renderInsights(rows) {
  const topCat = Object.entries(countBy(rows, (w) => w.category)).sort((a, b) => b[1] - a[1])[0];
  const topAward = Object.entries(countBy(rows, (w) => w.award)).sort((a, b) => b[1] - a[1])[0];
  const topSubcat = Object.entries(countBy(rows, (w) => w.analysis?.productType || w.subCategory)).sort((a, b) => b[1] - a[1])[0];
  const yearSpan = uniq(rows.map((w) => String(w.year))).join(" / ") || "无";
  $("insights").innerHTML = [
    ["当前年份", yearSpan],
    ["主导品类", topCat ? `${topCat[0]}：${topCat[1]} 条` : "无"],
    ["主导子类别", topSubcat ? `${topSubcat[0]}：${topSubcat[1]} 条` : "无"],
    ["奖项结构", topAward ? `${topAward[0]} 最多` : "无"],
    ["数据口径", "获奖原因为基于奖项、细分品类、产品名与公开字段的市场推断；不是 NeoCon 官方评语。"]
  ].map(([title, body]) => `<div class="insight"><b>${esc(title)}</b><p>${esc(body)}</p></div>`).join("");
}

function updateGallerySubcategoryOptions() {
  const rows = WINNERS.filter((w) => state.cat === "all" || w.category === state.cat);
  const types = uniq(rows.map((w) => w.analysis?.productType || w.subCategory));
  $("subcat").innerHTML = `<option value="all">全部子类别</option>` + types.map((v) => `<option>${esc(v)}</option>`).join("");
  $("subcat").value = state.subcat;
}

function topText(rows, key, limit = 4) {
  return Object.entries(countBy(rows, (w) => w.analysis?.[key]))
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);
}

function renderTrendBoard(rows) {
  const groups = [
    ["风格", "inferredAppearance"],
    ["材质", "inferredMaterial"],
    ["颜色", "inferredColor"],
    ["结构", "inferredStructure"]
  ];
  $("trendBoard").innerHTML = groups.map(([label, key]) => `
    <article class="trend-card">
      <h3>${label}趋势</h3>
      ${topText(rows, key).map(([text, value]) => `<div class="trend-line"><span>${esc(text)}</span><b>${value}</b></div>`).join("")}
    </article>
  `).join("");
}

function card(w) {
  return `
    <article class="card">
      <figure><img loading="lazy" src="${esc(w.imageUrl)}" alt="${esc(w.imageAlt)}"></figure>
      <div class="body">
        <div class="pills">
          <span class="pill year">${w.year}</span>
          <span class="pill award">${esc(w.award)}</span>
          <span class="pill">${esc(w.analysis?.productType || w.subCategory)}</span>
        </div>
        <h3>${esc(w.product)}</h3>
        <div class="brand">${esc(w.exhibitor)}</div>
        <div class="sub">${esc(w.category)} / ${esc(w.subCategory)} · Booth ${esc(w.booth || "N/A")}</div>
        <div class="reason"><b>为什么获奖</b><p>${esc(w.analysis?.awardReason || "")}</p></div>
        <div class="metrics">
          <div class="metric"><span>材质</span><b>${esc(w.analysis?.inferredMaterial || "")}</b></div>
          <div class="metric"><span>结构 / 创新</span><b>${esc(w.analysis?.innovationPoint || "")}</b></div>
        </div>
        <div class="links">
          <button class="primary" onclick="detail('${w.id}')">详细分析</button>
          <a href="${esc(w.awardLink)}" target="_blank">获奖链接</a>
          <a href="${esc(w.productSearchUrl)}" target="_blank">产品链接</a>
          ${w.websiteUrl ? `<a href="${esc(w.websiteUrl)}" target="_blank">官网</a>` : ""}
        </div>
      </div>
    </article>
  `;
}

function renderProducts(rows) {
  $("count").textContent = `${rows.length} 条匹配记录；数据生成于 ${new Date(DATA.generatedAt).toLocaleString()}`;
  $("cards").classList.toggle("hide", state.table);
  $("table").classList.toggle("hide", !state.table);
  $("tableBtn").textContent = state.table ? "切换图库" : "切换表格";
  $("cards").innerHTML = rows.map(card).join("");
  $("table").innerHTML = `<table>
    <thead><tr><th>图</th><th>年份</th><th>品牌</th><th>产品</th><th>细分</th><th>奖项</th><th>获奖原因/创新点</th><th>链接</th></tr></thead>
    <tbody>${rows.map((w) => `
      <tr>
        <td><img src="${esc(w.imageUrl)}" alt=""></td>
        <td>${w.year}</td>
        <td>${esc(w.exhibitor)}</td>
        <td>${esc(w.product)}</td>
        <td>${esc(w.analysis?.productType || w.subCategory)}</td>
        <td>${esc(w.award)}</td>
        <td><b>${esc(w.analysis?.awardReason || "")}</b><br>${esc(w.analysis?.innovationPoint || "")}</td>
        <td><a target="_blank" href="${esc(w.awardLink)}">Award</a><br><a target="_blank" href="${esc(w.productSearchUrl)}">Product</a></td>
      </tr>
    `).join("")}</tbody>
  </table>`;
}

function updateSegmentTypeOptions() {
  const rows = WINNERS.filter((w) => w.category === state.segmentCategory
    && (state.segmentYear === "all" || String(w.year) === state.segmentYear));
  const types = uniq(rows.map((w) => w.analysis?.productType || w.subCategory));
  $("segmentType").innerHTML = `<option value="all">全部细分</option>` + types.map((v) => `<option>${esc(v)}</option>`).join("");
  $("segmentType").value = state.segmentType;
}

function segmentRows() {
  return WINNERS.filter((w) => {
    const type = w.analysis?.productType || w.subCategory;
    return w.category === state.segmentCategory
      && (state.segmentYear === "all" || String(w.year) === state.segmentYear)
      && (state.segmentType === "all" || type === state.segmentType);
  }).sort((a, b) => (a.analysis?.productType || "").localeCompare(b.analysis?.productType || "") || b.year - a.year);
}

function renderSegments() {
  if (!$("segmentGroups")) return;
  const rows = segmentRows();
  const typeMap = countBy(rows, (w) => w.analysis?.productType || w.subCategory);
  const materialMap = countBy(rows, (w) => w.analysis?.inferredMaterial);
  const colorMap = countBy(rows, (w) => w.analysis?.inferredColor);
  const sizeMap = countBy(rows, (w) => w.analysis?.sizeScale);
  const structureMap = countBy(rows, (w) => w.analysis?.inferredStructure);
  const sampleProducts = (key) => {
    const top = topEntry(rows, (w) => w.analysis?.[key]);
    const products = rows.filter((w) => w.analysis?.[key] === top).map((w) => w.product).filter(Boolean).slice(0, 3).join(" / ");
    return top === "无" ? "无" : `${top}（代表：${products || "未标注"}）`;
  };
  $("segmentSummary").innerHTML = [
    ["年份范围", state.segmentYear === "all" ? "全部年份" : state.segmentYear],
    ["产品数", rows.length],
    ["细分类型", Object.keys(typeMap).length],
    ["主要材质", sampleProducts("inferredMaterial")],
    ["主要颜色", sampleProducts("inferredColor")],
    ["主要尺寸", sampleProducts("sizeScale")],
    ["主要结构", sampleProducts("inferredStructure")]
  ].map(([label, value]) => `<article><span>${esc(label)}</span><b>${esc(value)}</b></article>`).join("");

  const groups = Object.entries(rows.reduce((map, row) => {
    const key = row.analysis?.productType || row.subCategory || "未标注";
    (map[key] ||= []).push(row);
    return map;
  }, {})).sort((a, b) => b[1].length - a[1].length);

  $("segmentGroups").innerHTML = groups.map(([type, items]) => {
    const topMaterials = topText(items, "inferredMaterial", 2).map(([x]) => x).join(" / ");
    const topStyles = topText(items, "inferredAppearance", 2).map(([x]) => x).join(" / ");
    const topColors = topText(items, "inferredColor", 2).map(([x]) => x).join(" / ");
    const topSizes = topText(items, "sizeScale", 2).map(([x]) => x).join(" / ");
    const topStructures = topText(items, "inferredStructure", 2).map(([x]) => x).join(" / ");
    const topInnovation = topText(items, "innovationPoint", 1).map(([x]) => x).join("");
    const topDiff = topText(items, "differentiation", 1).map(([x]) => x).join("");
    return `
      <article class="segment-group">
        <div class="segment-head">
          <div>
            <h3>${esc(type)}</h3>
            <p>${items.length} 个获奖产品；代表品牌：${esc(uniq(items.map((x) => x.exhibitor)).slice(0, 6).join(" / "))}</p>
          </div>
          <button onclick="setSegmentType('${esc(type)}')">只看此类</button>
        </div>
        <div class="segment-grid">
          <div><span>风格</span>${esc(topStyles)}</div>
          <div><span>材质</span>${esc(topMaterials)}</div>
          <div><span>尺寸尺度</span>${esc(topSizes)}</div>
          <div><span>颜色</span>${esc(topColors)}</div>
          <div><span>结构</span>${esc(topStructures)}</div>
          <div><span>创新点</span>${esc(topInnovation)}</div>
          <div><span>差异化</span>${esc(topDiff)}</div>
        </div>
        <div class="segment-products">
          ${items.slice(0, 12).map((w) => `
            <button class="segment-product" onclick="detail('${w.id}')">
              <img src="${esc(w.imageUrl)}" alt="">
              <strong>${esc(w.product)}</strong>
              <span>${esc(w.exhibitor)} · ${w.year} · ${esc(w.award)}</span>
            </button>
          `).join("")}
        </div>
      </article>
    `;
  }).join("");
}

function topEntry(rows, getter) {
  return Object.entries(countBy(rows, getter)).sort((a, b) => b[1] - a[1])[0]?.[0] || "无";
}

window.setSegmentType = (type) => {
  state.segmentType = type;
  $("segmentType").value = type;
  renderSegments();
};

window.setDetailImageMode = (mode) => {
  const media = document.querySelector(".detail-media");
  if (!media) return;
  media.classList.remove("mode-contain", "mode-square", "mode-zoom");
  media.classList.add(`mode-${mode}`);
};

window.detail = (id) => {
  const w = WINNERS.find((x) => x.id === id);
  $("detail").innerHTML = `
    <div class="detail">
      <div class="detail-media mode-contain">
        <img src="${esc(w.imageUrl)}" alt="${esc(w.imageAlt)}">
        <div class="image-tools">
          <button onclick="setDetailImageMode('contain')">全图</button>
          <button onclick="setDetailImageMode('square')">1:1</button>
          <button onclick="setDetailImageMode('zoom')">放大</button>
          <a href="${esc(w.imageUrl)}" target="_blank">原图</a>
        </div>
      </div>
      <div class="body">
        <div class="pills"><span class="pill year">${w.year}</span><span class="pill award">${esc(w.award)}</span></div>
        <h2>${esc(w.product)}</h2>
        <div class="brand">${esc(w.exhibitor)}</div>
        <p>${esc(`${w.category} / ${w.subCategory}`)}</p>
        <section class="detail-reason"><h3>为什么获奖</h3><p>${esc(w.analysis?.awardReason || "")}</p></section>
        <div class="grid">
          ${Object.entries(dims).filter(([key]) => key !== "awardReason").map(([key, label]) => `<div class="box"><span>${label}</span>${esc(w.analysis?.[key] || "")}</div>`).join("")}
        </div>
        <div class="links">
          <a class="primary" target="_blank" href="${esc(w.awardLink)}">NeoCon 获奖页</a>
          <a target="_blank" href="${esc(w.productSearchUrl)}">产品检索</a>
          ${w.exhibitorProfileUrl ? `<a target="_blank" href="${esc(w.exhibitorProfileUrl)}">NeoCon 品牌页</a>` : ""}
        </div>
      </div>
    </div>
  `;
  $("dialog").showModal();
};

function renderMonitor() {
  const q = ($("mq").value || "").toLowerCase();
  const rows = EXHIBITORS.filter((e) => !q || [e.name, e.description, e.categories.join(" ")].join(" ").toLowerCase().includes(q)).slice(0, 120);
  $("monitor").innerHTML = rows.map((e) => `
    <article class="mon">
      <img loading="lazy" src="${esc(e.imageUrl || "https://neocon.com/meta/ios/ios-appicon-180-180.png")}" alt="">
      <div>
        <div class="monitor-status">2026 参展品牌 / 新品待披露</div>
        <h3>${esc(e.name)}</h3>
        <p>${esc(e.description || "暂无简介")}</p>
        <div>${[e.floor && `Floor ${e.floor}`, ...(e.categories || []).slice(0, 2)].filter(Boolean).map((t) => `<span class="tag">${esc(t)}</span>`).join(" ")}</div>
        <div class="links">
          <a target="_blank" href="${esc(e.profileUrl)}">NeoCon品牌页</a>
          ${e.websiteUrl ? `<a target="_blank" href="${esc(e.websiteUrl)}">官网</a>` : ""}
          <a target="_blank" href="${esc(e.monitorQueryUrl)}">新品监控</a>
        </div>
      </div>
    </article>
  `).join("");
}

init();
