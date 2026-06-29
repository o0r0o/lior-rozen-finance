# 📊 חיבור הטופס ל-Google Sheets — מדריך צעד-אחר-צעד

המטרה: שכל ליד שלקוח משאיר באתר ייכנס **אוטומטית** לשורה בגיליון Google Sheets שלך.
זמן ביצוע: ~5 דקות. צריך רק חשבון Google (Gmail).

---

## שלב 1 — יצירת הגיליון
1. היכנס ל-[sheets.google.com](https://sheets.google.com) וצור גיליון חדש.
2. תן לו שם, למשל: **לידים — אתר ליאור רוזן**.

## שלב 2 — הוספת הקוד (Apps Script)
1. בתוך הגיליון: תפריט **Extensions ‹ Apps Script** (בעברית: תוספות ‹ Apps Script).
2. מחק את כל הקוד שמופיע שם, והדבק במקומו את הקוד הבא:

```javascript
function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var p = (e && e.parameter) ? e.parameter : {};

    // כותרות בשורה הראשונה (פעם אחת)
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["תאריך", "שם", "טלפון", "אימייל", "נושא", "הודעה", "מקור"]);
    }

    sheet.appendRow([
      new Date(),
      p.name || "",
      p.phone || "",
      p.email || "",
      p.topic || "",
      p.message || "",
      p.source || ""
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ result: "success" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ result: "error", error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
```

3. לחץ על אייקון השמירה 💾 (Save).

## שלב 3 — פרסום (Deploy)
1. למעלה מימין לחץ **Deploy ‹ New deployment**.
2. ליד "Select type" לחץ על גלגל השיניים ⚙️ ובחר **Web app**.
3. הגדר:
   - **Description**: לידים מהאתר (לא חובה)
   - **Execute as**: `Me` (אתה)
   - **Who has access**: **`Anyone`** ← חשוב מאוד! בלי זה הטופס לא יוכל לשלוח.
4. לחץ **Deploy**.
5. תתבקש לאשר הרשאות — לחץ **Authorize access**, בחר את החשבון שלך,
   ואם מופיעה אזהרת "Google hasn't verified this app" לחץ **Advanced ‹ Go to … (unsafe)** ‹ **Allow**.
   (זה בטוח — זו הסקריפט שלך עצמך.)
6. בסוף תקבל **Web app URL** שנראה כך:
   `https://script.google.com/macros/s/AKfyc..../exec`
   **העתק את הכתובת הזו.**

## שלב 4 — חיבור באתר
שלח לי את הכתובת שהעתקת, ואני אדביק אותה באתר ואעלה את העדכון.

> או לבד: בקובץ `js/script.js` שנה את השורה
> `const SHEETS_ENDPOINT = "";`
> ל-`const SHEETS_ENDPOINT = "https://script.google.com/macros/s/.../exec";`
> ואז: `git add -A && git commit -m "חיבור גיליון" && git push`

---

## ✅ מה יקרה אחרי החיבור
- לקוח ממלא טופס (בעמוד הראשי או בדף הנחיתה) ולוחץ "שליחה".
- הליד נכנס **מיד** כשורה חדשה בגיליון: תאריך, שם, טלפון, אימייל, נושא, הודעה, מקור.
- הלקוח רואה הודעת "תודה" — **בלי לעבור לוואטסאפ**, וקליטת הליד מובטחת.
- 💡 טיפ: ב-Google Sheets אפשר להגדיר התראה למייל על כל שורה חדשה
  (Tools ‹ Notification settings) — כך תקבל מייל על כל ליד חדש.

## הערה
עד שתחבר את הכתובת, הטופס ממשיך לעבוד דרך **וואטסאפ** (כמו עכשיו), כדי שלא יהיה רגע שהאתר לא קולט פניות.
