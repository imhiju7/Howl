# Mô Phỏng Kiến Trúc 3D · Nhà Mái Nhật (16.25 × 11.0m)

Ứng dụng web 3D mô phỏng trực quan kiến trúc ngoại thất và không gian nội thất ngôi nhà 1 tầng hệ Mái Nhật (`16.250 × 11.000 mm`, diện tích sàn xây dựng `178.8 m²`).

## Chạy cục bộ (Local)

```powershell
powershell -ExecutionPolicy Bypass -File .\serve.ps1
```

Mở trình duyệt tại: http://localhost:8090/

## Tính năng chính

- **Bóc tách kiến trúc trực quan**: Chuyển đổi mượt mà giữa **Đầy đủ mái**, **Bóc mái xem nội thất**, **Tường thấp (1.18m)** và **Mặt bằng 2D**.
- **13 Không gian chức năng**: Phòng Khách (`25.6 m²`), Phòng Thờ (`11.3 m²`), Phòng Bếp + Ăn bàn 8 ghế (`26.4 m²`), Hè & Sảnh chính, 5 Phòng Ngủ (`11.0 – 12.6 m²`), `WC1`, `WC2`, `Phòng Tắm` & `Sân phơi`.
- **Ánh sáng & Tương tác PBR**: Chế độ ánh sáng **Ngày / Chiều / Đêm**, đóng/mở hệ cửa, bật/tắt kích thước trục (`mm`), góc nhìn tầm mắt người (`1.65m`) và bay tham quan tự động.
