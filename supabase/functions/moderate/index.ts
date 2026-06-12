// Edge Function אופציונלית: בדיקת AI שהפוסט קשור למונדיאל
// פריסה: supabase functions deploy moderate
// סוד:   supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
// אם הפונקציה לא פרוסה, האפליקציה נופלת אוטומטית לבדיקת מילות מפתח.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  try {
    const { caption } = await req.json();
    const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
    if (!apiKey) throw new Error("missing key");

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 300,
        messages: [
          {
            role: "user",
            content: `אתה מסנן תוכן ברשת חברתית שמוקדשת אך ורק למונדיאל (גביע העולם בכדורגל). בדוק אם הכיתוב הבא קשור לכדורגל/מונדיאל: נבחרות, שחקנים, משחקים, אוהדים, אצטדיונים, ניחושים — הכל נחשב. היה סלחן.
כיתוב: "${(caption || "").slice(0, 1000)}"
ענה אך ורק ב-JSON תקין: {"related": true/false, "reason": "הסבר קצר בעברית"}`,
          },
        ],
      }),
    });
    const data = await res.json();
    const txt = (data.content || []).map((b) => b.text || "").join("");
    const parsed = JSON.parse(txt.replace(/```json|```/g, "").trim());
    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
