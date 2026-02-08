const fetch = require("node-fetch");

const ROLI_ITEM_DETAILS_URL = "https://www.rolimons.com/itemapi/itemdetails";

function getMetric(itemArr, metric) {
  if (metric === "rap") {
    const v = itemArr[2];
    return (typeof v === "number") ? v : null;
  }
  if (metric === "value") {
    const v = itemArr[3];
    if (v === -1) return null; // no value assigned
    return (typeof v === "number") ? v : null;
  }
  return null;
}

async function fetchItemDetails() {
  const res = await fetch(ROLI_ITEM_DETAILS_URL, {
    headers: { "User-Agent": "rolibot/1.3 (personal bot)" }
  });
  if (!res.ok) throw new Error(`Rolimon API HTTP ${res.status}`);
  const json = await res.json();
  if (!json?.success || !json?.items) throw new Error("Unexpected Rolimon API response");
  return json.items;
}

function parseItemId(input) {
  const s = String(input).trim();
  const m1 = s.match(/\/item\/(\d+)/i);
  if (m1) return m1[1];
  const m2 = s.match(/(\d{4,})/);
  if (m2) return m2[1];
  return null;
}

function rolimonsLink(itemId) {
  return `https://www.rolimons.com/item/${itemId}`;
}

module.exports = { fetchItemDetails, getMetric, parseItemId, rolimonsLink };
