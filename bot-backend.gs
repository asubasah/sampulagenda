const OPENROUTER_API_KEY = "MASUKKAN_API_KEY_OPENROUTER_DI_SINI";
const MODEL_NAME = "deepseek/deepseek-v4-flash";

function doPost(e) {
  try {
    // 1. Ambil pesan dari website (frontend)
    const requestData = JSON.parse(e.postData.contents);
    const messages = requestData.messages;

    if (!messages) {
      return createResponse({ error: "Data tidak valid" });
    }

    // 2. Teruskan pesan ke OpenRouter API
    const openRouterPayload = {
      model: MODEL_NAME,
      messages: messages
    };

    const openRouterOptions = {
      method: "post",
      headers: {
        "Authorization": "Bearer " + OPENROUTER_API_KEY,
        "HTTP-Referer": "https://sampulagenda.com",
        "X-Title": "Sampul Agenda Webchat",
        "Content-Type": "application/json"
      },
      payload: JSON.stringify(openRouterPayload),
      muteHttpExceptions: true // Agar error API tidak membuat script crash
    };

    const response = UrlFetchApp.fetch("https://openrouter.ai/api/v1/chat/completions", openRouterOptions);
    const responseCode = response.getResponseCode();
    const responseText = response.getContentText();

    if (responseCode !== 200) {
      console.error("OpenRouter Error: " + responseText);
      return createResponse({ error: "Sistem AI sedang sibuk." });
    }

    // 3. Ambil balasan dari OpenRouter
    const jsonResponse = JSON.parse(responseText);
    const reply = jsonResponse.choices[0].message.content;

    // TODO: (Opsional) Tambahkan script simpan ke Google Sheets di sini jika diperlukan nanti
    // var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    // sheet.appendRow([new Date(), "User", messages[messages.length-1].content, reply]);

    // 4. Kembalikan balasan ke website (frontend)
    return createResponse({ reply: reply });

  } catch (error) {
    console.error("Script Error: " + error.toString());
    return createResponse({ error: "Terjadi kesalahan internal." });
  }
}

// Fungsi pembantu untuk mengembalikan output format JSON ke frontend
function createResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
