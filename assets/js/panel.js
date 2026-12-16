/* ==========================================================
   panel.js — airport detail panel renderer
   ========================================================== */
(function (global) {
  "use strict";

  const NOW_YEAR = 2026;

  const CONF_LABEL = {
    verified: { text: "已核实", cls: "ok" },
    pending: { text: "待核实", cls: "warn" },
    estimate: { text: "行业推断", cls: "" }
  };

  const LEVEL_LABEL = {
    good: { text: "信息较完整", cls: "ok" },
    partial: { text: "部分待核实", cls: "warn" },
    low: { text: "信息偏少", cls: "" }
  };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function srcLink(url, evidence) {
    if (!url || !/^https?:/.test(url)) return "";
    return ' <a class="src-link" href="' + esc(url) + '" target="_blank" rel="noopener" title="' +
      esc(evidence || url) + '">↗</a>';
  }

  function confBadge(c) {
    const m = CONF_LABEL[c] || CONF_LABEL.pending;
    return `<span class="badge ${m.cls}" style="font-size:10px;padding:2px 7px">${m.text}</span>`;
  }

  function fmtPax(p) {
    if (p == null || p === "" || p === "待核实") return "—";
    return Number(p).toFixed(1);
  }

  function shortSource(s) {
    try {
      const u = new URL(s);
      return u.hostname.replace(/^www\./, "") + u.pathname.slice(0, 46);
    } catch (e) {
      return s;
    }
  }

  /* ---------------- sections ---------------- */

  function kpiBlock(a) {
    const pax = a.pax || {};
    const term = a.terminals || {};
    const bhsN = ((a.bhs && a.bhs.systems) || []).length;
    const planN = (a.expansion || []).length;
    const verifiedBhs = ((a.bhs && a.bhs.systems) || []).filter(s => s.confidence === "verified").length;

    return `
      <div class="kpi-grid">
        <div class="kpi">
          <div class="k">客流 ${esc(pax.year || "")}</div>
          <div class="v">${fmtPax(pax.million)}<span class="unit">M</span></div>
          <div class="d">${esc(pax.basis || "")}${pax.official ? " · 官方口径" : ""}</div>
        </div>
        <div class="kpi">
          <div class="k">航站楼</div>
          <div class="v">${term.count != null ? esc(term.count) : "—"}<span class="unit">座</span></div>
          <div class="d">${esc((term.items || []).length)} 个单元记录</div>
        </div>
        <div class="kpi">
          <div class="k">扩建计划</div>
          <div class="v">${planN}<span class="unit">项</span></div>
          <div class="d">在建 / 规划</div>
        </div>
        <div class="kpi">
          <div class="k">BHS 系统</div>
          <div class="v">${bhsN}<span class="unit">套</span></div>
          <div class="d">${verifiedBhs} 套已核实供应商</div>
        </div>
        <div class="kpi">
          <div class="k">供应链条目</div>
          <div class="v">${(a.supply_chain || []).length}<span class="unit">条</span></div>
          <div class="d">总包 / 分包 / 集成</div>
        </div>
        <div class="kpi">
          <div class="k">数据状态</div>
          <div class="v" style="font-size:14px">${(LEVEL_LABEL[(a.data_status || {}).level] || LEVEL_LABEL.partial).text}</div>
          <div class="d">${esc((a.data_status || {}).updated || "")}</div>
        </div>
      </div>`;
  }

  function paxChartBlock(a) {
    const hist = (a.pax && a.pax.history) || [];
    if (hist.length < 2) return "";
    return `
      <div class="section">
        <div class="section-head"><span class="idx">02</span><h3>客流趋势</h3>
          <span class="hint">百万人次 · ${esc((a.pax || {}).basis || "")}</span></div>
        <div class="mini-chart" id="paxChart"></div>
      </div>`;
  }

  function terminalTimelineBlock(a) {
    const items = a.terminal_timeline || [];
    if (!items.length) return "";
    const rows = items.map(t => {
      const cls = t.type === "renovate" ? "renovate" : t.type === "expand" ? "expand" : "";
      return `
        <div class="vtl-item ${cls}">
          <div class="vtl-year">${esc(t.year)} ${confBadge(t.confidence)}</div>
          <div class="vtl-title">${esc(t.title)}</div>
          <div class="vtl-desc">${esc(t.desc)}</div>
        </div>`;
    }).join("");
    return `
      <div class="section">
        <div class="section-head"><span class="idx">03</span><h3>航站楼建成 / 改造时间线</h3>
          <span class="hint">竖向 · ${items.length} 个节点</span></div>
        <div class="vtl">${rows}</div>
      </div>`;
  }

  function mapBlock(a) {
    const list = (a.maps && a.maps.length) ? a.maps : (a.map ? [{ src: a.map, caption: a.map_caption || "" }] : []);
    if (!list.length) return "";
    const figs = list.map(m => `
        <figure class="ap-map" data-code="${esc(a.iata)}">
          <img src="${esc(m.src)}" alt="${esc(a.name)} 航站楼平面示意" />
          <figcaption>
            <span class="ap-map-cap">${esc(m.caption || "")}</span>
            <span class="ap-map-zoom">点击图片可放大查看</span>
          </figcaption>
        </figure>`).join("");
    return `
      <div class="section">
        <div class="section-head"><span class="idx">03c</span><h3>航站楼平面图</h3>
          <span class="hint">${esc(a.map_source || "")}</span></div>
        <div class="ap-maps${list.length > 1 ? " two" : ""}">${figs}</div>
        ${a.map_note ? `<div class="ap-map-note ap-map-note-key">与上表对照：${esc(a.map_note)}</div>` : ""}
        <div class="ap-map-note">跑道构型见右下角小图（方位与长度按实际，位置示意）；登机口数量以公开来源为准，未标注者仅示意指廊形状。底图：${esc(a.map_source || "")}。</div>
      </div>`;
  }

  function terminalListBlock(a) {
    const items = ((a.terminals || {}).items) || [];
    if (!items.length) return "";
    const rows = items.map(t => `
      <div class="term-row">
        <div class="term-head">
          <span class="term-name">${esc(t.name)}</span>
          <span class="term-year mono">${esc(t.opened)}</span>
        </div>
        <div class="term-desc">${esc(t.role)}</div>
        <div class="term-foot">${confBadge(t.confidence)}</div>
      </div>`).join("");
    return `
      <div class="section">
        <div class="section-head"><span class="idx">03b</span><h3>航站楼清单</h3>
          <span class="hint">${esc((a.terminals || {}).note || "")}</span></div>
        <div class="term-list">${rows}</div>
      </div>`;
  }

  function expansionBlock(a) {
    const items = a.expansion || [];
    if (!items.length) {
      return `
      <div class="section">
        <div class="section-head"><span class="idx">04</span><h3>已声明的扩建 / 改造计划</h3></div>
        <div class="empty-note">暂未检索到该机场公开披露的扩建或改造计划；如已发布，请补充到 airports.json 的 expansion 字段。</div>
      </div>`;
    }
    const minY = Math.min(...items.map(i => i.start)) - 1;
    const maxY = Math.max(...items.map(i => i.end)) + 1;
    const span = Math.max(maxY - minY, 1);
    const pct = y => ((y - minY) / span) * 100;

    const ticks = [];
    const step = span > 12 ? Math.ceil(span / 6) : 1;
    for (let y = minY + 1; y <= maxY - 1; y += step) ticks.push(y);

    const bars = items.map(it => {
      const cls = it.status === "已完工" ? "done" : it.status === "规划" ? "planning" : "";
      const left = Math.max(0, pct(it.start));
      const width = Math.max(2.2, pct(it.end) - pct(it.start));
      return `
        <div class="htl-row">
          <div class="lbl">${esc(it.title)}</div>
          <div class="bar-wrap"><div class="bar ${cls}" style="left:${left}%;width:${width}%"></div></div>
          <div class="yr">${esc(it.start)}–${esc(String(it.end).slice(-2))}</div>
        </div>`;
    }).join("");

    const cards = items.map(it => `
      <div class="plan-card">
        <div class="pc-top">
          <span class="pc-name">${esc(it.title)}</span>
          <span class="badge ${it.status === "已完工" ? "ok" : it.status === "规划" ? "" : "info"}" style="font-size:10px">${esc(it.status)}</span>
          <span class="pc-yr">${esc(it.start)} — ${esc(it.end)}</span>
        </div>
        <div class="pc-desc">${esc(it.desc)}</div>
        <div class="pc-meta">
          <span>预算：${esc(it.budget || "未披露")}</span>
          ${it.source && it.source !== "待核实" ? `<a href="${esc(it.source)}" target="_blank" rel="noopener" style="color:#0b7f96;text-decoration:none">来源</a>` : `<span>来源：待核实</span>`}
        </div>
      </div>`).join("");

    return `
      <div class="section">
        <div class="section-head"><span class="idx">04</span><h3>已声明的扩建 / 改造计划</h3>
          <span class="hint">横向时间轴 · ${items.length} 项</span></div>
        <div class="htl">
          <div class="htl-axis">
            <span>${minY}</span>${ticks.map(t => `<span>${t}</span>`).join("")}<span>${maxY}</span>
          </div>
          <div class="htl-track">
            <div class="htl-now" style="left:${pct(NOW_YEAR)}%"><span>今天</span></div>
          </div>
          <div class="htl-rows">${bars}</div>
        </div>
        ${cards}
      </div>`;
  }

  function routesBlock(a) {
    const r = a.routes || {};
    const airlines = (a.airlines || []).map(x => {
      const role = x.role && x.role !== "干线" ? `<span style="color:#7d95a0;font-size:11.5px"> · ${esc(x.role)}</span>` : "";
      return `<span class="tag airline">${esc(x.name)}${role}</span>`;
    }).join("");
    const dests = (r.top_destinations || []).map(d => `<span class="tag">${esc(d)}</span>`).join("");
    return `
      <div class="section">
        <div class="section-head"><span class="idx">05</span><h3>航线与入驻航司</h3></div>
        ${dests ? `<div style="font-size:11.5px;letter-spacing:1px;color:#7d95a0;margin-bottom:6px">主要直飞目的地</div><div class="tag-row">${dests}</div>` : ""}
        ${airlines ? `<div style="font-size:11.5px;letter-spacing:1px;color:#7d95a0;margin:12px 0 6px">入驻航司</div><div class="tag-row">${airlines}</div>` : ""}
        <div style="font-size:13.5px;color:#4a6672;line-height:1.78;margin-top:11px">
          ${r.international ? `<div><b style="color:#10282f;font-weight:600">国际：</b>${esc(r.international)}</div>` : ""}
          ${r.domestic ? `<div><b style="color:#10282f;font-weight:600">国内：</b>${esc(r.domestic)}</div>` : ""}
        </div>
      </div>`;
  }

  function bhsBlock(a) {
    const bhs = a.bhs || {};
    const sec = a.security || {};

    const card = (name, scope, type, since, status, confidence, source, evidence) => `
      <div class="eq-card">
        <div class="eq-head">
          <span class="eq-name">${esc(name)}${srcLink(source, evidence)}</span>
          <span class="eq-tag ${status === "在建" ? "building" : ""}">${esc(status || "")}</span>
        </div>
        <div class="eq-scope">${esc(scope)}${type && type !== "—" ? ` <span class="eq-type">· ${esc(type)}</span>` : ""}</div>
        <div class="eq-foot"><span>采用时间 ${esc(since || "待核实")}</span>${confBadge(confidence)}</div>
      </div>`;

    const sysCards = (bhs.systems || []).map(s =>
      card(s.vendor, s.scope, s.type, s.since, s.status, s.confidence, s.source, s.evidence)
    ).join("");

    const eqCards = (sec.equipment || []).map(e =>
      card(e.vendor, e.type, "旅客 / 行李安检", e.since, e.status, e.confidence, e.source, e.evidence)
    ).join("");

    return `
      <div class="section">
        <div class="section-head"><span class="idx">06</span><h3>在役 BHS 与旅检设备</h3>
          <span class="hint">${(bhs.systems || []).length} 套 BHS</span></div>
        <div style="font-size:13.5px;color:#4a6672;line-height:1.78;margin-bottom:12px">${esc(bhs.summary || "")}</div>
        <div class="eq-list">${sysCards || '<div class="empty-note">暂无 BHS 记录</div>'}</div>
        <div style="font-size:11.5px;letter-spacing:1px;color:#7d95a0;margin:16px 0 7px">旅客 / 行李安检（${esc(sec.checkpoint || "")}）</div>
        <div class="eq-list">${eqCards || '<div class="empty-note">暂无安检设备记录</div>'}</div>
      </div>`;
  }

  function supplyChainBlock(a) {
    const items = a.supply_chain || [];
    if (!items.length) return "";
    const rows = items.map(s => `
      <div class="sc-item">
        <div class="sc-name">${esc(s.name)}</div>
        <div class="sc-amt">${esc(s.amount || "未披露")}</div>
        <div class="sc-role">${esc(s.role)} · ${esc(s.period || "")}</div>
        <div class="sc-rel">${esc(s.relation)}${s.source ? ` · <a href="${esc(s.source)}" target="_blank" rel="noopener" style="color:#0b7f96;text-decoration:none">来源</a>` : ""}</div>
      </div>`).join("");
    return `
      <div class="section">
        <div class="section-head"><span class="idx">07</span><h3>BHS 供应链关系</h3>
          <span class="hint">${items.length} 条</span></div>
        <div class="sc-list">${rows}</div>
      </div>`;
  }

  function sourcesBlock(a) {
    const src = a.sources || [];
    const rows = src.map(s => s.url
      ? `<a href="${esc(s.url)}" target="_blank" rel="noopener" title="${esc(s.url)}">↗ ${esc(s.label)}</a>`
      : `<span style="font-size:12.5px;color:#7d95a0">· ${esc(s.label)}</span>`).join("");
    return `
      <div class="section">
        <div class="section-head"><span class="idx">08</span><h3>数据来源与核实说明</h3></div>
        <div class="src-list">${rows}</div>
        <div class="src-note">${esc((a.data_status || {}).note || "")}</div>
      </div>`;
  }

  /* ---------------- public ---------------- */

  const Panel = {
    current: null,
    chart: null,

    open(a) {
      this.current = a;
      const panel = document.getElementById("panel");
      const body = document.getElementById("panelBody");

      document.getElementById("heroImg").src = a.photo;
      document.getElementById("heroImg").alt = a.name;
      document.getElementById("heroCode").textContent = a.iata;
      document.getElementById("heroIcao").textContent = "ICAO " + a.icao;
      document.getElementById("heroBadges").innerHTML = [
        `<span class="badge info">${esc(a.continentName || "")}</span>`,
        `<span class="badge">${esc(a.country)}</span>`
      ].join("");

      body.innerHTML = `
        <h2 class="p-title">${esc(a.name)}</h2>
        <div class="p-title-en">${esc(a.name_en)}</div>
        <div class="p-loc">
          <span><b>${esc(a.city)}</b>${a.state ? " · " + esc(a.state) : ""}</span>
          <span>${esc(a.country)}</span>
          <span>${a.lat.toFixed(2)}°, ${a.lon.toFixed(2)}°</span>
        </div>
        <div style="font-size:13.5px;color:#4a6672;line-height:1.78;margin-top:12px">${esc(a.summary)}</div>
        ${kpiBlock(a)}
        ${paxChartBlock(a)}
        ${terminalTimelineBlock(a)}
        ${terminalListBlock(a)}
        ${mapBlock(a)}
        ${expansionBlock(a)}
        ${routesBlock(a)}
        ${bhsBlock(a)}
        ${supplyChainBlock(a)}
        ${sourcesBlock(a)}
        <div class="src-note" style="margin-top:22px;border-top:1px solid rgba(11, 127, 150,.12);padding-top:12px">
          图片来源：${esc(a.photo_credit || "Wikimedia Commons")}。本页数据仅供内部研判，未经核实条目不应用于对外报价或承诺。
        </div>`;

      panel.classList.add("open");
      panel.setAttribute("aria-hidden", "false");
      document.dispatchEvent(new CustomEvent("panel:open"));
      body.scrollTop = 0;

      this.renderPaxChart(a);
      this.bindMapZoom();
    },

    bindMapZoom() {
      const boxes = Array.prototype.slice.call(document.querySelectorAll(".ap-map"));
      const zoom = document.getElementById("mapZoom");
      if (!boxes.length || !zoom) return;
      boxes.forEach(box => {
        const img = box.querySelector("img");
        if (!img) return;
        box.onclick = () => {
          zoom.querySelector("img").src = img.getAttribute("src");
          const cap = box.querySelector(".ap-map-cap");
          zoom.querySelector(".mz-cap").textContent = (this.current ? this.current.name + " · " : "") + (cap ? cap.textContent : "航站楼平面图");
          zoom.classList.add("open");
        };
      });
    },

    renderPaxChart(a) {
      const el = document.getElementById("paxChart");
      if (!el || !global.echarts) return;
      if (this.chart) { this.chart.dispose(); this.chart = null; }
      const hist = (a.pax && a.pax.history) || [];
      if (hist.length < 2) return;

      const chart = global.echarts.init(el, null, { renderer: "canvas" });
      this.chart = chart;
      chart.setOption({
        animationDuration: 600,
        grid: { left: 34, right: 12, top: 16, bottom: 22 },
        xAxis: {
          type: "category",
          data: hist.map(h => h.year),
          axisLine: { lineStyle: { color: "rgba(11, 127, 150,.2)" } },
          axisLabel: { color: "#7d95a0", fontSize: 9.5 },
          axisTick: { show: false }
        },
        yAxis: {
          type: "value",
          scale: true,
          splitLine: { lineStyle: { color: "rgba(11, 127, 150,.07)" } },
          axisLabel: { color: "#7d95a0", fontSize: 9.5 },
          axisLine: { show: false }
        },
        tooltip: {
          trigger: "axis",
          backgroundColor: "rgba(255, 255, 255,.96)",
          borderColor: "rgba(11, 127, 150,.25)",
          textStyle: { color: "#10282f", fontSize: 11 },
          formatter: p => `${p[0].axisValue}<br/>${p[0].data} 百万人次`
        },
        series: [{
          type: "line",
          data: hist.map(h => h.million),
          smooth: true,
          symbol: "circle",
          symbolSize: 5,
          lineStyle: { color: "#0b7f96", width: 2 },
          itemStyle: { color: "#0b7f96" },
          areaStyle: {
            color: new global.echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: "rgba(11, 127, 150,.35)" },
              { offset: 1, color: "rgba(11, 127, 150,.02)" }
            ])
          }
        }]
      });
      setTimeout(() => chart.resize(), 60);
    },

    close() {
      document.getElementById("panel").classList.remove("open");
      document.getElementById("panel").setAttribute("aria-hidden", "true");
      document.dispatchEvent(new CustomEvent("panel:close"));
      this.current = null;
      if (this.chart) { this.chart.dispose(); this.chart = null; }
    }
  };

  global.Panel = Panel;
})(window);
