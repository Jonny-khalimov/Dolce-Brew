(function () {
  var search = document.querySelector("[data-user-search]");
  var table = document.querySelector("[data-user-table]");

  function applySearch() {
    if (!table) return;
    var q = (search && search.value.trim().toLowerCase()) || "";
    var rows = table.querySelectorAll("tbody tr");
    rows.forEach(function (row) {
      var bag = row.getAttribute("data-search") || "";
      row.style.display = !q || bag.indexOf(q) !== -1 ? "" : "none";
    });
  }

  if (search) {
    search.addEventListener("input", applySearch);
  }
})();
