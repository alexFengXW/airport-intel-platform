/* ==========================================================
   app.js — map engine & interactions
   World → Continent → Country → Airport detail
   ========================================================== */
(function () {
  "use strict";

  var DATA = window.AIRPORT_DATA || { airports: [] };
  var WORLD = window.WORLD_GEO;
  if (!WORLD || !WORLD.features) {
    document.body.innerHTML =
      '<div style="padding:60px;color:#10282f;font-family:sans-serif">' +
      "数据包缺失：请确认 assets/data/data-bundle.js 已生成（运行 python tools/build_bundle.py）。</div>";
    return;
  }

  var AIRPORTS = (DATA.airports || []).map(function (a) {
    return a;
  });

  /* ---------------- continents ---------------- */
  var CONTINENTS = [
    { id: "oceania", name: "大洋洲", en: "Oceania", view: { center: [140, -26], zoom: 2.4 }, test: function (lon, lat) { return lon >= 110 && lat <= -5; } },
    { id: "europe", name: "欧洲", en: "Europe", view: { center: [14, 52], zoom: 2.5 }, test: function (lon, lat) { return lon >= -25 && lon <= 45 && lat >= 34; } },
    { id: "africa", name: "非洲", en: "Africa", view: { center: [19, 3], zoom: 1.9 }, test: function (lon, lat) { return lon >= -20 && lon <= 52 && lat <= 37; } },
    { id: "north-america", name: "北美洲", en: "North America", view: { center: [-100, 46], zoom: 1.75 }, test: function (lon, lat) { return lon <= -50 && lat >= 12; } },
    { id: "south-america", name: "南美洲", en: "South America", view: { center: [-60, -20], zoom: 2.1 }, test: function (lon, lat) { return lon <= -30 && lat <= 13; } },
    { id: "asia", name: "亚洲", en: "Asia", view: { center: [95, 33], zoom: 1.45 }, test: function () { return true; } }
  ];
  var CONT_MAP = {};
  CONTINENTS.forEach(function (c) { CONT_MAP[c.id] = c; });

  var CN_NAME = {
    "United States": "美国", "Canada": "加拿大", "Mexico": "墨西哥", "Brazil": "巴西",
    "Argentina": "阿根廷", "Chile": "智利", "Peru": "秘鲁", "Colombia": "哥伦比亚",
    "United Kingdom": "英国", "France": "法国", "Germany": "德国", "Spain": "西班牙",
    "Italy": "意大利", "Netherlands": "荷兰", "Belgium": "比利时", "Switzerland": "瑞士",
    "Austria": "奥地利", "Poland": "波兰", "Czech Rep.": "捷克", "Denmark": "丹麦",
    "Sweden": "瑞典", "Norway": "挪威", "Finland": "芬兰", "Ireland": "爱尔兰",
    "Portugal": "葡萄牙", "Greece": "希腊", "Turkey": "土耳其", "Russia": "俄罗斯",
    "Ukraine": "乌克兰", "Romania": "罗马尼亚", "Hungary": "匈牙利",
    "China": "中国", "Japan": "日本", "South Korea": "韩国", "North Korea": "朝鲜",
    "India": "印度", "Pakistan": "巴基斯坦", "Bangladesh": "孟加拉国", "Nepal": "尼泊尔",
    "Sri Lanka": "斯里兰卡", "Myanmar": "缅甸", "Thailand": "泰国", "Vietnam": "越南",
    "Laos": "老挝", "Cambodia": "柬埔寨", "Malaysia": "马来西亚", "Singapore": "新加坡",
    "Indonesia": "印度尼西亚", "Philippines": "菲律宾", "Brunei": "文莱",
    "Saudi Arabia": "沙特阿拉伯", "United Arab Emirates": "阿联酋", "Qatar": "卡塔尔",
    "Kuwait": "科威特", "Oman": "阿曼", "Bahrain": "巴林", "Iraq": "伊拉克",
    "Iran": "伊朗", "Israel": "以色列", "Jordan": "约旦", "Lebanon": "黎巴嫩",
    "Syria": "叙利亚", "Yemen": "也门", "Afghanistan": "阿富汗",
    "Kazakhstan": "哈萨克斯坦", "Uzbekistan": "乌兹别克斯坦", "Turkmenistan": "土库曼斯坦",
    "Kyrgyzstan": "吉尔吉斯斯坦", "Tajikistan": "塔吉克斯坦", "Mongolia": "蒙古",
    "Egypt": "埃及", "Libya": "利比亚", "Tunisia": "突尼斯", "Algeria": "阿尔及利亚",
    "Morocco": "摩洛哥", "Sudan": "苏丹", "Ethiopia": "埃塞俄比亚", "Kenya": "肯尼亚",
    "Tanzania": "坦桑尼亚", "Uganda": "乌干达", "Nigeria": "尼日利亚", "Ghana": "加纳",
    "Senegal": "塞内加尔", "Ivory Coast": "科特迪瓦", "Cameroon": "喀麦隆",
    "Angola": "安哥拉", "Zambia": "赞比亚", "Zimbabwe": "津巴布韦",
    "Mozambique": "莫桑比克", "South Africa": "南非", "Namibia": "纳米比亚",
    "Botswana": "博茨瓦纳", "Madagascar": "马达加斯加",
    "Australia": "澳大利亚", "New Zealand": "新西兰", "Papua New Guinea": "巴布亚新几内亚",
    "Fiji": "斐济", "Cuba": "古巴", "Jamaica": "牙买加", "Haiti": "海地",
    "Dominican Rep.": "多米尼加", "Panama": "巴拿马", "Costa Rica": "哥斯达黎加",
    "Guatemala": "危地马拉", "Honduras": "洪都拉斯", "Nicaragua": "尼加拉瓜",
    "El Salvador": "萨尔瓦多", "Belize": "伯利兹", "Venezuela": "委内瑞拉",
    "Ecuador": "厄瓜多尔", "Bolivia": "玻利维亚", "Paraguay": "巴拉圭", "Uruguay": "乌拉圭",
    "Greenland": "格陵兰", "Iceland": "冰岛", "Croatia": "克罗地亚", "Serbia": "塞尔维亚",
    "Bulgaria": "保加利亚", "Slovakia": "斯洛伐克", "Slovenia": "斯洛文尼亚",
    "Belarus": "白俄罗斯", "Lithuania": "立陶宛", "Latvia": "拉脱维亚", "Estonia": "爱沙尼亚"
  };

  /* 主要直飞目的地坐标（用于航线弧线） */
  var CITY_COORDS = {
    "伦敦希思罗": [-0.4543, 51.47], "法兰克福": [8.5706, 50.0333], "都柏林": [-6.2499, 53.4213],
    "马德里": [-3.5676, 40.4719], "巴黎": [2.5479, 49.0097], "阿姆斯特丹": [4.7683, 52.3105],
    "芝加哥奥黑尔": [-87.9048, 41.9786], "芝加哥": [-87.6298, 41.8781], "亚特兰大": [-84.4277, 33.6407],
    "波士顿": [-71.0052, 42.363], "丹佛": [-104.6732, 39.8617], "洛杉矶": [-118.4081, 33.9425],
    "西雅图": [-122.3088, 47.4502], "凤凰城": [-112.0116, 33.4343], "纽约肯尼迪": [-73.7781, 40.6413],
    "纽约": [-73.7781, 40.6413], "达拉斯": [-97.0403, 32.8998], "奥兰多": [-81.3081, 28.4294],
    "拉斯维加斯": [-115.1522, 36.084], "休斯敦霍比": [-95.2789, 29.6454], "奥斯汀": [-97.6664, 30.1975],
    "芝加哥中途": [-87.7522, 41.7868], "休斯敦": [-95.2789, 29.6454], "费城": [-75.2424, 39.8744],
    "底特律": [-83.3554, 42.2124], "明尼阿波利斯": [-93.2218, 44.8820], "夏洛特": [-80.9431, 35.2144],
    "慕尼黑": [11.7861, 48.3538], "苏黎世": [8.5493, 47.4647], "维也纳": [16.5570, 48.1103],
    "里斯本": [-9.1359, 38.7742], "罗马": [12.2508, 41.8003], "米兰": [8.7231, 45.6306],
    "巴塞罗那": [2.0785, 41.2974], "伊斯坦布尔": [28.7418, 41.2753], "迪拜": [55.3657, 24.8964]
  };

  /* ---------------- geometry helpers ---------------- */
  function centroid(geom) {
    var sx = 0, sy = 0, n = 0;
    function walk(c) {
      if (typeof c[0] === "number") { sx += c[0]; sy += c[1]; n++; return; }
      for (var i = 0; i < c.length; i++) walk(c[i]);
    }
    if (!geom || !geom.coordinates) return [0, 0];
    walk(geom.coordinates);
    return n ? [sx / n, sy / n] : [0, 0];
  }

  function bboxOf(features) {
    var minLon = 180, maxLon = -180, minLat = 90, maxLat = -90;
    function walk(c) {
      if (typeof c[0] === "number") {
        if (c[0] < minLon) minLon = c[0];
        if (c[0] > maxLon) maxLon = c[0];
        if (c[1] < minLat) minLat = c[1];
        if (c[1] > maxLat) maxLat = c[1];
        return;
      }
      for (var i = 0; i < c.length; i++) walk(c[i]);
    }
    features.forEach(function (f) {
      if (f.geometry && f.geometry.coordinates) walk(f.geometry.coordinates);
    });
    return [minLon, minLat, maxLon, maxLat];
  }

  function continentOf(lon, lat) {
    for (var i = 0; i < CONTINENTS.length; i++) {
      if (CONTINENTS[i].test(lon, lat)) return CONTINENTS[i].id;
    }
    return "asia";
  }

  var FEATURES = WORLD.features.map(function (f) {
    var c = centroid(f.geometry);
    return {
      feature: f,
      name: f.properties && f.properties.name ? f.properties.name : "Unknown",
      lon: c[0], lat: c[1],
      continent: continentOf(c[0], c[1])
    };
  });

  var BY_CONTINENT = {};
  CONTINENTS.forEach(function (c) { BY_CONTINENT[c.id] = []; });
  FEATURES.forEach(function (f) {
    if (!BY_CONTINENT[f.continent]) BY_CONTINENT[f.continent] = [];
    BY_CONTINENT[f.continent].push(f.feature);
  });

  function cnName(name) { return CN_NAME[name] || name; }

  /* ---------------- echarts setup ---------------- */
  var el = document.getElementById("map");
  var chart = window.echarts.init(el, null, { renderer: "canvas" });
  var currentChart = null;

  window.echarts.registerMap("world", WORLD);
  CONTINENTS.forEach(function (c) {
    var feats = BY_CONTINENT[c.id] || [];
    if (feats.length) {
      window.echarts.registerMap("c-" + c.id, { type: "FeatureCollection", features: feats });
    }
  });
  FEATURES.forEach(function (f) {
    window.echarts.registerMap("cty:" + f.name, { type: "FeatureCollection", features: [f.feature] });
  });

  /* ---------------- state ---------------- */
  var state = { level: "world", continent: null, country: null, selected: null };

  function airportsInScope() {
    if (state.level === "world") return AIRPORTS.slice();
    if (state.level === "continent") {
      return AIRPORTS.filter(function (a) { return a.continent === state.continent; });
    }
    if (state.level === "country") {
      return countByCountry(state.country);
    }
    return [];
  }

  function countByCountry(name) {
    return AIRPORTS.filter(function (a) {
      return a.country_en === name || a.country === name || a.iso === name;
    });
  }

  function airportsByCountryName(name) {
    return countByCountry(name);
  }

  function hasActiveBhs(a) {
    var sys = (a.bhs && a.bhs.systems) || [];
    return sys.some(function (s) { return s.status === "在建"; });
  }

  function colorOf(a) {
    var sys = (a.bhs && a.bhs.systems) || [];
    if (sys.some(function (s) { return s.status === "在建"; })) return "#cdd620";
    if (sys.length && sys.every(function (s) { return s.confidence !== "verified"; })) return "#6b8fa3";
    return "#0b7f96";
  }

  function sizeOf(a) {
    var m = (a.pax && a.pax.million) || 10;
    return 8 + Math.sqrt(m) * 1.9;
  }

  function mapNameForState() {
    if (state.level === "country") return "cty:" + state.country;
    if (state.level === "continent") return "c-" + state.continent;
    return "world";
  }

  function pointsForScope() {
    var scope = airportsInScope();
    return scope.map(function (a) {
      return {
        name: a.iata,
        value: [a.lon, a.lat],
        airport: a,
        itemStyle: {
          color: colorOf(a),
          borderColor: "rgba(238, 243, 246,.9)",
          borderWidth: 1.2,
          shadowBlur: 12,
          shadowColor: colorOf(a)
        }
      };
    });
  }

  function arcsForSelected(a) {
    if (!a || !a.routes) return [];
    var dests = (a.routes.top_destinations || []).slice(0, 7);
    var out = [];
    dests.forEach(function (d) {
      var c = CITY_COORDS[d];
      if (!c) return;
      out.push({
        coords: [[a.lon, a.lat], c],
        lineStyle: { color: "rgba(168, 180, 0,.22)", width: 0.85, curveness: 0.22, opacity: 0.75 }
      });
    });
    return out;
  }

  function activeRegions() {
    var seen = {};
    var out = [];
    AIRPORTS.forEach(function (a) {
      if (seen[a.country_en]) return;
      seen[a.country_en] = 1;
      out.push({
        name: a.country_en,
        itemStyle: {
          areaColor: "#b4d7e6",
          borderColor: "rgba(11, 127, 150,.5)",
          borderWidth: 0.9
        }
      });
    });
    return out;
  }

  function render(opts) {
    opts = opts || {};
    var mapName = mapNameForState();
    var points = pointsForScope();
    var isCountry = state.level === "country";
    var selected = state.selected;

    var geoCenter = null;
    var geoZoom = opts.zoom || (state.level === "world" ? 1.12 : 1.0);
    if (state.level === "continent") {
      var cv = CONT_MAP[state.continent].view || { center: [0, 20], zoom: 1.2 };
      geoCenter = cv.center.slice();
      geoZoom = cv.zoom;
    }

    if (state.level === "country" && points.length) {
      var lons = points.map(function (p) { return p.value[0]; });
      var lats = points.map(function (p) { return p.value[1]; });
      var minLon = Math.min.apply(null, lons), maxLon = Math.max.apply(null, lons);
      var minLat = Math.min.apply(null, lats), maxLat = Math.max.apply(null, lats);
      geoCenter = [(minLon + maxLon) / 2, (minLat + maxLat) / 2];
      var w = el.clientWidth || 1400, h = el.clientHeight || 800;
      var lonSpan = Math.max(maxLon - minLon, 7) * 1.15;
      var latSpan = Math.max(maxLat - minLat, 6) * 1.25;
      var pxPerDeg = Math.min(w / 360, h / 180);
      var z = Math.min((w * 0.78) / (lonSpan * pxPerDeg), (h * 0.74) / (latSpan * pxPerDeg));
      geoZoom = Math.max(1.35, Math.min(z, 14));
      if ((document.getElementById("map") || {}).clientWidth < 900) geoCenter[0] -= 2;
    }

    var option = {
      backgroundColor: "transparent",
      animationDuration: 520,
      animationEasing: "cubicOut",
      geo: {
        map: mapName,
        roam: true,
        center: geoCenter || undefined,
        zoom: geoZoom,
        scaleLimit: { min: 0.7, max: 24 },
        itemStyle: {
          areaColor: "#e1edf3",
          borderColor: "rgba(11, 127, 150,.32)",
          borderWidth: 0.7,
          shadowColor: "rgba(16, 52, 66,.10)",
          shadowBlur: 6
        },
        emphasis: {
          disabled: false,
          itemStyle: { areaColor: "#9fcbdd" },
          label: { show: true, color: "#274b58", fontSize: 11 }
        },
        select: { disabled: true },
        label: { show: false },
        regions: activeRegions()
      },
      series: [
        {
          id: "airports",
          type: "scatter",
          coordinateSystem: "geo",
          zlevel: 3,
          symbolSize: function (val, p) { return sizeOf(p.data.airport); },
          label: {
            show: isCountry,
            position: "right",
            formatter: "{b}",
            color: "#163a46",
            fontSize: 10.5,
            fontFamily: "Consolas, monospace",
            distance: 7,
            textBorderColor: "rgba(255, 255, 255, 0.92)",
            textBorderWidth: 2.5
          },
          emphasis: {
            scale: 1.3,
            label: { show: true, color: "#0b7f96", fontSize: 11.5, fontWeight: 600 }
          },
          labelLayout: { hideOverlap: true },
          data: points
        },
        {
          id: "pulse",
          type: "effectScatter",
          coordinateSystem: "geo",
          zlevel: 4,
          rippleEffect: { brushType: "stroke", scale: 2.6, period: 4 },
          symbolSize: 4,
          itemStyle: { color: "rgba(11, 127, 150,.9)" },
          data: points.filter(function (p) { return p.airport && hasActiveBhs(p.airport); })
        },
        {
          id: "routes",
          type: "lines",
          coordinateSystem: "geo",
          zlevel: 2,
          effect: {
            show: true,
            period: 5,
            trailLength: 0.18,
            symbol: "arrow",
            symbolSize: 4,
            color: "rgba(168, 180, 0,.50)"
          },
          lineStyle: { color: "rgba(168, 180, 0,.20)", width: 0.85, curveness: 0.22 },
          data: (isCountry && selected) ? arcsForSelected(selected) : []
        }
      ],
      tooltip: {
        trigger: "item",
        confine: true,
        backgroundColor: "rgba(247, 250, 251,.97)",
        borderColor: "rgba(11, 127, 150,.35)",
        borderWidth: 1,
        padding: [9, 12],
        textStyle: { color: "#10282f", fontSize: 12 },
        extraCssText: "box-shadow:0 12px 30px rgba(16, 52, 66,.5);border-radius:8px",
        formatter: function (p) {
          if (p.seriesId === "routes") return "";
          if (p.seriesId === "airports" && p.data && p.data.airport) {
            var a = p.data.airport;
            var pax = (a.pax && a.pax.million) ? a.pax.million + " 百万人次" : "客流待核实";
            var bhsN = ((a.bhs && a.bhs.systems) || []).length;
            return (
              '<div class="chart-tip">' +
              '<div class="t-name">' + a.name + " · " + a.iata + "</div>" +
              '<div class="t-sub">' + a.city + " · " + a.country + "</div>" +
              '<div class="t-row"><span>客流 2024</span><b>' + pax + "</b></div>" +
              '<div class="t-row"><span>BHS 系统</span><b>' + bhsN + " 套</b></div>" +
              '<div class="t-row"><span>点击查看信息页</span><b>→</b></div>' +
              "</div>"
            );
          }
          if (p.componentType === "geo" && p.name) {
            var n = airportsByCountryName(p.name).length;
            var cn = cnName(p.name);
            return (
              '<div class="chart-tip">' +
              '<div class="t-name">' + cn + (cn !== p.name ? ' <span style="color:#7d95a0;font-size:11px">' + p.name + "</span>" : "") + "</div>" +
              '<div class="t-row"><span>机场</span><b>' + n + " 个</b></div>" +
              '<div class="t-row"><span>点击进入</span><b>→</b></div>' +
              "</div>"
            );
          }
          return "";
        }
      }
    };

    if (state.level === "country" && !points.length) {
      option.title = {
        text: "该国家暂无机场记录",
        subtext: "可在 assets/data/airports.json 中补充",
        left: "center",
        top: "44%",
        textStyle: { color: "#6f8894", fontSize: 14, fontWeight: 400 },
        subtextStyle: { color: "#7d95a0", fontSize: 11 }
      };
    }

    chart.setOption(option, true);

    updateHud();
    updateCrumbs();
    updateRail();
  }

  /* ---------------- UI sync ---------------- */
  function updateHud() {
    var scope = airportsInScope();
    var pax = 0;
    scope.forEach(function (a) { pax += (a.pax && a.pax.million) || 0; });
    var countries = {};
    scope.forEach(function (a) { countries[a.country] = 1; });
    var building = 0;
    scope.forEach(function (a) { if (hasActiveBhs(a)) building += 1; });
    var verifiedBhs = 0;
    scope.forEach(function (a) {
      ((a.bhs && a.bhs.systems) || []).forEach(function (s) {
        if (s.confidence === "verified") verifiedBhs += 1;
      });
    });

    var scopeLabel = state.level === "world"
      ? "全球"
      : state.level === "continent"
        ? CONT_MAP[state.continent].name
        : cnName(state.country);

    document.getElementById("hud").innerHTML =
      '<div class="hud-block"><span class="k">当前视图</span><span class="v">' + scopeLabel + "</span></div>" +
      '<div class="hud-block"><span class="k">机场</span><span class="v">' + scope.length + "<span class='unit'>个</span></span></div>" +
      '<div class="hud-block"><span class="k">合计客流</span><span class="v">' + pax.toFixed(0) + "<span class='unit'>M</span></span></div>" +
      '<div class="hud-block"><span class="k">国家</span><span class="v">' + Object.keys(countries).length + "</span></div>" +
      '<div class="hud-block"><span class="k">BHS 在建</span><span class="v">' + building + "<span class='unit'>个机场</span></span></div>";
  }

  function updateCrumbs() {
    var html = '<button class="crumb' + (state.level === "world" ? " active" : "") + '" data-act="world">全球</button>';
    if (state.level !== "world") {
      html += '<span class="sep">/</span><button class="crumb' +
        (state.level === "continent" ? " active" : "") + '" data-act="continent">' +
        CONT_MAP[state.continent].name + "</button>";
    }
    if (state.level === "country") {
      html += '<span class="sep">/</span><button class="crumb active" data-act="country">' +
        cnName(state.country) + "</button>";
    }
    if (state.selected) {
      html += '<span class="sep">/</span><button class="crumb active" data-act="airport">' +
        state.selected.iata + "</button>";
    }
    document.getElementById("crumbs").innerHTML = html;
  }

  function updateRail() {
    var rail = document.getElementById("rail");
    var html = '<div class="rail-label">Region</div>';
    CONTINENTS.forEach(function (c) {
      var n = AIRPORTS.filter(function (a) { return a.continent === c.id; }).length;
      html += '<button class="rail-btn' + (state.continent === c.id ? " active" : "") +
        '" data-cont="' + c.id + '"><span>' + c.name + '</span><span class="cnt">' +
        (n ? n + " 机场" : "—") + "</span></button>";
    });
    rail.innerHTML = html;
  }

  /* ---------------- navigation ---------------- */
  function goWorld(keepSelection) {
    state.level = "world";
    state.continent = null;
    state.country = null;
    if (!keepSelection) { state.selected = null; Panel.close(); }
    render();
  }

  function goContinent(cid) {
    if (!CONT_MAP[cid]) return;
    state.level = "continent";
    state.continent = cid;
    state.country = null;
    state.selected = null;
    Panel.close();
    render({ zoom: 1.0 });
  }

  function goCountry(name) {
    if (!name) return;
    // 只有世界地图里存在的国家才可进入
    var found = FEATURES.some(function (f) { return f.name === name; });
    if (!found) return;
    state.level = "country";
    state.country = name;
    var f0 = FEATURES.filter(function (f) { return f.name === name; })[0];
    state.continent = f0 ? f0.continent : state.continent;
    state.selected = null;
    Panel.close();
    render();
  }

  function openAirport(a) {
    state.selected = a;
    if (state.level !== "country" || state.country !== a.country_en) {
      state.level = "country";
      state.continent = a.continent;
      state.country = a.country_en;
      if (!FEATURES.some(function (f) { return f.name === a.country_en; })) {
        // 数据中的国家名与地图不一致时，退回大洲视图
        state.level = "continent";
        state.country = null;
      }
    }
    render();
    Panel.open(a);
  }

  function onCountryClick(name) {
    if (state.level === "world") {
      var f = FEATURES.filter(function (x) { return x.name === name; })[0];
      if (f) goContinent(f.continent);
      else goCountry(name);
    } else if (state.level === "continent") {
      goCountry(name);
    } else {
      goCountry(name);
    }
  }

  /* ---------------- events ---------------- */
  chart.on("click", function (p) {
    if (p.seriesId === "airports" && p.data && p.data.airport) {
      openAirport(p.data.airport);
      return;
    }
    if (p.componentType === "geo" && p.name) {
      onCountryClick(p.name);
    }
  });

  document.getElementById("rail").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-cont]");
    if (btn) goContinent(btn.getAttribute("data-cont"));
  });

  document.getElementById("crumbs").addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]");
    if (!b) return;
    var act = b.getAttribute("data-act");
    if (act === "world") goWorld();
    else if (act === "continent") goContinent(state.continent);
    else if (act === "country") goCountry(state.country);
  });

  document.getElementById("btnReset").addEventListener("click", function () { goWorld(); });
  document.getElementById("panelClose").addEventListener("click", function () {
    state.selected = null;
    Panel.close();
    render();
  });

  /* ---------------- search ---------------- */
  var searchInput = document.getElementById("searchInput");
  var searchResults = document.getElementById("searchResults");

  function doSearch(q) {
    q = (q || "").trim().toLowerCase();
    if (!q) { searchResults.classList.remove("show"); return; }
    var hits = AIRPORTS.filter(function (a) {
      return (a.name + " " + a.name_en + " " + a.iata + " " + a.icao + " " +
        a.city + " " + a.city_en + " " + a.country).toLowerCase().indexOf(q) >= 0;
    }).slice(0, 8);

    if (!hits.length) {
      searchResults.innerHTML = '<div class="search-empty">没有匹配的机场</div>';
    } else {
      searchResults.innerHTML = hits.map(function (a) {
        return '<div class="search-item" data-code="' + a.iata + '">' +
          '<span class="si-code">' + a.iata + "</span>" +
          '<span class="si-name">' + a.name + "</span>" +
          '<span class="si-city">' + a.city + "</span></div>";
      }).join("");
    }
    searchResults.classList.add("show");
  }

  searchInput.addEventListener("input", function (e) { doSearch(e.target.value); });
  searchInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      var first = searchResults.querySelector("[data-code]");
      if (first) first.click();
    }
    if (e.key === "Escape") {
      searchResults.classList.remove("show");
      searchInput.blur();
    }
  });
  searchResults.addEventListener("click", function (e) {
    var it = e.target.closest("[data-code]");
    if (!it) return;
    var a = AIRPORTS.filter(function (x) { return x.iata === it.getAttribute("data-code"); })[0];
    if (a) {
      searchInput.value = a.iata;
      searchResults.classList.remove("show");
      openAirport(a);
    }
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".search-wrap")) searchResults.classList.remove("show");
  });

  /* ---------------- about modal ---------------- */
  var about = document.getElementById("aboutModal");
  document.getElementById("btnAbout").addEventListener("click", function () {
    about.classList.add("show");
  });
  document.getElementById("aboutClose").addEventListener("click", function () {
    about.classList.remove("show");
  });
  about.addEventListener("click", function (e) {
    if (e.target === about) about.classList.remove("show");
  });

  // fill coverage table
  var tbody = document.getElementById("aboutTable");
  if (tbody) {
    tbody.innerHTML = AIRPORTS.map(function (a) {
      var sys = (a.bhs && a.bhs.systems) || [];
      var v = sys.filter(function (s) { return s.confidence === "verified"; }).length;
      var vend = sys.map(function (s) { return s.vendor; }).filter(function (x) {
        return x && x !== "待核实";
      });
      var uniq = vend.filter(function (x, i) { return vend.indexOf(x) === i; });
      return "<tr><td>" + a.name + "</td><td><code>" + a.iata + "</code></td><td>" +
        ((a.pax && a.pax.million) ? a.pax.million + " M" : "—") + "</td><td>" +
        (uniq.length ? uniq.join(" / ") + (v ? "（已核实）" : "") : "待核实") + "</td></tr>";
    }).join("");
  }

  /* ---------------- boot ---------------- */
  // 面板展开/收起会改变地图容器宽度，需要重新适配视野
  (function () {
    var host = document.getElementById("map");
    if (!host || !window.ResizeObserver) return;
    var lastW = host.clientWidth, timer = null;
    new ResizeObserver(function () {
      var w = host.clientWidth;
      if (Math.abs(w - lastW) < 8) return;
      lastW = w;
      clearTimeout(timer);
      timer = setTimeout(function () {
        chart.resize();
        render({ zoom: opts0() });
      }, 260);
    }).observe(host);
    function opts0() { return state.level === "country" ? undefined : 1.0; }
  })();

  window.addEventListener("resize", function () {
    chart.resize();
    if (Panel.chart) Panel.chart.resize();
  });

  document.addEventListener("panel:open", function () {
    document.querySelector(".stage").classList.add("panel-open");
    setTimeout(function () {
      chart.resize();
      render({ zoom: state.level === "country" ? undefined : 1.0 });
    }, 350);
  });
  document.addEventListener("panel:close", function () {
    document.querySelector(".stage").classList.remove("panel-open");
    setTimeout(function () {
      chart.resize();
      render({ zoom: state.level === "country" ? undefined : 1.0 });
    }, 350);
  });

  goWorld();

  // ---- deep link: #a/PHL  #k/United%20States  #c/north-america
  function applyHash() {
    var h = decodeURIComponent((location.hash || "").replace(/^#/, ""));
    if (!h) return;
    var parts = h.split("/");
    if (parts[0] === "c" && parts[1]) goContinent(parts[1]);
    else if (parts[0] === "k" && parts[1]) goCountry(parts[1]);
    else if (parts[0] === "a" && parts[1]) {
      var a = AIRPORTS.filter(function (x) { return x.iata === parts[1]; })[0];
      if (a) openAirport(a);
    }
  }
  applyHash();
  window.addEventListener("hashchange", applyHash);

  setTimeout(function () {
    var sp = document.getElementById("splash");
    sp.classList.add("hide");
    setTimeout(function () { sp.style.display = "none"; }, 480);
  }, 260);
})();
