(function () {
  "use strict";

  const DATA_BASE_URL = ""; // TODO: Set to the cppwrf-daily GitHub Pages URL ending in /latest/.
  const HOUR_MS = 60 * 60 * 1000;
  const MAP_TABS = {
    t2_slp: "2 m Temp + MSLP",
    precip_3h: "3 h Precip",
    wind10: "10 m Wind",
    z500_t850: "500/850 hPa"
  };
  const byId = (id) => document.getElementById(id);

  function formatUtc(stamp) {
    return new Date(stamp).toISOString().slice(0, 16).replace("T", " ") + " UTC";
  }

  function setTime(id, stamp) {
    const time = byId(id);
    if (stamp && Number.isFinite(Date.parse(stamp))) {
      time.dateTime = stamp;
      time.textContent = formatUtc(stamp);
    } else {
      time.textContent = "Unavailable";
    }
  }

  function formatRuntime(seconds) {
    if (!Number.isFinite(seconds)) return "Unavailable";
    const total = Math.round(seconds);
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor(total / 60) % 60;
    return [hours && hours + " h", minutes && minutes + " min", total % 60 + " s"].filter(Boolean).join(" ");
  }

  function showRun(run) {
    setTime("forecast-cycle", run.cycle_utc);
    setTime("forecast-published", run.published_utc);
    byId("forecast-version").textContent = run.cppwrf_version || "Unavailable";
    if (run.cppwrf_commit) {
      const commit = byId("forecast-commit");
      commit.textContent = run.cppwrf_commit.slice(0, 12);
      commit.title = run.cppwrf_commit;
      commit.hidden = false;
    }
    byId("forecast-runtime").textContent = formatRuntime(run.kaggle_wall_s);
    byId("forecast-run").hidden = false;

    const stale = byId("forecast-stale");
    const cycle = Date.parse(run.cycle_utc);
    function updateAge() {
      stale.hidden = Date.now() - cycle <= 30 * HOUR_MS;
    }
    updateAge();
    if (stale.hidden) {
      const ageTimer = window.setInterval(() => {
        updateAge();
        if (!stale.hidden) window.clearInterval(ageTimer);
      }, 60 * 1000);
    }

    if (run.identity_check) {
      // The renderer embeds the report. The daily publisher need not host a separate file.
      const identity = byId("forecast-identity");
      const diffs = run.identity_check.gpu_vs_cpu_diffs;
      byId("forecast-identity-result").textContent = Number.isInteger(diffs)
        ? diffs + (diffs === 1 ? " GPU–CPU difference" : " GPU–CPU differences")
        : "Report available";
      identity.querySelector("pre").textContent = JSON.stringify(run.identity_check, null, 2);
      identity.hidden = false;
    }
  }

  function showMaps(run, base) {
    const leads = run.leads_h;
    const products = Object.entries(run.products);
    const loaded = new Set();
    const tabList = byId("forecast-products");
    const panel = byId("forecast-map");
    const range = byId("forecast-lead");
    const play = byId("forecast-play");
    const image = byId("forecast-image");
    const error = byId("forecast-image-error");
    const cycle = Date.parse(run.cycle_utc);
    let active = 0;
    let index = 0;
    let timer;

    function frameUrl(product, lead) {
      const url = new URL(product.frames[lead], base);
      url.searchParams.set("run", run.published_utc);
      return url.href;
    }

    function preload(product, lead) {
      const url = frameUrl(product, lead);
      if (loaded.has(url)) return;
      loaded.add(url);
      const frame = new Image();
      frame.onerror = () => loaded.delete(url);
      frame.src = url;
    }

    function showFrame(next) {
      index = next;
      const lead = leads[index];
      const product = products[active][1];
      const leadText = "+" + String(lead).padStart(2, "0") + " h";
      range.value = lead;
      range.setAttribute("aria-valuetext", lead + " hours");
      byId("forecast-lead-value").textContent = leadText;
      byId("forecast-valid").textContent = "Valid " + formatUtc(cycle + lead * HOUR_MS);
      image.alt = product.title + " at " + leadText;
      image.hidden = false;
      error.hidden = true;
      image.src = frameUrl(product, lead);
      if (leads.length > 1) {
        for (const offset of [-1, 1, 2]) {
          const nextLead = leads[(index + offset + leads.length) % leads.length];
          if (nextLead !== lead) preload(product, nextLead);
        }
      }
    }

    function stop() {
      window.clearInterval(timer);
      timer = undefined;
      play.textContent = "Play";
    }

    function selectTab(next, focus) {
      const previous = tabs[active];
      previous.setAttribute("aria-selected", "false");
      previous.tabIndex = -1;
      active = next;
      const tab = tabs[active];
      tab.setAttribute("aria-selected", "true");
      tab.tabIndex = 0;
      panel.setAttribute("aria-labelledby", tab.id);
      if (focus) tab.focus();
      showFrame(index);
    }

    const tabs = products.map(([key, product], position) => {
      const tab = document.createElement("button");
      tab.type = "button";
      tab.id = "forecast-tab-" + key;
      tab.textContent = MAP_TABS[key] || product.title;
      tab.title = product.title;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", panel.id);
      tab.setAttribute("aria-selected", "false");
      tab.tabIndex = -1;
      tab.addEventListener("click", () => selectTab(position, false));
      tabList.append(tab);
      return tab;
    });

    tabList.addEventListener("keydown", (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const last = tabs.length - 1;
      const target = {
        ArrowLeft: active === 0 ? last : active - 1,
        ArrowRight: active === last ? 0 : active + 1,
        Home: 0,
        End: last
      }[event.key];
      if (!Number.isInteger(target)) return;
      event.preventDefault();
      selectTab(target, true);
    });

    range.min = leads[0];
    range.max = leads[leads.length - 1];
    range.disabled = play.disabled = leads.length < 2;
    range.addEventListener("input", () => {
      stop();
      showFrame(leads.indexOf(Number(range.value)));
    });
    panel.addEventListener("keydown", (event) => {
      if (event.target === range || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      stop();
      const next = index + (event.key === "ArrowLeft" ? -1 : 1);
      if (next >= 0 && next < leads.length) showFrame(next);
    });
    play.addEventListener("click", () => {
      if (timer !== undefined) {
        stop();
      } else {
        play.textContent = "Pause";
        timer = window.setInterval(() => showFrame((index + 1) % leads.length), 550);
      }
    });
    image.addEventListener("load", () => {
      if (image.currentSrc) loaded.add(image.currentSrc);
    });
    image.addEventListener("error", () => {
      loaded.delete(image.src);
      image.hidden = true;
      error.hidden = false;
    });

    byId("forecast-domain").hidden = !run.domains.includes("d01");
    byId("forecast-maps").hidden = false;
    selectTab(0, false);
  }

  function svgElement(tag, attributes, content) {
    const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    if (content !== undefined) element.textContent = content;
    return element;
  }

  function drawMeteogram(svg, station, width) {
    const series = station.series;
    const first = series[0].lead_h;
    const last = series[series.length - 1].lead_h;
    const left = 37;
    const right = width - 20;
    const height = 348;
    const span = last - first || 1;
    const x = (lead) => left + (lead - first) * (right - left) / span;
    const plotHeight = 62;

    svg.setAttribute("viewBox", "0 0 " + width + " " + height);
    svg.replaceChildren(
      svgElement("title", { id: "meteogram-title" }, station.name + " meteogram"),
      svgElement("desc", { id: "meteogram-description" },
        "Hourly temperature, dew point, precipitation and wind speed from +" + first + " to +" + last + " hours.")
    );

    const tickStep = width < 480 ? 24 : 12;
    const ticks = [first];
    for (let lead = first + tickStep; lead < last; lead += tickStep) {
      if (last - lead >= tickStep / 2) ticks.push(lead);
    }
    if (last > first) ticks.push(last);

    const panels = [
      { title: "Temperature and dew point (°C)", fields: ["T2C", "TD2"], minSpan: 2 },
      { title: "Hourly precipitation (mm)", fields: ["PRECIP_1H"], minSpan: 1, bars: true },
      { title: "10 m wind speed (m/s)", fields: ["WSPD10"], minSpan: 2 }
    ];
    panels.forEach((panel, position) => {
      const top = 26 + position * 102;
      const bottom = top + plotHeight;
      const values = series.flatMap((row) => panel.fields.map((key) => row[key]));
      const minimum = position === 0 ? Math.floor(Math.min(...values)) : 0;
      const half = Math.max(panel.minSpan / 2, Math.ceil((Math.max(...values) - minimum) / 2));
      const y = (value) => bottom - (value - minimum) / (2 * half) * plotHeight;
      const plot = svgElement("g", {});
      plot.append(svgElement("text", { x: 0, y: top - 10, class: "chart-heading" }, panel.title));
      for (const value of [minimum, minimum + half, minimum + 2 * half]) {
        const at = y(value);
        plot.append(
          svgElement("line", { x1: left, x2: right, y1: at, y2: at, class: "chart-grid" }),
          svgElement("text", { x: left - 6, y: at + 4, "text-anchor": "end" }, value)
        );
      }
      for (const lead of ticks) {
        const at = x(lead);
        plot.append(svgElement("line", { x1: at, x2: at, y1: top, y2: bottom, class: "chart-grid" }));
        if (position === panels.length - 1) {
          plot.append(svgElement("text", { x: at, y: bottom + 20, "text-anchor": "middle" }, "+" + lead));
        }
      }
      for (const field of panel.fields) {
        if (panel.bars) {
          const barWidth = Math.min(9, (right - left) / (span + 1) * .76);
          for (const row of series) {
            if (!row[field]) continue;
            const at = y(row[field]);
            plot.append(svgElement("rect", {
              x: x(row.lead_h) - barWidth / 2, y: at, width: barWidth, height: bottom - at,
              class: "chart-rain"
            }));
          }
        } else {
          plot.append(svgElement("polyline", {
            points: series.map((row) => x(row.lead_h) + "," + y(row[field])).join(" "),
            class: field === "TD2" ? "chart-line chart-dewpoint" : "chart-line"
          }));
        }
      }
      svg.append(plot);
    });
    svg.append(svgElement("text", { x: (left + right) / 2, y: height - 5, "text-anchor": "middle" },
      "Forecast lead (hours)"));
  }

  function showStations(data) {
    const select = byId("forecast-city");
    const svg = byId("forecast-meteogram");
    let drawnStation;
    let drawnWidth;
    for (const [index, station] of data.stations.entries()) {
      select.add(new Option(station.name, index, false, station.name === "Antalya"));
    }

    function draw() {
      const station = data.stations[select.selectedIndex];
      const width = Math.round(svg.getBoundingClientRect().width);
      if (width <= 0 || (station === drawnStation && width === drawnWidth)) return;
      drawMeteogram(svg, station, width);
      drawnStation = station;
      drawnWidth = width;
    }

    byId("forecast-station-controls").hidden = false;
    select.addEventListener("change", draw);
    draw();
    new ResizeObserver(draw).observe(svg);
    byId("forecast-stations-status").hidden = true;
  }

  async function readJson(base, path) {
    const response = await fetch(new URL(path, base), { cache: "no-cache" });
    if (!response.ok) throw new Error(path + " returned HTTP " + response.status);
    return response.json();
  }

  async function loadForecast() {
    const status = byId("forecast-status");
    const sample = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname) &&
      new URLSearchParams(location.search).get("sample") === "1";
    if (!sample && !DATA_BASE_URL) {
      status.textContent = "Forecast data is not available yet.";
      return;
    }

    status.textContent = "Loading forecast data…";
    try {
      const base = new URL(sample ? "dev/forecast-data/" : DATA_BASE_URL, document.baseURI);
      const run = await readJson(base, "latest.json");
      if (!Number.isFinite(Date.parse(run.cycle_utc)) || !run.leads_h.length || !Object.keys(run.products).length) {
        throw new Error("Incomplete forecast index");
      }
      showRun(run);
      showMaps(run, base);
      status.textContent = sample ? "Local sample data." : "";
      status.hidden = !sample;

      byId("forecast-stations").hidden = false;
      try {
        const stations = await readJson(base, "stations.json");
        if (stations.cycle_utc !== run.cycle_utc || !stations.stations.length) {
          throw new Error("City data does not match the forecast cycle");
        }
        showStations(stations);
      } catch {
        byId("forecast-station-controls").hidden = true;
        byId("forecast-stations-status").textContent = "City data is unavailable for this forecast cycle.";
      }
    } catch {
      status.textContent = sample ? "Local sample data could not be loaded." : "Forecast data could not be loaded.";
    }
  }

  loadForecast();
})();
