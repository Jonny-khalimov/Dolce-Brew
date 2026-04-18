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

(function () {
  var table = document.querySelector("[data-user-table]");
  if (!table) return;

  table.addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-member-status]");
    if (!btn) return;
    var status = btn.getAttribute("data-member-status");
    if (!status) return;
    var row = btn.closest("tr");
    if (!row) return;
    var id = row.getAttribute("data-member-id");
    if (!id) {
      alert("Cannot update this row (no member id).");
      return;
    }
    if (status === "DELETE" && !window.confirm("Set this member status to DELETE?")) return;

    var buttons = row.querySelectorAll("button[data-member-status]");
    buttons.forEach(function (b) {
      b.disabled = true;
    });

    fetch("/admin/edit/user", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ _id: id, memberStatus: status }),
    })
      .then(function (r) {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then(function (payload) {
        var data = payload && payload.data;
        var nextStatus = data && data.memberStatus ? data.memberStatus : status;
        var span = row.querySelector(".status");
        if (span) {
          span.textContent = nextStatus;
          span.className = "status status--" + String(nextStatus).toLowerCase();
        }
      })
      .catch(function () {
        alert("Update failed");
      })
      .finally(function () {
        buttons.forEach(function (b) {
          b.disabled = false;
        });
      });
  });
})();
