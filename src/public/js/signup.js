(function () {
  var form = document.getElementById("signup-form");
  if (!form) return;

  function setError(id, message) {
    var el = document.querySelector('[data-error-for="' + id + '"]');
    if (el) el.textContent = message || "";
  }

  function phoneOk(value) {
    return String(value).replace(/\D/g, "").length >= 8;
  }

  form.addEventListener("submit", function (e) {
    var nickname = document.getElementById("signup-nickname");
    var phone = document.getElementById("signup-phone");
    var pass = document.getElementById("signup-password");
    setError("signup-nickname", "");
    setError("signup-phone", "");
    setError("signup-password", "");

    var ok = true;
    var nickVal = (nickname && nickname.value.trim()) || "";
    var phoneVal = (phone && phone.value.trim()) || "";

    if (!nickVal || nickVal.length < 2) {
      setError("signup-nickname", "Nickname must be at least 2 characters.");
      ok = false;
    }

    if (!phoneOk(phoneVal)) {
      setError("signup-phone", "Please enter a valid phone number.");
      ok = false;
    }

    if (!pass.value || pass.value.length < 4) {
      setError("signup-password", "Password must be at least 4 characters.");
      ok = false;
    }

    if (!ok) e.preventDefault();
  });
})();
