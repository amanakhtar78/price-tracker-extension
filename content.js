let tooltip;

function createTooltip(productName) {
  tooltip = document.createElement("div");
  tooltip.className = "ai-price-tooltip";
  tooltip.innerHTML = `
    <div class="tooltip-header">🔍 AI Price Comparison</div>
    <div class="loading-spinner"></div>
    <div class="tooltip-body">Fetching prices for <b>${productName}</b>...</div>
    <button id="openPopup">Check Full Comparison</button>
  `;
  document.body.appendChild(tooltip);

  document.getElementById("openPopup").addEventListener("click", () => {
    chrome.runtime.sendMessage({ action: "openPopup", productName });
  });
}

function showTooltip(x, y) {
  tooltip.style.top = y + "px";
  tooltip.style.left = x + "px";
  tooltip.style.display = "block";
}

function hideTooltip() {
  if (tooltip) tooltip.remove();
}

async function fetchAndShowPrice(productName, x, y) {
  hideTooltip();
  createTooltip(productName);
  showTooltip(x, y);

  chrome.runtime.sendMessage(
    { action: "getPriceData", productName },
    (response) => {
      const data = response?.data;
      if (!data) {
        tooltip.querySelector(
          ".tooltip-body"
        ).innerHTML = `<span style="color:red">❌ No data found</span>`;
        return;
      }

      const prices = [
        {
          name: "Amazon",
          value: data.amazon.price,
          discount: data.amazon.discount,
          url: `https://www.amazon.in/s?k=${encodeURIComponent(productName)}`,
          icon: "🅰️",
        },
        {
          name: "Flipkart",
          value: data.flipkart.price,
          discount: data.flipkart.discount,
          url: `https://www.flipkart.com/search?q=${encodeURIComponent(
            productName
          )}`,
          icon: "🅵",
        },
        {
          name: "Croma",
          value: data.chroma.price,
          discount: data.chroma.discount,
          url: `https://www.croma.com/search/?q=${encodeURIComponent(
            productName
          )}`,
          icon: "🅲",
        },
        {
          name: "Reliance",
          value: data.reliance.price,
          discount: data.reliance.discount,
          url: `https://www.reliancedigital.in/search?q=${encodeURIComponent(
            productName
          )}`,
          icon: "🆁",
        },
      ];

      const minPrice = Math.min(...prices.map((p) => p.value));

      tooltip.querySelector(".tooltip-body").innerHTML =
        prices
          .map(
            (p) => `
      <div style="margin:2px 0;${
        p.value === minPrice ? "font-weight:bold;color:green" : ""
      }">
        ${p.icon} ${p.name}: ₹${p.value} (${p.discount}% off)
        <a href="${
          p.url
        }" target="_blank" style="margin-left:5px;color:#e74c3c;text-decoration:none;font-weight:bold;">Buy</a>
      </div>
    `
          )
          .join("") + `<hr/>Range: ₹${data.max_min.min} - ₹${data.max_min.max}`;

      tooltip.querySelector(".loading-spinner").remove();
    }
  );
}

window.addEventListener("message", (event) => {
  if (event.data.type === "showPriceComparison") {
    const selection = window.getSelection();
    let x = 100,
      y = 100;
    if (selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      x = rect.x + window.scrollX;
      y = rect.y + window.scrollY + 30;
    }
    fetchAndShowPrice(event.data.productName, x, y);
  }
});

document.addEventListener("mouseup", (event) => {
  const selectedText = window.getSelection().toString().trim();
  if (!selectedText) {
    hideTooltip();
    return;
  }

  const tooltipExists = document.querySelector(".ai-price-tooltip");
  const clickedInsideTooltip = tooltipExists?.contains(event.target);
  if (clickedInsideTooltip) return;

  fetchAndShowPrice(selectedText, event.pageX, event.pageY);
});
