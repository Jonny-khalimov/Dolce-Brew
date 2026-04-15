(function () {
  var navLinks = document.querySelectorAll(".site-nav .nav-link");
  var floatTarget = document.querySelector("[data-float]");
  var heroImg = document.querySelector(".cup-image");

  navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      navLinks.forEach(function (item) {
        item.classList.remove("is-active");
      });
      link.classList.add("is-active");
    });
  });

  if (floatTarget) {
    window.addEventListener("mousemove", function (event) {
      var width = window.innerWidth || 1;
      var height = window.innerHeight || 1;
      var x = (event.clientX / width - 0.5) * 8;
      var y = (event.clientY / height - 0.5) * 8;
      floatTarget.style.transform = "translate(" + x.toFixed(2) + "px, " + y.toFixed(2) + "px)";
    });
  }

  if (heroImg) {
    heroImg.addEventListener("error", function () {
      heroImg.style.display = "none";
    });
  }
})();
