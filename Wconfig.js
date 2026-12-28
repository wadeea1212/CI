/* =========================================================
   CI | Wconfig.js — إعدادات الاتصال بـ Supabase
   ---------------------------------------------------------
   ضع هنا قيمتين فقط من: Supabase ← Project Settings ← API
   • Project URL
   • anon / publishable key  (المفتاح العام)

   المفتاح العام آمن في الواجهة طالما سياسات RLS مفعّلة (موجودة في supabase/setup.sql).
   ⚠️ ممنوع منعًا باتًا وضع مفتاح service_role أو secret هنا.
   ========================================================= */
window.CI_CONFIG = {
    SUPABASE_URL: "https://ctjeylbkefiahvntgrth.supabase.co",
    SUPABASE_ANON_KEY: "sb_publishable_HijRti4KIg9YF1Nbhs0aow_dYA50Y6F"
};
