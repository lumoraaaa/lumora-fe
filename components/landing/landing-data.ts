export const landingServices = [
  {
    number: "01",
    title: "Chân dung cá nhân",
    detail: "Profile, ảnh nghề nghiệp và dấu ấn rất riêng.",
    price: "Từ 1.200.000đ",
    image: "/landing/hero.jpg",
    category: "STUDIO",
  },
  {
    number: "02",
    title: "Gia đình & người thương",
    detail: "Những tương tác tự nhiên đáng được giữ lại.",
    price: "Từ 2.500.000đ",
    image: "/landing/family.jpg",
    category: "LIFESTYLE",
  },
  {
    number: "03",
    title: "Chân dung concept",
    detail: "Một ý tưởng táo bạo, một bộ ảnh có cá tính.",
    price: "Giá tham khảo",
    image: "/landing/editorial.jpg",
    category: "CREATIVE",
  },
  {
    number: "04",
    title: "Cặp đôi",
    detail: "Câu chuyện của hai người, kể bằng ánh sáng.",
    price: "Giá tham khảo",
    image: "/landing/couple.jpg",
    category: "OUTDOOR",
  },
  {
    number: "05",
    title: "Sự kiện",
    detail: "Giữ trọn nhịp điệu và cảm xúc của ngày đặc biệt.",
    price: "Theo yêu cầu",
    image: "/landing/studio.jpg",
    category: "EVENT",
  },
  {
    number: "06",
    title: "Thương hiệu",
    detail: "Hình ảnh chỉn chu cho đội ngũ và sản phẩm.",
    price: "Theo yêu cầu",
    image: "/landing/editorial.jpg",
    category: "BRAND",
  },
] as const;

export const landingGallery = [
  {
    title: "The blue hour",
    kind: "Ngoại cảnh",
    image: "/landing/couple.jpg",
    shape: "tall",
  },
  {
    title: "Red expression",
    kind: "Studio",
    image: "/landing/editorial.jpg",
    shape: "tall",
  },
  {
    title: "Ở bên nhau",
    kind: "Đời thường",
    image: "/landing/family.jpg",
    shape: "tall",
  },
  {
    title: "Quiet confidence",
    kind: "Studio",
    image: "/landing/hero.jpg",
    shape: "wide",
  },
  {
    title: "Behind the frame",
    kind: "Hậu trường",
    image: "/landing/studio.jpg",
    shape: "wide",
  },
] as const;

export const landingSteps = [
  {
    number: "01",
    title: "Kể chúng tôi nghe",
    text: "Chọn loại hình chụp và chia sẻ điều bạn muốn lưu giữ.",
  },
  {
    number: "02",
    title: "Tạo concept",
    text: "Cùng thống nhất bối cảnh, ánh sáng, trang phục và lịch chụp.",
  },
  {
    number: "03",
    title: "Bắt trọn khoảnh khắc",
    text: "Đội ngũ hướng dẫn nhẹ nhàng để bạn tự nhiên trước ống kính.",
  },
  {
    number: "04",
    title: "Nhận thành phẩm",
    text: "Chọn ảnh yêu thích và nhận bộ ảnh đã hoàn thiện.",
  },
] as const;

export const landingFaq = [
  {
    question: "Tôi chưa quen đứng trước máy ảnh thì sao?",
    answer:
      "Bạn không cần biết tạo dáng trước. Ekip sẽ gợi ý chuyển động, góc mặt và nhịp chụp phù hợp để mọi thứ tự nhiên hơn.",
  },
  {
    question: "Tôi có thể chọn concept riêng không?",
    answer:
      "Có. Bạn có thể mang ảnh tham khảo hoặc mô tả cảm giác mong muốn. Studio sẽ cùng bạn chọn cách thể hiện phù hợp với gói chụp.",
  },
  {
    question: "Giá trên trang đã bao gồm những gì?",
    answer:
      "Các mức giá trên landing là dữ liệu minh họa. Chi tiết thời lượng, số ảnh bàn giao và tỷ lệ đặt cọc nằm trên trang dịch vụ của từng gói.",
  },
  {
    question: "Tôi nhận ảnh sau buổi chụp như thế nào?",
    answer:
      "Quy trình dự kiến gồm xem ảnh, chọn ảnh chỉnh sửa và nhận bộ ảnh hoàn thiện qua album riêng. Thời gian bàn giao sẽ được thống nhất theo từng gói.",
  },
] as const;
