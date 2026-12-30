(function () {
  function render(list, items) {
    if (!list || !items || !items.length) return;
    list.innerHTML = "";
    items.forEach(function (item) {
      var li = document.createElement("li");
      li.className = "post-item";
      var head = document.createElement("div");
      head.className = "post-head";
      var title = document.createElement("h3");
      if (item.status === "coming-soon" || !item.slug) {
        title.textContent = item.title;
      } else {
        var a = document.createElement("a");
        a.href = "/posts/" + item.slug + "/";
        a.textContent = item.title;
        title.appendChild(a);
      }
      head.appendChild(title);
      if (item.status === "coming-soon") {
        var meta = document.createElement("span");
        meta.className = "meta";
        meta.textContent = "Coming soon";
        head.appendChild(meta);
      }
      li.appendChild(head);
      if (item.summary) {
        var p = document.createElement("p");
        p.textContent = item.summary;
        li.appendChild(p);
      }
      list.appendChild(li);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var lists = document.querySelectorAll("[data-posts]");
    if (!lists.length) return;
    fetch("/posts/posts.json")
      .then(function (res) {
        if (!res.ok) throw new Error("posts");
        return res.json();
      })
      .then(function (items) {
        lists.forEach(function (list) {
          render(list, items);
        });
      })
      .catch(function () {});
  });
})();
