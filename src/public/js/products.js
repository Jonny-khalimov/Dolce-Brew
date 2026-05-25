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

(function () {
  var cat = document.getElementById("add-product-category");
  var coll = document.getElementById("add-product-collection");
  if (!cat || !coll) return;
  var map = { COFFEE: "COFFEE", NON_COFFEE: "NON_COFFEE", JUICE: "ADE", SMOOTHIE: "SMOOTHIE", DESSERTS: "DESSERT" };
  function sync() {
    var v = cat.value;
    coll.value = map[v] || "OTHER";
  }
  cat.addEventListener("change", sync);
})();

var PRODUCT_SIZE_ROWS = 3;
var MAX_VARIANT_SLOTS = 6;

/** Rows 2–3: when size is cleared, clear HOT/ICE (checkboxes stay enabled). */
(function () {
  function syncSizeTempRow(form, rowIndex) {
    if (rowIndex < 2 || rowIndex > PRODUCT_SIZE_ROWS) return;
    var sizeEl = form.elements["size" + rowIndex];
    var row = form.querySelector('.add-size-row[data-size-row="' + rowIndex + '"]');
    if (!sizeEl || !row) return;
    var hasSize = String(sizeEl.value || "").trim() !== "";
    var hot = row.querySelector("input.product-temp-hot");
    var ice = row.querySelector("input.product-temp-ice");
    if (!hasSize) {
      if (hot) {
        hot.checked = false;
        hot.disabled = false;
        hot.removeAttribute("title");
      }
      if (ice) {
        ice.checked = false;
        ice.disabled = false;
        ice.removeAttribute("title");
      }
    } else {
      if (hot) {
        hot.disabled = false;
        hot.removeAttribute("title");
      }
      if (ice) {
        ice.disabled = false;
        ice.removeAttribute("title");
      }
    }
  }

  function wireForm(form) {
    if (!form) return;
    function sync23() {
      syncSizeTempRow(form, 2);
      syncSizeTempRow(form, 3);
    }
    form.addEventListener("change", function (e) {
      var t = e.target;
      if (!t || !t.name) return;
      if (t.name === "size2" || t.name === "size3") syncSizeTempRow(form, t.name === "size2" ? 2 : 3);
    });
    sync23();
  }

  wireForm(document.querySelector(".add-product-form"));
  document.querySelectorAll(".edit-product-form").forEach(function (f) {
    wireForm(f);
  });

  document.addEventListener(
    "toggle",
    function (e) {
      var el = e.target;
      if (!el || el.tagName !== "DETAILS") return;
      if (!el.classList.contains("product-edit-details")) return;
      if (!el.open) return;
      var form = el.querySelector(".edit-product-form");
      if (!form) return;
      syncSizeTempRow(form, 2);
      syncSizeTempRow(form, 3);
    },
    true
  );
})();

(function () {
  document.addEventListener("click", function (e) {
    var cancel = e.target.closest(".add-product-cancel");
    if (!cancel) return;
    var d = cancel.closest(".add-product-details");
    if (d) d.removeAttribute("open");
  });
})();

(function () {
  var grid = document.querySelector("[data-product-grid]");
  if (!grid) return;
  grid.addEventListener("click", function (e) {
    var btn = e.target.closest(".media-nav");
    if (!btn) return;
    var carousel = btn.closest(".media-carousel");
    if (!carousel) return;
    var slides = carousel.querySelectorAll(".media-slide");
    if (slides.length < 2) return;
    var active = carousel.querySelector(".media-slide.is-active");
    var idx = 0;
    for (var i = 0; i < slides.length; i++) {
      if (slides[i] === active) idx = i;
    }
    if (btn.classList.contains("media-nav-next")) {
      idx = (idx + 1) % slides.length;
    } else {
      idx = (idx - 1 + slides.length) % slides.length;
    }
    for (var j = 0; j < slides.length; j++) {
      slides[j].classList.toggle("is-active", j === idx);
    }
  });
})();

(function () {
  function formCategoryIsDesserts(form) {
    var cat = form.elements["productCategory"];
    return cat && String(cat.value || "").toUpperCase() === "DESSERTS";
  }

  /** SCOOP (and category DESSERTS) may omit HOT/ICE; API still needs a temp — we store HOT. */
  function sizeUsesDefaultTempWhenNoChecks(size) {
    return String(size || "").toUpperCase() === "SCOOP";
  }

  function flattenProductSizeVariants(form) {
    var slots = [];
    var i;
    for (i = 1; i <= PRODUCT_SIZE_ROWS; i++) {
      var sizeEl = form.elements["size" + i];
      var priceEl = form.elements["price" + i];
      var stockEl = form.elements["inStock" + i];
      if (!sizeEl || !priceEl) continue;
      var size = (sizeEl.value || "").trim();
      var row = form.querySelector('.add-size-row[data-size-row="' + i + '"]');
      var hot = row && row.querySelector("input.product-temp-hot");
      var ice = row && row.querySelector("input.product-temp-ice");
      var hotOn = hot && hot.checked;
      var iceOn = ice && ice.checked;
      if (size === "") {
        if (hotOn || iceOn) {
          alert("Row " + i + ": choose a size for this row, or uncheck HOT and ICE.");
          return false;
        }
        continue;
      }
      var rawPrice = priceEl.value;
      if (rawPrice === undefined || rawPrice === "") {
        alert("Row " + i + ": enter a price.");
        return false;
      }
      var priceNum = Number(rawPrice);
      if (Number.isNaN(priceNum)) {
        alert("Row " + i + ": invalid price.");
        return false;
      }
      var inStock = stockEl && stockEl.checked;

      var useDefaultTemp =
        !hotOn && !iceOn && (formCategoryIsDesserts(form) || sizeUsesDefaultTempWhenNoChecks(size));
      if (useDefaultTemp) {
        slots.push({ size: size, temperature: "HOT", price: String(rawPrice), inStock: inStock });
        continue;
      }
      if (!hotOn && !iceOn) {
        alert("Row " + i + ": choose HOT and/or ICE.");
        return false;
      }
      if (hotOn) slots.push({ size: size, temperature: "HOT", price: String(rawPrice), inStock: inStock });
      if (iceOn) slots.push({ size: size, temperature: "ICE", price: String(rawPrice), inStock: inStock });
    }
    if (slots.length === 0) {
      alert("Add at least one size with a price (HOT/ICE for drinks; optional for DESSERTS or SCOOP).");
      return false;
    }
    if (slots.length > MAX_VARIANT_SLOTS) {
      alert(
        "Too many variants (max 6). Each row with HOT+ICE uses 2 slots. Use fewer rows or one temperature per row."
      );
      return false;
    }
    for (i = 0; i < 6; i++) {
      var slot = slots[i];
      var si = i + 1;
      var sz = form.elements["size" + si];
      var tp = form.elements["temperature" + si];
      var pr = form.elements["price" + si];
      var st = form.elements["inStock" + si];
      if (sz) sz.value = slot ? slot.size : "";
      if (tp) tp.value = slot ? slot.temperature : "";
      if (pr) pr.value = slot ? slot.price : "";
      if (st && st.type === "checkbox") st.checked = slot ? slot.inStock : false;
    }
    return true;
  }

  var addForm = document.querySelector(".add-product-form");
  if (addForm) {
    addForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!addForm.checkValidity()) {
        addForm.reportValidity();
        return;
      }
      if (!flattenProductSizeVariants(addForm)) return;
      addForm.submit();
    });
  }

  document.addEventListener("click", function (e) {
    var rm = e.target.closest(".edit-product-thumb-remove");
    if (!rm) return;
    e.preventDefault();
    var fig = rm.closest(".edit-product-thumb");
    var form = rm.closest(".edit-product-form");
    if (!fig || !form) return;
    var url = fig.getAttribute("data-edit-image-url");
    fig.remove();
    var ta = form.querySelector(".edit-existing-images-json");
    if (ta) {
      try {
        var arr = JSON.parse(ta.value || "[]");
        if (!Array.isArray(arr)) arr = [];
        arr = arr.filter(function (u) {
          return u !== url;
        });
        ta.value = JSON.stringify(arr);
      } catch (_) {
        ta.value = "[]";
      }
    }
    var wrap = form.querySelector("[data-edit-previews]");
    if (wrap && !wrap.querySelector(".edit-product-thumb")) {
      var empty = wrap.querySelector("[data-edit-empty-msg]");
      if (!empty) {
        empty = document.createElement("p");
        empty.className = "edit-product-no-images";
        empty.setAttribute("data-edit-empty-msg", "true");
        empty.textContent = "No images uploaded";
        wrap.appendChild(empty);
      }
    }
  });
  document.addEventListener("submit", function (e) {
    var form = e.target.closest(".edit-product-form");
    if (!form) return;
    e.preventDefault();
    var id = form.getAttribute("data-product-id");
    if (!id) return;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    if (!flattenProductSizeVariants(form)) return;
    var fd = new FormData(form);
    fetch("/admin/product/" + encodeURIComponent(id), {
      method: "POST",
      credentials: "same-origin",
      body: fd
    })
      .then(function (r) {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then(function () {
        alert("Saved");
        window.location.reload();
      })
      .catch(function () {
        alert("Update failed");
      });
  });
  document.addEventListener("click", function (e) {
    if (e.target.classList.contains("product-edit-backdrop")) {
      var d = e.target.closest(".product-edit-details");
      if (d) d.removeAttribute("open");
    }
    if (e.target.closest(".product-edit-cancel")) {
      e.preventDefault();
      var d2 = e.target.closest(".product-edit-details");
      if (d2) d2.removeAttribute("open");
    }
  });
})();

(function () {
  document.addEventListener("click", function (e) {
    var pill = e.target.closest(".product-availability-pill");
    if (!pill) return;
    var id = pill.getAttribute("data-product-id");
    if (!id) return;
    var cur = pill.getAttribute("data-status") || "PAUSE";
    var next = cur === "PROCESS" ? "PAUSE" : "PROCESS";
    pill.disabled = true;
    fetch("/admin/product/" + encodeURIComponent(id), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ productStatus: next })
    })
      .then(function (r) {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then(function () {
        window.location.reload();
      })
      .catch(function () {
        pill.disabled = false;
        alert("Update failed");
      });
  });
})();

(function () {
  document.addEventListener("focusin", function (e) {
    var sel = e.target.closest(".new-product-status");
    if (!sel) return;
    sel.dataset.prevStatus = sel.value;
  });

  document.addEventListener("change", function (e) {
    var sel = e.target.closest(".new-product-status");
    if (!sel) return;
    var id = sel.getAttribute("data-id");
    if (!id) return;
    var status = sel.value;
    var prev = sel.dataset.prevStatus;

    if (status === "DELETE") {
      if (!window.confirm("Delete this product?")) {
        sel.value = prev != null && prev !== "" ? prev : "PAUSE";
        return;
      }
    }

    sel.disabled = true;
    fetch("/admin/product/" + encodeURIComponent(id), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ productStatus: status })
    })
      .then(function (r) {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then(function () {
        window.location.reload();
      })
      .catch(function () {
        sel.disabled = false;
        sel.value = prev != null && prev !== "" ? prev : "PAUSE";
        alert("Update failed");
      });
  });
})();
