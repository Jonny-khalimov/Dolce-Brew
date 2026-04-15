(function () {
  var form = document.getElementById("login-form");
  if (!form) return;

  function setError(id, text) {
    var hint = document.querySelector('[data-error-for="' + id + '"]');
    if (hint) hint.textContent = text || "";
  }

  form.addEventListener("submit", function (e) {
    var nick = document.getElementById("login-nickname");
    var pass = document.getElementById("login-password");
    var valid = true;

    setError("login-nickname", "");
    setError("login-password", "");

    if (!nick.value.trim() || nick.value.trim().length < 2) {
      setError("login-nickname", "Nickname must be at least 2 characters.");
      valid = false;
    }

    if (!pass.value || pass.value.length < 4) {
      setError("login-password", "Password must be at least 4 characters.");
      valid = false;
    }

    if (!valid) e.preventDefault();
  });
})();
