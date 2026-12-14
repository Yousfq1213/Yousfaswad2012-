const express = require("express");
const path = require("path");

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/chat", async (req, res) => {
  const { character, persona, messages } = req.body || {};
  if (!process.env.OPENAI_API_KEY || !process.env.OPENAI_MODEL) {
    return res.status(503).json({
      error: "برای فعال‌کردن هوش مصنوعی، مدیر سرور باید OPENAI_API_KEY و OPENAI_MODEL را تنظیم کند."
    });
  }

  try {
    const input = [
      {
        role: "system",
        content: `در نقش شخصیت «${character || "شخصیت"}» پاسخ بده. اطلاعات شخصیت: ${persona || "اطلاعات کافی ارائه نشده؛ درباره گذشته یا ویژگی‌های تأییدنشده چیزی اختراع نکن."}`
      },
      ...(Array.isArray(messages) ? messages.slice(-20) : [])
    ];

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ model: process.env.OPENAI_MODEL, input })
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || "خطا از سرویس هوش مصنوعی" });
    }

    const answer = data.output_text || "";
    res.json({ answer });
  } catch (err) {
    res.status(500).json({ error: "ارتباط با سرویس برقرار نشد." });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Doosteman Plus running on port ${port}`));
