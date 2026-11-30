"use strict";

const form = document.querySelector("#filters");
const query = document.querySelector("#query");
const family = document.querySelector("#family");
const status = document.querySelector("#status");
const rows = document.querySelector("#perfume-rows");
const table = document.querySelector("#table-wrap");
const count = document.querySelector("#result-count");
const empty = document.querySelector("#empty");
const sampleNote = document.querySelector("#sample-note");

for (const name of new Set(perfumes.map((perfume) => perfume.family))) {
  family.add(new Option(name, name));
}

document.querySelector("#wishlist-total").textContent =
  perfumes.filter((perfume) => perfume.status === "想試香").length;
document.querySelector("#tested-total").textContent =
  perfumes.filter((perfume) => perfume.status === "已試香").length;

const examples = perfumes.filter((perfume) => perfume.example).length;
sampleNote.hidden = examples === 0;
if (examples > 0 && examples < perfumes.length) {
  sampleNote.textContent = "標示「示範」的品項、價格、地點與心得為練習資料。";
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function cell(label, content, className) {
  const node = document.createElement("td");
  node.dataset.label = label;
  if (className) node.className = className;
  const value = document.createElement("div");
  value.append(content);
  node.append(value);
  return node;
}

function httpsUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

function link(label, url) {
  const node = element("a", label, "text-link");
  node.href = url;
  return node;
}

function priceDetails(perfume) {
  const { price } = perfume;
  if (!price) return element("span", perfume.status === "已試香" ? "待補價格" : "—", "secondary");

  const content = document.createDocumentFragment();
  const amount = price.amount.toLocaleString("zh-TW");
  const currency = price.currency === "TWD" ? "NT$" : price.currency + " ";
  content.append(element("strong", currency + amount));
  const info = [price.sizeMl + " mL", price.market, price.checkedOn].filter(Boolean);
  content.append(element("span", info.join(" · "), "secondary"));
  const source = httpsUrl(price.sourceUrl);
  if (source) content.append(link("價格來源", source));
  return content;
}

function trialDetails(perfume) {
  const { trial } = perfume;
  const content = document.createDocumentFragment();
  const location = [trial?.city, trial?.venue].filter(Boolean).join(" · ");
  const fallback = perfume.status === "已試香" ? "待補試香地" : "—";
  content.append(element("span", location || fallback, location ? "" : "secondary"));
  const info = [trial?.date, trial?.method].filter(Boolean).join(" · ");
  if (info) content.append(element("span", info, "secondary"));
  return content;
}

function perfumeRow(perfume) {
  const row = document.createElement("tr");
  const name = document.createElement("th");
  name.scope = "row";
  name.append(element("span", perfume.brand, "secondary"), element("span", perfume.name, "name"));
  if (perfume.example) name.append(element("span", "示範", "example"));
  if (perfume.concentration) name.append(element("span", perfume.concentration, "secondary"));

  const scent = document.createDocumentFragment();
  scent.append(element("strong", perfume.family));
  if (perfume.notes.length) scent.append(element("span", perfume.notes.join("・"), "secondary"));

  const style = perfume.status === "已試香" ? "badge tested" : "badge wishlist";
  const officialUrl = httpsUrl(perfume.officialUrl || perfume.source);
  const official = officialUrl
    ? link("品牌官網", officialUrl)
    : element("span", perfume.example ? "—" : "待補官網", "secondary");

  row.append(
    name,
    cell("香調", scent),
    cell("試香狀態", element("span", perfume.status, style)),
    cell("價格／容量", priceDetails(perfume), "price"),
    cell("官網", official),
    cell("試香地", trialDetails(perfume)),
    cell("我的感受", perfume.impression || "—", "impression"),
    cell("購買意願", perfume.decision || "—", "decision"),
  );
  return row;
}

function render() {
  const terms = query.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const matches = perfumes.filter((perfume) => {
    const searchable = [
      perfume.brand, perfume.name, perfume.concentration, perfume.family,
      ...perfume.notes, perfume.trial?.city, perfume.trial?.venue,
    ].join(" ").toLocaleLowerCase();
    return terms.every((term) => searchable.includes(term))
      && (!family.value || perfume.family === family.value)
      && (!status.value || perfume.status === status.value);
  });

  rows.replaceChildren(...matches.map(perfumeRow));
  count.textContent = `顯示 ${matches.length} 款，共 ${perfumes.length} 款`;
  table.hidden = matches.length === 0;
  empty.hidden = matches.length > 0;
}

query.addEventListener("input", render);
family.addEventListener("change", render);
status.addEventListener("change", render);
form.addEventListener("submit", (event) => event.preventDefault());
form.addEventListener("reset", (event) => {
  event.preventDefault();
  query.value = "";
  family.value = "";
  status.value = "";
  render();
});
render();
