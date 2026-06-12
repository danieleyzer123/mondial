# מונדיאלגרם ⚽🏆

רשת חברתית בסגנון אינסטגרם — רק למונדיאל. React + Supabase + PWA.

מה יש בפנים: הרשמה והתחברות אמיתיות, פיד, העלאת תמונות, לייקים, תגובות, עוקבים, פרופילים, חיפוש, סינון תוכן (רק מונדיאל!), והתקנה לטלפון כמו אפליקציה.

---

## שלב 1 — הקמת השרת (Supabase, חינם, ~7 דקות)

1. היכנסו אל https://supabase.com ופתחו חשבון (אפשר עם GitHub).
2. לחצו **New Project** → תנו שם (למשל `mondialgram`) → בחרו סיסמת מסד נתונים (שמרו אותה) → **Create**.
3. כשהפרויקט מוכן, בתפריט הצד לחצו **SQL Editor** → **New query** → הדביקו את כל התוכן של הקובץ `supabase/schema.sql` → לחצו **Run**. אמורים לראות "Success".
4. בתפריט הצד: **Authentication → Sign In / Providers → Email** → כבו את **Confirm email** (כדי שהרשמה תעבוד מיד בלי אימות מייל) → **Save**.
5. בתפריט הצד: **Project Settings → API** והעתיקו שני ערכים:
   - **Project URL** (נראה כמו `https://xxxx.supabase.co`)
   - **anon public key** (מחרוזת ארוכה שמתחילה ב-`eyJ`)

## שלב 2 — הרצה מקומית (בדיקה, אופציונלי)

דרוש Node.js 18 ומעלה.

```bash
npm install
cp .env.example .env       # ב-Windows: copy .env.example .env
# פתחו את .env והדביקו את ה-URL וה-anon key משלב 1
npm run dev
```

פתחו את הכתובת שמופיעה (בדרך כלל http://localhost:5173), הירשמו ופרסמו פוסט.

## שלב 3 — פריסה לאינטרנט (Vercel, חינם, ~5 דקות)

1. העלו את התיקייה ל-GitHub (ריפו חדש).
2. היכנסו אל https://vercel.com → **Add New → Project** → ייבאו את הריפו.
3. ב-**Environment Variables** הוסיפו:
   - `VITE_SUPABASE_URL` = ה-Project URL שלכם
   - `VITE_SUPABASE_ANON_KEY` = ה-anon key שלכם
4. לחצו **Deploy**. אחרי דקה תקבלו כתובת כמו `https://mondialgram.vercel.app`.

> אין לכם GitHub? אפשר גם בלי: התקינו `npm i -g vercel`, הריצו `vercel` בתיקיית הפרויקט ועקבו אחרי ההוראות.

## שלב 4 — התקנה לטלפון (PWA)

- **אייפון:** פתחו את הכתובת ב-Safari → כפתור שיתוף → **הוספה למסך הבית**.
- **אנדרואיד:** פתחו ב-Chrome → תפריט ⋮ → **התקנת אפליקציה** / **הוספה למסך הבית**.

האפליקציה תיפתח במסך מלא עם אייקון משלה, כמו אפליקציה רגילה.

## שלב 5 (אופציונלי) — סינון AI אמיתי

כברירת מחדל הפוסטים נבדקים לפי מילות מפתח (מונדיאל, כדורגל, גול...). כדי שבינה מלאכותית תבדוק כל פוסט:

1. התקינו את Supabase CLI: https://supabase.com/docs/guides/cli
2. השיגו מפתח API של Anthropic: https://console.anthropic.com (בתשלום לפי שימוש, עלות זניחה לבדיקות קצרות).
3. בתיקיית הפרויקט:

```bash
supabase login
supabase link --project-ref <ה-ref של הפרויקט שלכם>
supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
supabase functions deploy moderate
```

האפליקציה תזהה את הפונקציה אוטומטית ותתחיל להשתמש בה. אם הפונקציה לא זמינה — היא חוזרת לבדיקת מילות מפתח, אז שום דבר לא נשבר.

---

## מבנה הפרויקט

```
├── public/              # אייקונים, manifest, service worker (PWA)
├── src/
│   ├── App.jsx          # ניווט ראשי, טעינת פיד, פעולות
│   ├── components/      # Auth, Feed, PostCard, Create, Profile, Explore, PostModal
│   └── lib/             # חיבור Supabase, עזרים, סינון תוכן
└── supabase/
    ├── schema.sql       # טבלאות + אבטחה (RLS) + אחסון תמונות
    └── functions/moderate/  # פונקציית AI אופציונלית
```

## הערות

- **אבטחה:** כל טבלה מוגנת ב-Row Level Security — משתמשים יכולים לערוך/למחוק רק תוכן של עצמם.
- **תמונות** נדחסות בצד הלקוח לפני העלאה (עד 1080px) כדי לחסוך מקום ותעבורה.
- החבילה החינמית של Supabase מספיקה בשפע להתחלה (500MB מסד נתונים, 1GB אחסון).
