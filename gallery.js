document.querySelectorAll(".work-gallery").forEach(gallery => {

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = matchMedia("(max-width: 700px)");
  const behavior = () => reducedMotion.matches ? "instant" : "smooth";
  const offset = panel => panel.getBoundingClientRect().left - gallery.getBoundingClientRect().left + gallery.scrollLeft;
  const projectIndex = document.querySelector(".work-tools .project-index");
  const isCaseStrip = gallery.classList.contains("case-strip");
  const artworkViewer = isCaseStrip ? document.querySelector(".artwork-viewer") : null;
  const panels = [...gallery.children];
  const thumbnailBar = document.querySelector("[data-gallery-thumbnails]");

  function wireThumbnails(panels) {
    if (!thumbnailBar) return;
    const buttons = panels.map(panel => {
      const button = document.createElement("button");
      button.type = "button";
      const label = panel.querySelector(".tile-title")?.textContent.trim() || panel.dataset.label;
      button.setAttribute("aria-label", label);
      const photo = panel.querySelector(".work-image, .social-image, .case-art > img, .bai-bottle-photo");
      if (photo) {
        const image = document.createElement("img");
        image.src = photo.src;
        image.alt = "";
        image.loading = "lazy";
        button.append(image);
      } else {
        button.textContent = label;
      }
      button.addEventListener("click", () => gallery.scrollTo({ left: offset(panel), behavior: behavior() }));
      return button;
    });
    thumbnailBar.replaceChildren(...buttons);
    updateThumbnails = () => {
      const center = gallery.scrollLeft + gallery.clientWidth / 2;
      let active = 0;
      let nearest = Infinity;
      panels.forEach((panel, index) => {
        const distance = Math.abs(offset(panel) + panel.offsetWidth / 2 - center);
        if (distance < nearest) {
          nearest = distance;
          active = index;
        }
      });
      buttons.forEach((button, index) => {
        if (index === active) button.setAttribute("aria-current", "true");
        else button.removeAttribute("aria-current");
      });
      const button = buttons[active];
      if (thumbnailBar.offsetWidth && button) {
        const box = button.getBoundingClientRect();
        const bar = thumbnailBar.getBoundingClientRect();
        if (box.left < bar.left || box.right > bar.right) {
          thumbnailBar.scrollTo({ left: thumbnailBar.scrollLeft + box.left - bar.left - (bar.width - box.width) / 2, behavior: behavior() });
        }
      }
    };
    updateThumbnails();
  }

  let updateThumbnails = () => {};
  gallery.addEventListener("scroll", () => updateThumbnails(), { passive: true });

  const zoomButtons = [...document.querySelectorAll("[data-zoom]")];
  let copies = [];
  let following;
  let zoom = 0;
  let holdTimer;
  let holdInterval;
  let held = false;
  let hovered = false;
  let resumeAt = performance.now() + 1500;
  let drag;
  let suppressClick = false;
  let glideFrame = 0;
  let driftFrame = 0;
  let previousTime = 0;
  let speed = 0;
  let driftPosition = 0;

  function loopBounds() {
    if (!following) return null;
    const start = offset(panels[0]);
    const length = offset(following) - start;
    return length > 0 ? { start, length } : null;
  }

  function scrollAt(position) {
    const loop = loopBounds();
    if (loop) {
      position = loop.start + ((position - loop.start) % loop.length + loop.length) % loop.length;
    }
    gallery.scrollLeft = position;
    return position;
  }

  function postponeMotion(delay = 1500) {
    resumeAt = performance.now() + delay;
    speed = 0;
    driftPosition = gallery.scrollLeft;
    cancelAnimationFrame(glideFrame);
  }

  if (isCaseStrip) {
    artworkViewer?.addEventListener("close", () => postponeMotion());
    document.querySelector(".case-start")?.addEventListener("click", () => {
      postponeMotion();
      gallery.scrollTo({ left: 0, behavior: behavior() });
    });
    gallery.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse") hovered = true;
    });
    gallery.addEventListener("pointerleave", () => {
      hovered = false;
      if (!drag) postponeMotion(200);
    });
    window.addEventListener("pageshow", event => {
      if (event.persisted) postponeMotion();
    });
  }

  function cloneTile(panel) {
    const copy = panel.cloneNode(true);
    copy.removeAttribute("id");
    copy.setAttribute("aria-hidden", "true");
    copy.tabIndex = -1;
    copies.push(copy);
    return copy;
  }

  function rebuild(position = 0) {
    copies.forEach(copy => copy.remove());
    copies = [];
    following = undefined;

    if (projectIndex) {
      if (!mobile.matches && !reducedMotion.matches && panels.length > 3) {
        const gap = Number.parseFloat(getComputedStyle(gallery).columnGap) || 0;
        const width = panels.reduce((sum, panel) => sum + panel.offsetWidth + gap, 0);
        const cycles = Math.max(1, Math.ceil(gallery.clientWidth / Math.max(width, 1)));
        const before = Array.from({ length: cycles }, () => panels.map(cloneTile)).flat();
        const after = Array.from({ length: cycles + 1 }, () => panels.map(cloneTile)).flat();
        panels[0].before(...before);
        panels.at(-1).after(...after);
        following = after[0];
      }
    }

    const start = offset(panels[0]);
    scrollAt(start + position);
    wireThumbnails(panels);
    postponeMotion();
  }

  function tick(time) {
    const elapsed = Math.min(time - previousTime, 32);
    previousTime = time;
    const end = gallery.scrollWidth - gallery.clientWidth;
    if ((following || (isCaseStrip && driftPosition < end)) && !hovered && !drag && !document.hidden &&
        !artworkViewer?.open && !gallery.contains(document.activeElement) && time >= resumeAt) {
      speed += (.033 - speed) * Math.min(elapsed / 180, 1);
      const nextPosition = driftPosition + speed * elapsed;
      driftPosition = scrollAt(isCaseStrip ? Math.min(nextPosition, end) : nextPosition);
    } else {
      driftPosition = gallery.scrollLeft;
      speed = 0;
    }
    driftFrame = requestAnimationFrame(tick);
  }

  function startMotion() {
    cancelAnimationFrame(driftFrame);
    if ((projectIndex || isCaseStrip) && !mobile.matches && !reducedMotion.matches) {
      previousTime = performance.now();
      driftFrame = requestAnimationFrame(tick);
    }
  }

  gallery.addEventListener("wheel", event => {
    if (event.ctrlKey || event.shiftKey) return;
    if (gallery.classList.contains("play-row-track") && Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? gallery.clientWidth : 1;
    const delta = (Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY) * unit;
    if (!delta) return;
    const end = gallery.scrollWidth - gallery.clientWidth;
    if (!following && ((delta < 0 && gallery.scrollLeft <= 0) || (delta > 0 && gallery.scrollLeft >= end - 1))) return;

    event.preventDefault();
    postponeMotion();
    let position = scrollAt(gallery.scrollLeft + delta * (reducedMotion.matches ? 1 : .68));
    if (reducedMotion.matches) return;

    let rest = delta * .32;
    const coast = () => {
      const step = rest * .2;
      rest -= step;
      position = scrollAt(position + step);
      if (Math.abs(rest) > 1) glideFrame = requestAnimationFrame(coast);
    };
    glideFrame = requestAnimationFrame(coast);
  }, { passive: false });

  let titleMotion;
  function clearTitle() {
    titleMotion?.cancel();
    titleMotion = undefined;
  }
  gallery.addEventListener("pointerover", event => {
    const tile = event.target.closest(".project-tile");
    if (!tile || tile.contains(event.relatedTarget)) return;
    if (event.pointerType === "mouse") hovered = true;
    if (reducedMotion.matches) return;
    const title = tile.querySelector(".tile-title");
    const caption = title.parentElement;
    const distance = title.getBoundingClientRect().right - caption.getBoundingClientRect().right;
    if (distance < 2) return;
    clearTitle();
    titleMotion = title.animate([
      { transform: "translateX(0)", offset: 0 },
      { transform: "translateX(0)", offset: .14 },
      { transform: `translateX(${-distance}px)`, offset: .48 },
      { transform: `translateX(${-distance}px)`, offset: .62 },
      { transform: "translateX(0)", offset: 1 }
    ], { duration: Math.max(4200, distance * 90), iterations: Infinity, easing: "ease-in-out" });
  });
  gallery.addEventListener("pointerout", event => {
    const tile = event.target.closest(".project-tile");
    if (!tile || tile.contains(event.relatedTarget)) return;
    if (event.pointerType === "mouse" && !gallery.contains(event.relatedTarget?.closest?.(".project-tile"))) {
      hovered = false;
      if (!drag) postponeMotion(200);
    }
    if (!titleMotion) return;
    const title = tile.querySelector(".tile-title");
    const from = getComputedStyle(title).transform;
    clearTitle();
    title.animate([{ transform: from }, { transform: "none" }], { duration: 300, easing: "ease-out" });
  });

  gallery.addEventListener("focusout", () => postponeMotion());
  gallery.addEventListener("dragstart", event => event.preventDefault());
  gallery.addEventListener("pointerdown", event => {
    postponeMotion();
    suppressClick = false;
    if (event.pointerType !== "mouse" || event.button !== 0 || event.target.closest("video[controls]")) return;
    drag = { id: event.pointerId, start: event.clientX, last: event.clientX, time: event.timeStamp, position: gallery.scrollLeft, velocity: 0, active: false };
  });
  window.addEventListener("pointermove", event => {
    if (!drag || drag.id !== event.pointerId) return;
    if (!drag.active && Math.abs(drag.start - event.clientX) < 6) return;
    if (!drag.active) {
      drag.active = true;
      gallery.setPointerCapture(event.pointerId);
      gallery.classList.add("is-dragging");
    }
    event.preventDefault();
    const distance = drag.last - event.clientX;
    drag.position = scrollAt(drag.position + distance);
    drag.velocity = Math.max(-2.5, Math.min(2.5, distance / Math.max(event.timeStamp - drag.time, 1)));
    drag.last = event.clientX;
    drag.time = event.timeStamp;
  });

  function finishDrag(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const ended = drag;
    drag = undefined;
    if (!ended.active) return;
    suppressClick = event.type === "pointerup";
    gallery.classList.remove("is-dragging");
    if (gallery.hasPointerCapture(event.pointerId)) gallery.releasePointerCapture(event.pointerId);
    postponeMotion();
    if (!suppressClick || reducedMotion.matches || event.timeStamp - ended.time > 90) return;
    let last = performance.now();
    const coast = time => {
      const dt = Math.min(time - last, 32);
      ended.position = scrollAt(ended.position + ended.velocity * dt);
      ended.velocity *= Math.exp(-dt / 95);
      last = time;
      if (Math.abs(ended.velocity) > .02) glideFrame = requestAnimationFrame(coast);
    };
    glideFrame = requestAnimationFrame(coast);
  }

  window.addEventListener("pointerup", finishDrag);
  window.addEventListener("pointercancel", finishDrag);
  function saveProjectPosition(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const start = offset(panels[0]);
    sessionStorage.setItem("portfolio-gallery-position", JSON.stringify({ zoom, position: gallery.scrollLeft - start }));
  }

  gallery.addEventListener("click", event => {
    if (suppressClick && event.detail !== 0) {
      suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (projectIndex && event.target.closest(".project-tile")) saveProjectPosition(event);
  }, { capture: true });

  projectIndex?.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.hash !== "#work-strip") {
      saveProjectPosition(event);
      return;
    }
    event.preventDefault();
    postponeMotion();
    gallery.scrollTo({ left: offset(panels[0]), behavior: behavior() });
  });

  function setZoom(next) {
    zoom = Math.max(-3, Math.min(3, next));
    gallery.style.setProperty("--thumbnail-scale", String(1 + zoom * .15));
    zoomButtons.forEach(button => button.disabled = Number(button.dataset.zoom) * zoom >= 3);
    postponeMotion(1650);
  }
  for (const button of zoomButtons) {
    const direction = Number(button.dataset.zoom);
    button.addEventListener("pointerdown", () => {
      held = false;
      holdTimer = setTimeout(() => {
        held = true;
        setZoom(zoom + direction * .35);
        holdInterval = setInterval(() => setZoom(zoom + direction * .35), 75);
      }, 420);
    });
    button.addEventListener("click", event => {
      if (!held || event.detail === 0) setZoom(Math.round(zoom) + direction);
      held = false;
    });
  }
  for (const event of ["pointerup", "pointercancel"]) {
    window.addEventListener(event, () => {
      clearTimeout(holdTimer);
      clearInterval(holdInterval);
    });
  }
  let restore = null;
  if (projectIndex) {
    try {
      if (new URL(document.referrer || location.href).pathname.includes("/projects/") ||
          performance.getEntriesByType("navigation")[0]?.type === "back_forward") {
        restore = JSON.parse(sessionStorage.getItem("portfolio-gallery-position"));
      }
    } catch {}
    if (restore && zoomButtons.length) setZoom(restore.zoom);
  }
  rebuild(restore?.position);
  startMotion();
  document.addEventListener("visibilitychange", () => postponeMotion());
  for (const query of [mobile, reducedMotion]) {
    query.addEventListener("change", () => {
      rebuild();
      startMotion();
    });
  }
});
