// Web3Forms access key for the Dynamic Touch business inbox. Leave empty until the client's inbox is set up.
const WEB3FORMS_KEY = "";

document.documentElement.classList.add("js");
const header = document.querySelector(".site-header");
const toggle = document.querySelector(".toggle");
toggle && toggle.addEventListener("click", () => {
  const open = document.body.classList.toggle("nav-open");
  toggle.setAttribute("aria-expanded", open);
});
document.querySelectorAll(".menu a").forEach(a => a.addEventListener("click", () => {
  document.body.classList.remove("nav-open"); toggle && toggle.setAttribute("aria-expanded", "false");
}));
const onScroll = () => header && header.classList.toggle("scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }) : null;
document.querySelectorAll(".reveal").forEach(el => io ? io.observe(el) : el.classList.add("in"));

document.querySelectorAll("form.dt-form").forEach(form => {
  form.addEventListener("submit", async ev => {
    ev.preventDefault();
    const status = form.querySelector(".form-status");
    const btn = form.querySelector("button[type=submit]");
    const show = (cls, msg) => { status.className = "form-status show " + cls; status.textContent = msg; };
    if (!form.checkValidity()) { form.reportValidity(); return; }
    if (!WEB3FORMS_KEY) {
      show("info", "This is a preview of the new website. Online requests will open once the Dynamic Touch inbox is connected.");
      return;
    }
    const data = new FormData(form);
    data.append("access_key", WEB3FORMS_KEY);
    btn.disabled = true; const label = btn.textContent; btn.textContent = "Sending…";
    try {
      const res = await fetch("https://api.web3forms.com/submit", { method: "POST", body: data });
      const json = await res.json();
      if (json.success) { show("ok", form.dataset.success || "Thank you. Your message was sent and our team will reach out soon."); form.reset(); }
      else show("err", "Sorry, your message didn't go through. Please try again.");
    } catch (e) { show("err", "Sorry, your message didn't go through. Please check your connection and try again."); }
    btn.disabled = false; btn.textContent = label;
  });
});
