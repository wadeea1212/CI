/* =========================================================
   CI | Wsupabase.js — عميل Supabase المشترك (الموقع + لوحة الإدارة)
   يُنشئ window.CI = { configured, client, translateError }
   ========================================================= */
(function () {
    "use strict";

    var cfg = window.CI_CONFIG || {};
    var url = String(cfg.SUPABASE_URL || "").trim();
    var key = String(cfg.SUPABASE_ANON_KEY || "").trim();

    // حماية: رفض مفاتيح service_role / secret إن وُضعت بالخطأ
    function isSecretKey(k) {
        if (/^sb_secret_/.test(k)) return true;
        try {
            var payload = JSON.parse(atob(k.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
            return payload.role === "service_role";
        } catch (e) { return false; }
    }

    var placeholder = !url || !key || /YOUR-/i.test(url) || /YOUR-/i.test(key);
    var client = null;

    if (placeholder) {
        console.warn("[CI] Supabase غير مهيّأ: عدّل Wconfig.js بقيمة Project URL و anon key.");
    } else if (isSecretKey(key)) {
        console.error("[CI] تم رفض المفتاح: هذا مفتاح سرّي (service_role/secret) ولا يجوز استخدامه في المتصفح. استخدم anon/publishable فقط.");
    } else if (!window.supabase || !window.supabase.createClient) {
        console.error("[CI] تعذّر تحميل مكتبة supabase-js (تحقق من الاتصال).");
    } else {
        client = window.supabase.createClient(url, key, {
            auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
        });
    }

    function translateError(err) {
        var m = String((err && (err.message || err.error_description)) || err || "");
        var status = err && err.status;
        if (/invalid login credentials/i.test(m)) return "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
        if (/email not confirmed/i.test(m)) return "لم يتم تأكيد بريدك بعد. افتح رابط التأكيد المرسل إلى بريدك.";
        if (/already (been )?registered/i.test(m)) return "هذا البريد مسجّل مسبقًا. جرّب تسجيل الدخول.";
        if (/password/i.test(m) && /(short|weak|least|characters|different)/i.test(m)) return "كلمة المرور غير مقبولة: استخدم 8 أحرف على الأقل وتجنّب كلمات المرور الضعيفة.";
        if (status === 429 || /rate limit|too many|security purposes/i.test(m)) return "محاولات كثيرة خلال وقت قصير. انتظر قليلًا ثم أعد المحاولة.";
        if (/provider is not enabled|unsupported provider/i.test(m)) return "الدخول عبر Google غير مفعّل بعد.";
        if (/failed to fetch|network/i.test(m)) return "تعذّر الاتصال بالخادم. تحقق من الإنترنت وأعد المحاولة.";
        return "حدث خطأ غير متوقع. حاول مرة أخرى.";
    }

    window.CI = { configured: !!client, client: client, translateError: translateError };
})();
