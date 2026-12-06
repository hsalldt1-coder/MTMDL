import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/heic",
  "application/pdf",
  "text/plain",
]);

interface UploadedFilePayload {
  name: string;
  mimeType: string;
  dataBase64?: string;
  textContent?: string;
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Biến môi trường GEMINI_API_KEY chưa được thiết lập trên máy chủ.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: "35mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post("/api/analyze-guidance", async (req: Request, res: Response) => {
    try {
      const body = req.body as { files?: UploadedFilePayload[]; supplementaryHint?: string };
      const files = Array.isArray(body?.files) ? body.files : [];

      if (files.length === 0) {
        res.status(400).json({ error: "Vui lòng tải lên ít nhất một ảnh chụp hoặc tệp hướng dẫn." });
        return;
      }
      if (files.length > 30) {
        res.status(400).json({ error: "Số lượng tệp trong một lần phân tích tối đa là 30 tệp." });
        return;
      }

      const parts: Array<
        | { text: string }
        | { inlineData: { mimeType: string; data: string } }
      > = [];

      for (const file of files) {
        const safeName = sanitizeString(file?.name, 200) || "tai-lieu";
        const mimeType = sanitizeString(file?.mimeType, 100).toLowerCase();

        if (typeof file?.textContent === "string" && file.textContent.trim().length > 0) {
          parts.push({
            text: `--- NỘI DUNG TỆP: ${safeName} ---\n${file.textContent.slice(0, 120000)}`,
          });
          continue;
        }

        if (!ALLOWED_MIME_TYPES.has(mimeType)) {
          res.status(400).json({
            error: `Định dạng tệp "${safeName}" (${mimeType || "không xác định"}) chưa được hỗ trợ.`,
          });
          return;
        }

        if (typeof file?.dataBase64 !== "string" || file.dataBase64.length === 0) {
          res.status(400).json({ error: `Dữ liệu tệp "${safeName}" bị trống.` });
          return;
        }

        parts.push({
          inlineData: {
            mimeType: mimeType === "image/jpg" ? "image/jpeg" : mimeType,
            data: file.dataBase64,
          },
        });
      }

      const supplementaryHint = sanitizeString(body?.supplementaryHint, 2000);

      parts.push({
        text: `Hãy đọc toàn bộ các trang ảnh hoặc tệp văn bản hướng dẫn "Mỗi tuần một điều luật" được cung cấp ở trên (lưu ý: ảnh chụp có thể bị xoay ngang hoặc xoay dọc, hãy đọc chính xác toàn bộ chữ Việt, số hiệu văn bản và bảng kế hoạch).

Trích xuất đầy đủ và chính xác các thông tin sau sang JSON:
1. Các căn cứ ở phần đầu văn bản Hướng dẫn:
   - congVanRef: Nội dung căn cứ Công văn (ví dụ: Công văn số 599/HĐ-TH ngày 16 tháng 4 năm 2013 của Hội đồng phối hợp phổ biến, giáo dục pháp luật về triển khai thực hiện mô hình "Mỗi tuần một điều luật" tại đơn vị)
   - keHoachSuDoanRef: Nội dung căn cứ Kế hoạch của Sư đoàn (ví dụ: Kế hoạch số 140/KH-SĐ ngày 18/01/2026 của Sư đoàn về công tác phổ biến, giáo dục pháp luật năm 2026)
   - huongDanTrungDoanRef: Số và ngày Hướng dẫn của Trung đoàn (ví dụ: Hướng dẫn số 782/HD-TrĐ ngày 27 tháng 11 năm 2026 của Trung đoàn về thực hiện "Mỗi tuần một điều luật" tháng 12 năm 2026)
   - provinceFromDoc: Địa danh ghi trên văn bản (ví dụ: Bắc Ninh)
   - month: Tháng thực hiện (số nguyên 1-12)
   - year: Năm thực hiện (số nguyên, ví dụ 2026)
2. Bảng "II. NỘI DUNG, CHƯƠNG TRÌNH, THỜI GIAN" và nội dung chi tiết các điều luật đính kèm:
   Trả về mảng weeks gồm đủ 4 tuần (Tuần 1, 2, 3, 4):
   - weekNumber: số thứ tự tuần (1, 2, 3, 4)
   - startDateISO: ngày bắt đầu tuần định dạng YYYY-MM-DD (suy ra từ cột thời gian trong bảng và tháng/năm của văn bản; ví dụ tuần 1 từ 30/11-06/12 của tháng 12/2026 -> 2026-11-30)
   - endDateISO: ngày kết thúc tuần định dạng YYYY-MM-DD (ví dụ 2026-12-06)
   - legalDocumentTitle: Tên văn bản pháp luật đầy đủ của tuần đó (ví dụ: Thông tư số 143/TT-BQP ngày 27/12/2023 của Bộ Quốc phòng về quy định xử lý kỷ luật trong Quân đội nhân dân Việt Nam.)
   - articleTitle: Tiêu đề điều luật (ví dụ: Điều 28. Vi phạm các quy định về bảo đảm an toàn)
   - articleBody: Toàn văn nội dung các khoản (1., 2., ...) và điểm (a), b), c)...) của điều luật đó lấy từ các trang nội dung đính kèm. Giữ nguyên văn, tách dòng rõ ràng giữa các khoản và điểm. Nếu trang tài liệu bị thiếu hoặc không có nội dung chi tiết của điều này, trả về chuỗi rỗng "" hoặc phần đọc được và đặt isArticleComplete = false.
   - isArticleComplete: true nếu nội dung điều luật đã có đầy đủ trong tài liệu gửi lên, false nếu bị thiếu hoặc cắt mất đoạn cuối.
${supplementaryHint ? `\nGhi chú bổ sung từ người dùng: ${supplementaryHint}` : ""}`,
      });

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: { parts },
        config: {
          systemInstruction:
            "Bạn là trợ lý văn thư chính trị quân đội có độ chính xác cao. Luôn giữ nguyên văn câu chữ tiếng Việt hành chính quân sự, không tự ý bịa nội dung điều luật nếu không xuất hiện trong tài liệu đầu vào (đặt isArticleComplete = false khi thiếu).",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              provinceFromDoc: { type: Type.STRING },
              month: { type: Type.INTEGER },
              year: { type: Type.INTEGER },
              congVanRef: { type: Type.STRING },
              keHoachSuDoanRef: { type: Type.STRING },
              huongDanTrungDoanRef: { type: Type.STRING },
              weeks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    weekNumber: { type: Type.INTEGER },
                    startDateISO: { type: Type.STRING },
                    endDateISO: { type: Type.STRING },
                    legalDocumentTitle: { type: Type.STRING },
                    articleTitle: { type: Type.STRING },
                    articleBody: { type: Type.STRING },
                    isArticleComplete: { type: Type.BOOLEAN },
                  },
                  required: [
                    "weekNumber",
                    "startDateISO",
                    "endDateISO",
                    "legalDocumentTitle",
                    "articleTitle",
                    "articleBody",
                    "isArticleComplete",
                  ],
                },
              },
            },
            required: [
              "provinceFromDoc",
              "month",
              "year",
              "congVanRef",
              "keHoachSuDoanRef",
              "huongDanTrungDoanRef",
              "weeks",
            ],
          },
        },
      });

      const rawText = (response.text ?? "").trim();
      if (!rawText) {
        res.status(502).json({ error: "Không nhận được kết quả phân tích từ AI." });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        provinceFromDoc?: string;
        month?: number;
        year?: number;
        congVanRef?: string;
        keHoachSuDoanRef?: string;
        huongDanTrungDoanRef?: string;
        weeks?: Array<{
          weekNumber: number;
          startDateISO: string;
          endDateISO: string;
          legalDocumentTitle: string;
          articleTitle: string;
          articleBody: string;
          isArticleComplete: boolean;
        }>;
      };

      if (Array.isArray(parsed.weeks)) {
        await Promise.all(
          parsed.weeks.map(async (week) => {
            const needsResearch =
              (!week.isArticleComplete || !week.articleBody?.trim()) &&
              week.legalDocumentTitle?.trim() &&
              week.articleTitle?.trim();

            if (!needsResearch) return;

            try {
              const researchResp = await ai.models.generateContent({
                model: "gemini-4-hydrogen",
                contents: `Hãy tra cứu chính xác nguyên văn tiếng Việt của điều luật sau trong hệ thống văn bản quy phạm pháp luật Việt Nam:
- Văn bản: ${week.legalDocumentTitle}
- Điều luật: ${week.articleTitle}
${week.articleBody ? `- Phần đã có: ${week.articleBody}` : ""}

Yêu cầu: Chỉ trả về nội dung các khoản (1., 2., 3., ...) và điểm (a), b), c)...) đúng nguyên văn chính thức của điều luật đó, không lặp lại tiêu đề điều luật ở dòng đầu, không thêm bình luận.`,
                config: {
                  tools: [{ googleSearch: {} }],
                  systemInstruction:
                    "Bạn là chuyên viên tra cứu văn bản pháp luật Việt Nam. Chỉ trả về nguyên văn các khoản, điểm của điều luật được yêu cầu.",
                },
              });

              const researchedText = (researchResp.text ?? "").trim();
              if (researchedText.length > (week.articleBody?.trim().length ?? 0)) {
                week.articleBody = researchedText;
                week.isArticleComplete = true;
              }
            } catch (researchErr) {
              console.warn("Auto research fallback skipped for", week.articleTitle, researchErr);
            }
          })
        );
      }

      res.json(parsed);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Lỗi phân tích tài liệu.";
      console.error("Error in /api/analyze-guidance:", err);
      res.status(500).json({ error: message });
    }
  });

  app.post("/api/research-article", async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        legalDocumentTitle?: string;
        articleTitle?: string;
        existingSnippet?: string;
      };

      const legalDocumentTitle = sanitizeString(body?.legalDocumentTitle, 500);
      const articleTitle = sanitizeString(body?.articleTitle, 300);
      const existingSnippet = sanitizeString(body?.existingSnippet, 4000);

      if (!legalDocumentTitle || !articleTitle) {
        res.status(400).json({
          error: "Cần cung cấp tên văn bản pháp luật và tên điều luật để tra cứu.",
        });
        return;
      }

      const ai = getAiClient();
      const prompt = `Hãy tra cứu chính xác nguyên văn tiếng Việt của điều luật sau trong hệ thống văn bản quy phạm pháp luật Việt Nam:
- Văn bản: ${legalDocumentTitle}
- Điều luật cần tra cứu: ${articleTitle}
${existingSnippet ? `- Nội dung hiện có (cần đối chiếu và bổ sung phần còn thiếu): ${existingSnippet}` : ""}

Yêu cầu trình bày kết quả:
Dòng đầu tiên ghi đúng tiêu đề điều luật (ví dụ: ${articleTitle}).
Các dòng tiếp theo ghi đầy đủ từng khoản (1., 2., 3., ...) và điểm (a), b), c)...) đúng nguyên văn chính thức, không thêm lời bình luận ở giữa các khoản.`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          systemInstruction:
            "Bạn là chuyên viên tra cứu văn bản pháp luật quân sự và Nhà nước Việt Nam. Chỉ cung cấp nguyên văn chính xác điều luật được hỏi theo nguồn tra cứu, trình bày sạch theo từng khoản và điểm.",
        },
      });

      const fullText = (response.text ?? "").trim();
      const lines = fullText.split(/\r?\n/).map((l) => l.trimEnd());
      let extractedHeading = articleTitle;
      let extractedBody = fullText;

      if (lines.length > 1 && /^Điều\s+\d+/i.test(lines[0].trim())) {
        extractedHeading = lines[0].trim();
        extractedBody = lines.slice(1).join("\n").trim();
      }

      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const sources: Array<{ title: string; uri: string }> = [];
      const seenUris = new Set<string>();

      for (const chunk of chunks) {
        const uri = chunk?.web?.uri;
        const title = chunk?.web?.title;
        if (typeof uri === "string" && uri.startsWith("http") && !seenUris.has(uri)) {
          seenUris.add(uri);
          sources.push({
            title: typeof title === "string" && title.trim() ? title.trim() : uri,
            uri,
          });
        }
      }

      res.json({
        articleTitle: extractedHeading,
        articleBody: extractedBody,
        sources,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Lỗi tra cứu điều luật.";
      console.error("Error in /api/research-article:", err);
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(port, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
