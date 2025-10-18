import { getPriceComparisonPerplexity } from "../scripts/priceAI.js";
import { API_KEY } from "../const.js";
const input = document.getElementById("productInput");
const btn = document.getElementById("checkPrice");
const results = document.getElementById("priceResults");

btn.addEventListener("click", async () => {
  const product = input.value.trim();
  if (!product) return;

  results.classList.remove("empty-state");
  results.innerHTML = `<div class="loading-spinner"></div>`;

  try {
    const apiKey = `${API_KEY}`;
    const data = await getPriceComparisonPerplexity(product, apiKey);
    if (!data) {
      results.innerHTML = `<span style="color:#e74c3c; font-weight:600;">No data found</span>`;
      return;
    }

    const stores = [
      {
        name: "Amazon",
        value: data.amazon.price,
        discount: data.amazon.discount,
        url: `https://www.amazon.in/s?k=${encodeURIComponent(product)}`,
        icon: "🅰️",
      },
      {
        name: "Flipkart",
        value: data.flipkart.price,
        discount: data.flipkart.discount,
        url: `https://www.flipkart.com/search?q=${encodeURIComponent(product)}`,
        icon: "🅵",
      },
      {
        name: "Croma",
        value: data.chroma.price,
        discount: data.chroma.discount,
        url: `https://www.croma.com/search/?q=${encodeURIComponent(product)}`,
        icon: "🅲",
      },
      {
        name: "Reliance",
        value: data.reliance.price,
        discount: data.reliance.discount,
        url: `https://www.reliancedigital.in/search?q=${encodeURIComponent(
          product
        )}`,
        icon: "🆁",
      },
    ];

    const formatCurrency = (value) =>
      `₹${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

    const validPrices = stores
      .map((store) => Number(store.value))
      .filter((value) => Number.isFinite(value) && value > 0);

    const minPrice =
      validPrices.length > 0
        ? Math.min(...validPrices)
        : Number.POSITIVE_INFINITY;
    const maxPrice =
      validPrices.length > 0
        ? Math.max(...validPrices)
        : Number.NEGATIVE_INFINITY;

    const priceRows = stores
      .map((store) => {
        const numericPrice = Number(store.value);
        const hasPrice = Number.isFinite(numericPrice) && numericPrice > 0;
        const numericDiscount = Number(store.discount);
        const hasDiscount =
          Number.isFinite(numericDiscount) && numericDiscount >= 0;

        const priceBadge = hasPrice
          ? formatCurrency(numericPrice)
          : "Not available";

        const rowClasses = ["compact-price-row"];
        if (hasPrice && numericPrice === minPrice) rowClasses.push("best");
        if (!hasPrice) rowClasses.push("unavailable");

        return `
        <div class="${rowClasses.join(" ")}">
          <span class="store-pill">
            <span class="store-icon">${store.icon}</span>
            ${store.name}
          </span>
          <span class="price-pill">${priceBadge}</span>
          <a class="visit-link" href="${
            store.url
          }" target="_blank" rel="noopener noreferrer">Link</a>
        </div>
      `;
      })
      .join("");

    const rangeSummary =
      validPrices.length > 0
        ? `
      <div class="compact-summary">
        <span class="summary-highlight">Best: ${formatCurrency(minPrice)}</span>
        <span class="summary-range">Range: ${formatCurrency(
          minPrice
        )} – ${formatCurrency(maxPrice)}</span>
      </div>
    `
        : "";

    results.innerHTML = `<div class="compact-price-grid">${priceRows}</div>${rangeSummary}`;
  } catch (err) {
    console.error(err);
    results.innerHTML = `<span style="color:#e74c3c; font-weight:600;">Error fetching data</span>`;
  }
});
window.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const product = params.get("product");
  if (product) {
    input.value = product;
    btn.click();
  }
});
