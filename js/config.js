/**
 * FLIGHT_CONFIG - Toàn bộ dữ liệu cá nhân cho Chuyến bay Bí mật Hạng Thương gia
 * Bạn có thể dễ dàng chỉnh sửa ngày, giờ, lời nhắn tại đây mà không cần đụng vào code giao diện.
 */
window.FLIGHT_CONFIG = {
  // Thông tin thương hiệu & mã chuyến bay
  airlineName: "PRIVÉ AIRLINES",
  cabinClass: "FIRST CLASS • HẠNG THƯƠNG GIA",
  flightCode: "VN-2225",
  gate: "GATE 01",
  seat: "01A (Bên cạnh cơ trưởng)",

  // Nhân vật chính
  passenger: "Thái Gia Kỳ",
  captain: "Phan Phúc Tiến",

  // Lịch trình chuyến bay
  flightDate: "Chuyến bay dành riêng cho em",
  boardingTime: "07:00 Sáng",
  pickupPoint: "Hẻm nhỏ cạnh nhà em",
  dressCode: "Thoải mái và thật xinh đẹp theo cách em thích",
  baggage: "Chỉ cần mang theo nụ cười và một chiếc bụng đói",

  // Nội dung ẩn dưới lớp cào nhũ vàng
  destinationSecret: "Bí mật tuyệt đối – Lên xe là biết!",
  destinationSubnote: "Cứ yên tâm thắt dây an toàn, mọi điều thú vị đã có cơ trưởng lo.",

  // Cấu hình Cổng An Ninh (Mật khẩu & Gợi ý)
  security: {
    passcode: "2225",
    easterEggCode: "2522",
    easterEggMessage:
      "Hai tọa độ đều chính xác rồi, chỉ là thứ tự chưa đúng với trái tim anh — trên chuyến bay này, em luôn ở vị trí đầu tiên.",
    defaultHint:
      "Bốn chữ số giữ chìa khóa mở ra điểm giao nhau của hai quỹ đạo.",
    wrongHints: [
      "Gợi ý 1: Bốn mùa vẫn xoay vần và năm tháng cứ cũ đi, nhưng hai tọa độ ấy năm nào cũng lặng lẽ trở lại để nhắc thế giới nhớ rằng ta tồn tại.",
      "Gợi ý 2: Hãy gạt bỏ những tháng năm dài rộng, chỉ giữ lại con số nhỏ nhất mang tên mỗi người. Và trong câu chuyện này, em luôn là chương mở đầu.",
      "Gợi ý 3: Nối liền hai dấu mốc ngày chúng ta lần đầu chạm ngõ thế giới — một nửa của em viết nên mở đầu, nửa còn lại thuộc về anh.",
      "Cơ trưởng không nỡ để em phải đoán thêm nữa. Ghép ngày 22 của em với 25 của anh (2225) để lên chuyến bay nhé."
    ]
  },

  // Cấu hình hiệu ứng cào thẻ (HTML5 Canvas)
  scratch: {
    coverTitle: "CÀO NHẸ ĐỂ MỞ ĐIỂM ĐẾN",
    coverSubtitle: "Dùng ngón tay chà nhẹ lên lớp nhũ vàng ✨",
    brushRadius: 24,
    revealThreshold: 0.52
  },

  // Cấu hình xác nhận Check-in & Lưu ảnh vé
  checkin: {
    lockedButtonText: "Cào mở điểm đến để Check-in",
    readyButtonText: "Xác nhận lên chuyến bay",
    completedButtonText: "Đã xác nhận Check-in ✓",
    stampTitle: "CONFIRMED",
    stampSubtitle: "ĐÃ CHECK-IN • VIP 01A",
    successMessage:
      "Chỗ ngồi 01A bên cạnh cơ trưởng Phan Phúc Tiến đã được giữ riêng cho Thái Gia Kỳ. Hẹn đón em lúc 07:00 sáng tại hẻm nhỏ cạnh nhà em!",
    saveFileName: "boarding-pass-thai-gia-ky-2225.png"
  },

  // Tài nguyên tùy chọn trong thư mục assets/ (tự động ẩn nếu chưa có file)
  assets: {
    musicPath: "assets/music.mp3",
    photoPath: "assets/photo.jpg"
  }
};
