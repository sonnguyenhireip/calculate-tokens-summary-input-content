# Aboutme Summary Visualizer (Vite + React)

Ứng dụng mẫu nhỏ dùng Vite + React để nhập một đoạn summary và hiển thị phần tử nào nằm trên dòng đầu hiển thị (first visible line) so với các phần còn lại. Tiện để kiểm tra "grouping" giữa section title 'Aboutme' và dòng đầu tiên của summary.

Features

- Tiêu đề cố định: "Aboutme"
- Hộp render có width = 300px, height tự mở rộng theo nội dung
- Phát hiện từ/cụm từ trên dòng đầu (bằng cách đo offsetTop của từng token)
- Hiển thị trực quan: tô màu first-line, rest, và cờ (wrapped yes/no)

Chạy dự án

1. Cài dependencies:

```bash
cd /path/to/group-summary
npm install
```

2. Chạy dev server:

```bash
npm run dev
```

Ghi chú

- Tôi không chạy `npm install` trong môi trường hiện tại — vui lòng chạy lệnh trên máy local để khởi động dev server.
- Cách phát hiện: mỗi token (từ/space/newline) được render trong một element có class `token`. App đo `offsetTop` để phân loại tokens thuộc dòng đầu hay dòng sau.
