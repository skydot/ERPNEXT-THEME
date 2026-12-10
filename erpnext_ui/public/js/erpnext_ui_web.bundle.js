// Login page: the product's own look (brand, the site's default theme
// colours and login layout) and the 4-digit security code. Runs on /login
// only; every other website page is left alone. The code is checked on the
// server before the password (erpnext_ui.core.captcha); this script only
// shows the challenge and sends the answer with a password login.

(function () {
	const body = document.body;
	if (!body || body.getAttribute("data-path") !== "login") return;

	const PAGE_API = "/api/method/erpnext_ui.api.login.get_login_page";
	const CAPTCHA_API = "/api/method/erpnext_ui.api.captcha.new_captcha";
	const t = (s, args) => (typeof window.__ === "function" ? window.__(s, args) : s.replace(/\{(\d)\}/g, (_, i) => args[i]));
	const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
	const TOKEN_RE = /^[a-z][a-z-]{0,30}$/;
	const VALUE_RE = /^[#a-zA-Z0-9(),.%\s-]{1,60}$/;
	const STOCK_LOGO = /\/assets\/(frappe|erpnext)\//;
	const state = { captcha: false, id: null };

	// Shown at once if the page data never arrives (see erpnext_ui_web.bundle.scss).
	body.classList.add("eui-login-pending");
	setTimeout(() => body.classList.remove("eui-login-pending"), 1500);

	const get = (url) => fetch(url, { credentials: "same-origin", headers: { Accept: "application/json" } }).then((r) => (r.ok ? r.json() : Promise.reject(r)));

	function applyTheme(data) {
		const root = document.documentElement;
		for (const [name, value] of Object.entries(data.tokens || {})) {
			if (TOKEN_RE.test(name) && typeof value === "string" && VALUE_RE.test(value)) root.style.setProperty(`--eui-l-${name}`, value);
		}
		body.classList.add("eui-login");
		body.setAttribute("data-eui-login", (data.layout || "Split").toLowerCase());
	}

	function applyBrand(brand) {
		const name = brand.name || "";
		document.querySelectorAll("img.app-logo").forEach((img) => {
			if (!img.getAttribute("src") || STOCK_LOGO.test(img.getAttribute("src"))) img.src = brand.mark;
			img.alt = name;
		});
		document.querySelectorAll(".page-card-subtitle").forEach((p) => {
			if (/welcome/i.test(p.textContent || "") && /sign in/i.test(p.textContent || "")) p.textContent = t("Welcome back. Sign in to {0} to continue.", [name]);
		});
		if (/frappe|erpnext/i.test(document.title)) document.title = `${t("Sign In")} · ${name}`;
		if (!document.querySelector(".eui-login-brand")) {
			const aside = document.createElement("aside");
			aside.className = "eui-login-brand";
			aside.setAttribute("aria-hidden", "true");
			aside.innerHTML = `
				<div class="eui-login-brand-top"><img src="${esc(brand.mark)}" alt=""><span>${esc(name)}</span></div>
				<div class="eui-login-brand-copy">
					<h1>${esc(t("Run your entire business in one place."))}</h1>
					<p>${esc(t("Finance, sales, inventory, manufacturing and people: connected, secure and always up to date."))}</p>
					<ul>
						<li>${esc(t("Real-time figures across every department"))}</li>
						<li>${esc(t("Role-based access for every team member"))}</li>
						<li>${esc(t("Works on desktop, tablet and phone"))}</li>
					</ul>
				</div>
				<small>© ${new Date().getFullYear()} ${esc(name)}</small>`;
			body.insertBefore(aside, body.firstChild);
		}
	}

	/* ------------------------------------------------------------ captcha */

	function captchaGroups() {
		return document.querySelectorAll(".eui-captcha");
	}

	function addCaptcha() {
		document.querySelectorAll("form.form-login").forEach((form) => {
			if (form.querySelector(".eui-captcha") || !form.querySelector("#login_password")) return;
			const group = document.createElement("div");
			group.className = "form-group eui-captcha flex flex-col items-start gap-1.5 mb-0";
			group.innerHTML = `
				<label class="text-base text-ink-gray-5 w-full mb-0">${esc(t("Security code"))}</label>
				<div class="eui-captcha-row">
					<span class="eui-captcha-img"><img alt="${esc(t("Security code image"))}"></span>
					<button type="button" class="eui-captcha-refresh" title="${esc(t("Show a new code"))}" aria-label="${esc(t("Show a new code"))}">
						<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5"/><path d="M3.5 3.5v5h5"/></svg>
					</button>
					<input type="text" class="form-control eui-captcha-input" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" spellcheck="false" placeholder="${esc(
						t("4 digits")
					)}" aria-label="${esc(t("Enter the 4-digit security code"))}" required>
				</div>`;
			const body = form.querySelector(".page-card-body");
			const passwordGroup = form.querySelector("#login_password") && form.querySelector("#login_password").closest(".form-group");
			if (passwordGroup && passwordGroup.parentNode) passwordGroup.parentNode.insertBefore(group, passwordGroup.nextSibling);
			else if (body) body.appendChild(group);
			group.querySelector(".eui-captcha-refresh").addEventListener("click", () => refreshCaptcha(true));
			group.querySelector("input").addEventListener("input", (e) => {
				e.target.value = e.target.value.replace(/\D/g, "").slice(0, 4);
			});
		});
	}

	function refreshCaptcha(focus) {
		captchaGroups().forEach((g) => g.classList.add("is-loading"));
		return get(CAPTCHA_API)
			.then((r) => {
				const c = (r && r.message) || {};
				if (!c.id) {
					// The site has the code turned off.
					state.captcha = false;
					captchaGroups().forEach((g) => g.remove());
					return;
				}
				state.id = c.id;
				captchaGroups().forEach((g) => {
					g.querySelector("img").src = c.image;
					const input = g.querySelector("input");
					input.value = "";
					g.classList.remove("is-loading");
				});
				if (focus) {
					const visible = [...captchaGroups()].find((g) => g.offsetParent);
					if (visible) visible.querySelector("input").focus();
				}
			})
			.catch(() => captchaGroups().forEach((g) => g.classList.remove("is-loading")));
	}

	function visibleAnswer() {
		const g = [...captchaGroups()].find((x) => x.offsetParent) || captchaGroups()[0];
		return g ? g.querySelector("input").value.trim() : "";
	}

	/** Send the code with a password login; get a new one after every attempt (each code works once). */
	function wrapLoginCall() {
		const login = window.login;
		if (!login || typeof login.call !== "function" || login.call.__euiCaptcha) return;
		const original = login.call;
		const wrapped = function (args, callback, url) {
			// Newer v16 posts the login to /api/method/login; 16.25 and earlier post to /login with cmd=login.
			const isLogin = url === "/api/method/login" || Boolean(args && args.cmd === "login");
			if (!state.captcha || !isLogin || !args || !args.pwd || args.otp) return original.apply(this, arguments);
			const answer = visibleAnswer();
			if (!/^\d{4}$/.test(answer)) {
				if (typeof login.set_status === "function") login.set_status(t("Enter the 4-digit security code"), "red");
				const g = [...captchaGroups()].find((x) => x.offsetParent);
				if (g) g.querySelector("input").focus();
				return Promise.resolve();
			}
			args.captcha_id = state.id;
			args.captcha = answer;
			const result = original.apply(this, arguments);
			Promise.resolve(result).then(
				() => refreshCaptcha(false),
				() => refreshCaptcha(true)
			);
			return result;
		};
		wrapped.__euiCaptcha = true;
		login.call = wrapped;
	}

	function start(data) {
		if (data.brand) applyBrand(data.brand);
		if (data.enabled) applyTheme(data);
		// Unknown (the page data failed): ask for a challenge; the reply says whether it is on.
		state.captcha = data.captcha === undefined ? true : Boolean(data.captcha);
		if (state.captcha) {
			addCaptcha();
			refreshCaptcha(false);
		}
		body.classList.remove("eui-login-pending");
	}

	const ready = new Promise((resolve) => {
		if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", resolve, { once: true });
		else resolve();
	});
	Promise.all([get(PAGE_API).then((r) => (r && r.message) || {}).catch(() => ({})), ready]).then(([data]) => {
		start(data);
		wrapLoginCall();
	});
})();
