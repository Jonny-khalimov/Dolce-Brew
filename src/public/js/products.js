(function () {
  var search = document.querySelector("[data-product-search]");
  var grid = document.querySelector("[data-product-grid]");
  var pills = document.querySelectorAll(".chip[data-category]");

  var currentCategory = "ALL";

  function applyFilters() {
    if (!grid) return;
    var q = (search && search.value.trim().toLowerCase()) || "";
    var cards = grid.querySelectorAll(".product-card");
    cards.forEach(function (card) {
      var name = (card.getAttribute("data-name") || "").toLowerCase();
      var cat = (card.getAttribute("data-category") || "").toUpperCase();
      var matchQ = !q || name.includes(q) || cat.toLowerCase().includes(q);
      var matchC = currentCategory === "ALL" || cat === currentCategory;
      card.classList.toggle("is-hidden", !(matchQ && matchC));
    });
  }

  if (search) {
    search.addEventListener("input", applyFilters);
  }

  pills.forEach(function (pill) {
    pill.addEventListener("click", function () {
      pills.forEach(function (p) {
        p.classList.remove("is-active");
      });
      pill.classList.add("is-active");
      currentCategory = (pill.getAttribute("data-category") || "ALL").toUpperCase();
      applyFilters();
    });
  });
})();
