/* =========================================================
   CI | Wadmin.js — لوحة الإدارة
   الحماية الحقيقية في قاعدة البيانات (RLS + is_admin)؛ هذا الملف واجهة فقط.
   كل نص قادم من الزوّار يُعرض عبر textContent (لا innerHTML) لمنع XSS.
   ========================================================= */
(function () {
    "use strict";

    var CI = window.CI || {};
    var sb = CI.client;
    var BUCKET = "inquiry-files";
    var IDLE_MS = 30 * 60 * 1000;      // خروج تلقائي بعد 30 دقيقة خمول
    var LOGIN_FAIL = "بيانات الدخول غير صحيحة أو الحساب غير مصرّح له بدخول لوحة الإدارة.";

    var STATUS = { "new": "جديد", "in_progress": "قيد المعالجة", "done": "مكتمل" };
    var SOURCE = { contact: "تواصل معنا", consultation: "طلب استشارة" };
    var TYPE = {
        product: "استفسار عن مادة أو منتج", technical: "دعم فني / تركيبات", sample: "طلب عينة",
        "small-order": "طلب كمية صغيرة", quotation: "عرض سعر / استفسار تجاري", custom: "حل كيميائي مخصص",
        optimization: "تطوير التركيبات وتحسينها", matching: "اختيار مادة أو بديل", process: "خطوط الإنتاج والعمليات",
        quality: "ضبط الجودة والمواصفات (COA)", rd: "بحث وتطوير (R&D)"
    };

    var $ = function (id) { return document.getElementById(id); };
    var el = {
        login: $("ad-login"), form: $("ad-login-form"), err: $("ad-login-error"), btn: $("ad-login-btn"),
        email: $("ad-login-email"), pass: $("ad-login-pass"),
        app: $("ad-app"), user: $("ad-user"), userEmail: $("ad-email"), logout: $("ad-logout"),
        stats: $("ad-stats"), list: $("ad-list"), empty: $("ad-empty"), msg: $("ad-msg"),
        search: $("ad-search"), fStatus: $("ad-filter-status"), fSource: $("ad-filter-source"),
        refresh: $("ad-refresh"), exportBtn: $("ad-export")
    };

    var rows = [];
    var idleTimer = null;
    var idleBound = false;

    function mk(tag, cls, text) {
        var n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text !== undefined && text !== null) n.textContent = text;
        return n;
    }
    function setLoginError(t) { el.err.textContent = t || ""; el.err.classList.toggle("show", !!t); }
    function flash(t, isErr) {
        el.msg.textContent = t || "";
        el.msg.classList.toggle("err", !!isErr);
        if (t && !isErr) setTimeout(function () { if (el.msg.textContent === t) el.msg.textContent = ""; }, 3500);
    }
    function view(name) {
        el.login.hidden = name !== "login";
        el.app.hidden = name !== "app";
        el.user.hidden = name !== "app";
    }

    /* ---------- الجلسة والصلاحية ---------- */
    async function isAdmin() {
        var r = await sb.rpc("is_admin");
        return !r.error && r.data === true;
    }

    async function enter(session) {
        if (!(await isAdmin())) {
            await sb.auth.signOut();
            view("login");
            return false;
        }
        el.userEmail.textContent = session.user.email || "";
        view("app");
        startIdle();
        await load();
        return true;
    }

    function startIdle() {
        var reset = function () {
            clearTimeout(idleTimer);
            idleTimer = setTimeout(async function () {
                await sb.auth.signOut();
                setLoginError("تم تسجيل خروجك تلقائيًا بسبب عدم النشاط.");
            }, IDLE_MS);
        };
        if (!idleBound) {
            idleBound = true;
            ["mousemove", "keydown", "click", "touchstart", "scroll"].forEach(function (ev) {
                window.addEventListener(ev, reset, { passive: true });
            });
        }
        reset();
    }

    el.form.addEventListener("submit", async function (e) {
        e.preventDefault();
        setLoginError("");
        if (!sb) { setLoginError("لم يتم إعداد الاتصال بـ Supabase بعد (راجع Wconfig.js)."); return; }
        var email = el.email.value.trim(), password = el.pass.value;
        if (!email || !password) { setLoginError("أدخل البريد وكلمة المرور."); return; }
        el.btn.disabled = true; el.btn.textContent = "جارٍ التحقق...";
        try {
            var r = await sb.auth.signInWithPassword({ email: email, password: password });
            if (r.error) { setLoginError(r.error.status === 429 ? CI.translateError(r.error) : LOGIN_FAIL); return; }
            var ok = await enter(r.data.session);
            if (!ok) setLoginError(LOGIN_FAIL);        // نفس الرسالة: لا نكشف وجود الحساب
        } finally {
            el.btn.disabled = false; el.btn.textContent = "دخول";
            el.pass.value = "";
        }
    });

    el.logout.addEventListener("click", async function () {
        await sb.auth.signOut();
    });

    /* ---------- تحميل وعرض ---------- */
    async function load() {
        flash("");
        var r = await sb.from("inquiries").select("*").order("created_at", { ascending: false }).limit(500);
        if (r.error) { flash("تعذّر تحميل الطلبات: " + CI.translateError(r.error), true); return; }
        rows = r.data || [];
        render();
    }

    function filtered() {
        var q = el.search.value.trim().toLowerCase();
        var st = el.fStatus.value, src = el.fSource.value;
        return rows.filter(function (x) {
            if (st && x.status !== st) return false;
            if (src && x.source !== src) return false;
            if (!q) return true;
            return [x.name, x.company, x.email, x.phone, x.material, x.message].join(" ").toLowerCase().indexOf(q) !== -1;
        });
    }

    function renderStats() {
        var c = { total: rows.length, "new": 0, in_progress: 0, done: 0 };
        rows.forEach(function (x) { if (c[x.status] !== undefined) c[x.status]++; });
        el.stats.textContent = "";
        [["الإجمالي", c.total], ["جديد", c["new"]], ["قيد المعالجة", c.in_progress], ["مكتمل", c.done]].forEach(function (p) {
            var s = mk("div", "ad-stat");
            s.append(mk("b", "", String(p[1])), mk("span", "", p[0]));
            el.stats.append(s);
        });
    }

    function fmtDate(iso) {
        try { return new Date(iso).toLocaleString("ar-JO", { dateStyle: "medium", timeStyle: "short" }); }
        catch (e) { return iso; }
    }

    function metaItem(label, value) {
        if (!value) return null;
        var s = mk("span");
        var v = mk("span", "", value); v.dir = "auto";
        s.append(mk("b", "", label + ": "), v);
        return s;
    }

    function card(x) {
        var item = mk("article", "ad-item");

        var top = mk("div", "ad-item-top");
        var left = mk("div");
        left.append(mk("h3", "", x.name));
        left.append(mk("div", "ad-sub", (x.company ? x.company + " — " : "") + fmtDate(x.created_at)));
        var badges = mk("div", "ad-badges");
        badges.append(mk("span", "ad-badge", SOURCE[x.source] || x.source));
        var sb2 = mk("span", "ad-badge s-" + x.status, STATUS[x.status] || x.status);
        badges.append(sb2);
        top.append(left, badges);
        item.append(top);

        var contact = mk("div", "ad-contact");
        var a = mk("a", "", x.email);
        a.href = "mailto:" + x.email; a.dir = "ltr";
        contact.append(a);
        if (x.phone) {
            var t = mk("a", "", x.phone);
            t.href = "tel:" + String(x.phone).replace(/[^\d+]/g, ""); t.dir = "ltr";
            contact.append(t);
        }
        item.append(contact);

        var meta = mk("div", "ad-meta");
        [metaItem("نوع الطلب", TYPE[x.type] || x.type), metaItem("القطاع", x.sector), metaItem("المادة", x.material)]
            .forEach(function (m) { if (m) meta.append(m); });
        if (meta.childNodes.length) item.append(meta);

        var msgBox = mk("div", "ad-message", x.message); msgBox.dir = "auto"; item.append(msgBox);

        var actions = mk("div", "ad-actions");
        var sel = mk("select");
        sel.setAttribute("aria-label", "تغيير الحالة");
        Object.keys(STATUS).forEach(function (k) {
            var o = mk("option", "", STATUS[k]); o.value = k; if (k === x.status) o.selected = true; sel.append(o);
        });
        sel.addEventListener("change", async function () {
            var next = sel.value, prev = x.status;
            var r = await sb.from("inquiries").update({ status: next }).eq("id", x.id).select("id");
            if (r.error || !r.data || !r.data.length) {
                sel.value = prev; flash("تعذّر تغيير الحالة (تحقق من الصلاحيات).", true); return;
            }
            x.status = next; sb2.className = "ad-badge s-" + next; sb2.textContent = STATUS[next];
            renderStats(); flash("تم تحديث الحالة.");
        });
        actions.append(sel);

        if (x.attachment_path) {
            var f = mk("button", "ad-btn", "المرفق: " + (x.attachment_name || "تحميل"));
            f.type = "button";
            f.addEventListener("click", async function () {
                var r = await sb.storage.from(BUCKET).createSignedUrl(x.attachment_path, 120);
                if (r.error || !r.data) { flash("تعذّر فتح المرفق.", true); return; }
                var link = document.createElement("a");
                link.href = r.data.signedUrl; link.target = "_blank"; link.rel = "noopener noreferrer";
                document.body.appendChild(link); link.click(); link.remove();
            });
            actions.append(f);
        }

        var del = mk("button", "ad-btn danger", "حذف");
        del.type = "button";
        del.addEventListener("click", async function () {
            if (!window.confirm("حذف هذا الطلب نهائيًا؟ لا يمكن التراجع.")) return;
            var r = await sb.from("inquiries").delete().eq("id", x.id).select("id");
            if (r.error || !r.data || !r.data.length) { flash("تعذّر الحذف (تحقق من الصلاحيات).", true); return; }
            if (x.attachment_path) { try { await sb.storage.from(BUCKET).remove([x.attachment_path]); } catch (e) { /* تجاهل */ } }
            rows = rows.filter(function (y) { return y.id !== x.id; });
            render(); flash("تم حذف الطلب.");
        });
        actions.append(del);

        item.append(actions);
        return item;
    }

    function render() {
        renderStats();
        var list = filtered();
        el.list.textContent = "";
        list.forEach(function (x) { el.list.append(card(x)); });
        el.empty.hidden = list.length > 0;
    }

    /* ---------- تصدير CSV (مع حماية من حقن الصيغ في Excel) ---------- */
    function csvCell(v) {
        var s = v === null || v === undefined ? "" : String(v);
        if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
        return '"' + s.replace(/"/g, '""') + '"';
    }
    el.exportBtn.addEventListener("click", function () {
        var head = ["التاريخ", "المصدر", "الحالة", "الاسم", "الشركة", "البريد", "الهاتف", "نوع الطلب", "القطاع", "المادة", "الرسالة", "المرفق"];
        var lines = [head.map(csvCell).join(",")];
        filtered().forEach(function (x) {
            lines.push([fmtDate(x.created_at), SOURCE[x.source] || x.source, STATUS[x.status] || x.status, x.name, x.company, x.email,
                x.phone, TYPE[x.type] || x.type, x.sector, x.material, x.message, x.attachment_name].map(csvCell).join(","));
        });
        var blob = new Blob(["\ufeff" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "ci-inquiries-" + new Date().toISOString().slice(0, 10) + ".csv";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    });

    [el.search, el.fStatus, el.fSource].forEach(function (n) { n.addEventListener("input", render); });
    el.refresh.addEventListener("click", load);

    /* ---------- تشغيل ---------- */
    (async function init() {
        view("login");
        if (!sb) { setLoginError("لم يتم إعداد الاتصال بـ Supabase بعد (راجع Wconfig.js)."); return; }
        sb.auth.onAuthStateChange(function (event) {
            if (event === "SIGNED_OUT") {
                clearTimeout(idleTimer);
                rows = []; el.list.textContent = "";
                view("login");
            }
        });
        var s = await sb.auth.getSession();
        if (s.data && s.data.session) await enter(s.data.session);
    })();
})();
