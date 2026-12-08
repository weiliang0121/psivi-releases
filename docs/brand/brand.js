(() => {
  const proof = document.querySelector(".proof");
  const artwork = document.querySelector("#large-lockup");
  const download = document.querySelector("#lockup-download");
  const asset = download.href;
  let geometry;
  let downloadUrl;

  async function prepareDownload() {
    try {
      geometry ??= fetch(asset).then(async (response) => {
        if (!response.ok) throw new Error("SVG unavailable");
        return new DOMParser().parseFromString(
          await response.text(),
          "image/svg+xml",
        );
      });
      const master = await geometry;
      const copy = artwork.cloneNode(true);
      copy.removeAttribute("id");
      copy.removeAttribute("class");
      copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      for (const use of copy.querySelectorAll("use")) {
        const id = use.getAttribute("href").split("#")[1];
        if (!copy.querySelector("#" + id))
          copy
            .querySelector("defs")
            .append(master.getElementById(id).cloneNode(true));
        use.setAttribute("href", "#" + id);
      }
      const colors = getComputedStyle(proof);
      const textured = proof.dataset.texture === "dots";
      const fills = {
        ".mark": textured
          ? "url(#dot-surface)"
          : colors.getPropertyValue("--green").trim(),
        ".letters": colors.getPropertyValue("--ink").trim(),
        ".dot-base": colors.getPropertyValue("--dot-base").trim(),
        ".dot-ink": colors.getPropertyValue("--dot-ink").trim(),
      };
      for (const [selector, fill] of Object.entries(fills)) {
        const part = copy.querySelector(selector);
        part.setAttribute("fill", fill);
        part.removeAttribute("class");
      }
      if (!textured) copy.querySelector("pattern").remove();
      const blob = new Blob([new XMLSerializer().serializeToString(copy)], {
        type: "image/svg+xml",
      });
      const previous = downloadUrl;
      downloadUrl = URL.createObjectURL(blob);
      download.href = downloadUrl;
      download.download =
        "psivi-" +
        proof.dataset.texture +
        "-on-" +
        proof.dataset.paper +
        ".svg";
      if (previous) URL.revokeObjectURL(previous);
    } catch {
      download.href = asset;
      download.download = "psivi-logo.svg";
      geometry = undefined;
    }
  }

  function update() {
    proof.dataset.texture = document.querySelector(
      'input[name="texture"]:checked',
    ).value;
    proof.dataset.paper = document.querySelector(
      'input[name="paper"]:checked',
    ).value;
    void prepareDownload();
  }
  document.querySelector(".settings").addEventListener("change", update);
  update();
})();
