// SRV-006: Gemini AI integration for risk analysis

interface AnalysisResult {
  riskLevel: "safe" | "low" | "medium" | "high" | "critical";
  confidence: number;
  explanation: string;
  category: string;
}

const SMS_PROMPT = `Bạn là chuyên gia phân tích tin nhắn SMS lừa đảo tại Việt Nam.
Phân tích tin nhắn sau và đánh giá mức độ nguy hiểm.

Các dấu hiệu lừa đảo phổ biến:
- Giả mạo ngân hàng, nhà mạng, cơ quan nhà nước
- Yêu cầu chuyển tiền gấp, cung cấp OTP, mật khẩu
- Link rút gọn đáng ngờ (bit.ly, tinyurl...)
- Thông báo trúng thưởng, nhận quà
- Đe dọa khóa tài khoản, nợ thuế

Trả lời dưới dạng JSON:
{
  "riskLevel": "safe|low|medium|high|critical",
  "confidence": 0.0-1.0,
  "explanation": "giải thích ngắn gọn bằng tiếng Việt",
  "category": "banking_scam|lottery_scam|impersonation|phishing|spam|safe"
}`;

const URL_PROMPT = `Bạn là chuyên gia phân tích URL phishing/lừa đảo.
Phân tích URL sau và đánh giá mức độ nguy hiểm.

Các dấu hiệu URL lừa đảo:
- Domain giả mạo (ví dụ: vietcombank-online.xyz thay vì vietcombank.com.vn)
- URL rút gọn che giấu đích đến
- Sử dụng IP address thay vì domain
- HTTPS không có hoặc certificate đáng ngờ
- Chứa các từ khóa nhạy cảm (login, verify, secure, update)

Trả lời dưới dạng JSON:
{
  "riskLevel": "safe|low|medium|high|critical",
  "confidence": 0.0-1.0,
  "explanation": "giải thích ngắn gọn bằng tiếng Việt",
  "category": "phishing|malware|fake_banking|fake_gov|safe"
}`;

const CONTENT_PROMPT = `Bạn là chuyên gia phân tích nội dung đáng ngờ trên thiết bị người cao tuổi.
Phân tích nội dung sau và đánh giá mức độ nguy hiểm.

Các loại nội dung nguy hiểm:
- Yêu cầu cài đặt app lạ
- Hướng dẫn chuyển tiền cho người lạ
- Nội dung giả mạo người thân
- Quảng cáo lừa đảo (thuốc giả, đầu tư...)

Trả lời dưới dạng JSON:
{
  "riskLevel": "safe|low|medium|high|critical",
  "confidence": 0.0-1.0,
  "explanation": "giải thích ngắn gọn bằng tiếng Việt",
  "category": "social_engineering|fake_app|investment_scam|health_scam|safe"
}`;

function getPrompt(type: string): string {
  switch (type) {
    case "sms_scam":
      return SMS_PROMPT;
    case "phishing_url":
      return URL_PROMPT;
    case "suspicious_content":
      return CONTENT_PROMPT;
    default:
      return CONTENT_PROMPT;
  }
}

export async function analyzeWithGemini(
  type: string,
  content: string,
): Promise<AnalysisResult> {
  const apiKey = Deno.env.get("GEMINI_API_KEY");
  if (!apiKey) {
    console.error("GEMINI_API_KEY not set, returning safe default");
    return {
      riskLevel: "low",
      confidence: 0,
      explanation: "Không thể phân tích — thiếu API key",
      category: "unknown",
    };
  }

  const prompt = getPrompt(type);
  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `${prompt}\n\nNội dung cần phân tích:\n"""${content}"""`,
          }],
        }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 500,
          responseMimeType: "application/json",
        },
      }),
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      throw new Error("Empty response from Gemini");
    }

    const result = JSON.parse(text) as AnalysisResult;

    // Validate result
    const validLevels = ["safe", "low", "medium", "high", "critical"];
    if (!validLevels.includes(result.riskLevel)) {
      result.riskLevel = "low";
    }
    if (typeof result.confidence !== "number" || result.confidence < 0 || result.confidence > 1) {
      result.confidence = 0.5;
    }

    return result;
  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return {
      riskLevel: "low",
      confidence: 0,
      explanation: "Không thể phân tích tự động, cần kiểm tra thủ công",
      category: "unknown",
    };
  }
}
