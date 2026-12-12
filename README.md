# Ôn Thi Pháp Luật Đại Cương (PLĐC)

Ứng dụng web ôn thi **Pháp luật Đại cương** tương tác (zero-backend, hỗ trợ mở trực tiếp hoặc triển khai GitHub Pages), kèm bộ đáp án chi tiết và báo cáo kiểm chứng độc lập bởi **Google Fact-Check Agent**.

## Tính năng chính

1. **Tổng quan & Tiến độ học tập**: Vòng tròn tiến độ, thống kê độ chính xác, chuỗi trả lời đúng liên tiếp (streak), tiến độ từng chương/chủ đề (lưu tự động trên `localStorage`).
2. **Ôn tập theo Chương / Chủ đề (Study Mode)**: Lọc theo chương, dạng câu hỏi, trạng thái (chưa thuộc / đã đánh dấu khó / từng làm sai); lật xem đáp án, **Căn cứ pháp lý** và **Mẹo nhớ nhanh**.
3. **Luyện tập tương tác (Quiz Mode)**: Phản hồi tức thì, bộ đếm streak, hỗ trợ cả trắc nghiệm / Đúng-Sai và tự luận / tình huống (tự chấm), phím tắt nhanh (`1–4`, `Enter`, `→`).
4. **Thi thử bấm giờ (Mock Exam)**: Tùy chỉnh số câu và thời gian làm bài, bảng điều hướng câu hỏi, cắm cờ xem lại, chấm điểm **thang 10** và xem lại chi tiết các câu làm sai.
5. **Flashcards (Thẻ ghi nhớ)**: Lật thẻ 3D (`Space`, `←`, `→`) giúp ôn tập chủ động cực nhanh.
6. **Tìm kiếm nhanh**: Hỗ trợ tìm kiếm **không dấu tiếng Việt** tức thì trên toàn bộ câu hỏi, đáp án và căn cứ pháp lý.
7. **Giao diện Sáng / Tối (Light / Dark Mode)** & tối ưu hoàn toàn cho cả máy tính lẫn điện thoại.

## Tài liệu trong kho lưu trữ

- `web/index.html` — Ứng dụng web nguồn (có thể mở trực tiếp bằng trình duyệt).
- `docs/` — Bản đóng gói sẵn cho **GitHub Pages** (*Settings → Pages → Branch `main` → Folder `/docs`*).
- `DAP_AN_PLDC.md` — Bộ đáp án chi tiết & căn cứ pháp lý đầy đủ dạng Markdown.
- `verification_report.md` — Báo cáo kiểm chứng độc lập bởi Google Fact-Check Agent.
- `answers_verified.json` — Dữ liệu câu hỏi & đáp án chuẩn hóa đã kiểm chứng.

## Cập nhật dữ liệu

```bash
node scripts/sync-data.mjs
```
