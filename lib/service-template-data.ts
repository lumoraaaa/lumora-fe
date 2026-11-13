/**
 * Nội dung minh họa cho toàn bộ trang dịch vụ. Thay tiêu đề, giá, ảnh, gói và
 * FAQ tại đây khi có dữ liệu thật. Ảnh đặt trong frontend/public/landing/.
 */

export type ServiceGroup = "photo" | "video" | "studio" | "digital";

export type ServicePlan = {
  name: string;
  price: string;
  duration: string;
  features: string[];
  featured?: boolean;
};

export type ServiceTemplate = {
  slug: string;
  title: string;
  englishTitle: string;
  group: ServiceGroup;
  image: string;
  priceFrom: string;
  summary: string;
  intro: string;
  highlights: string[];
  plans: ServicePlan[];
  gallery: string[];
  steps: { title: string; description: string }[];
  faqs: { question: string; answer: string }[];
};

export const serviceGroups: { id: ServiceGroup; label: string }[] = [
  { id: "photo", label: "Chụp ảnh" },
  { id: "video", label: "Video & Live" },
  { id: "studio", label: "Studio" },
  { id: "digital", label: "Thiệp mời" },
];

const photoSteps = [
  {
    title: "Trao đổi ý tưởng",
    description: "Chia sẻ mục đích, phong cách và những điều bạn mong đợi.",
  },
  {
    title: "Chuẩn bị buổi chụp",
    description: "Chốt concept, trang phục, địa điểm và thời gian phù hợp.",
  },
  {
    title: "Thực hiện",
    description:
      "Ekip hướng dẫn, điều chỉnh ánh sáng và cùng bạn xem ảnh tại chỗ.",
  },
  {
    title: "Chọn và nhận ảnh",
    description:
      "Chọn khung hình yêu thích, nhận file sau khi hoàn thiện hậu kỳ.",
  },
];

const videoSteps = [
  {
    title: "Nhận brief",
    description: "Xác định thông điệp, khán giả, định dạng và kênh sử dụng.",
  },
  {
    title: "Tiền kỳ",
    description: "Chuẩn bị kịch bản, thiết bị, lịch quay và nhân sự.",
  },
  {
    title: "Sản xuất",
    description: "Ekip triển khai tại hiện trường theo kế hoạch đã thống nhất.",
  },
  {
    title: "Hậu kỳ & bàn giao",
    description: "Dựng, chỉnh màu, âm thanh và bàn giao tệp thành phẩm.",
  },
];

const commonFaq = [
  {
    question: "Tôi có thể điều chỉnh gói theo nhu cầu không?",
    answer:
      "Có. Các gói trên là điểm bắt đầu để tham khảo; Lumora có thể trao đổi lại về thời lượng, địa điểm và số lượng thành phẩm.",
  },
  {
    question: "Tôi cần chuẩn bị gì trước buổi làm việc?",
    answer:
      "Bạn chỉ cần chia sẻ mục đích sử dụng và một vài hình ảnh tham khảo nếu có. Ekip sẽ gửi danh sách chuẩn bị cụ thể sau khi thống nhất kế hoạch.",
  },
  {
    question: "Khi nào tôi nhận được thành phẩm?",
    answer:
      "Thời gian bàn giao phụ thuộc quy mô dự án và được xác nhận trong báo giá trước khi thực hiện.",
  },
];

export const serviceTemplates: ServiceTemplate[] = [
  {
    slug: "profile-ca-nhan",
    title: "Profile cá nhân",
    englishTitle: "Personal profile",
    group: "photo",
    image: "/demo/ai-portrait-ivory.jpg",
    priceFrom: "Từ 1.500.000đ",
    summary:
      "Ảnh CV, LinkedIn và thương hiệu cá nhân với một diện mạo chỉn chu, tự nhiên.",
    intro:
      "Một bộ ảnh profile tốt giúp người khác nhận ra bạn ngay từ ánh nhìn đầu tiên. Lumora cùng bạn chọn bối cảnh, ánh sáng và cách thể hiện phù hợp với công việc lẫn cá tính.",
    highlights: [
      "Hướng dẫn tạo dáng",
      "Xem ảnh trong buổi chụp",
      "Ảnh chỉnh sửa tự nhiên",
    ],
    plans: [
      {
        name: "Cơ bản",
        price: "1.500.000đ",
        duration: "1 giờ · 1 concept",
        features: [
          "Chụp tại studio",
          "1 bộ trang phục",
          "5 ảnh chỉnh sửa",
          "File chọn lọc độ phân giải cao",
        ],
      },
      {
        name: "Nâng cao",
        price: "2.200.000đ",
        duration: "1,5 giờ · 2 concept",
        featured: true,
        features: [
          "Chụp tại studio",
          "2 bộ trang phục",
          "10 ảnh chỉnh sửa",
          "Tư vấn hình ảnh cá nhân",
        ],
      },
      {
        name: "Thương hiệu",
        price: "3.800.000đ",
        duration: "2,5 giờ · 3 concept",
        features: [
          "Studio hoặc ngoại cảnh",
          "3 bộ trang phục",
          "20 ảnh chỉnh sửa",
          "Bộ ảnh cho nhiều nền tảng",
        ],
      },
    ],
    gallery: [
      "/demo/ai-portrait-ivory.jpg",
      "/demo/web-portrait-monochrome.jpg",
      "/landing/editorial.jpg",
      "/demo/ai-brand-founder.jpg",
    ],
    steps: photoSteps,
    faqs: commonFaq,
  },
  {
    slug: "anh-doanh-nghiep",
    title: "Ảnh doanh nghiệp",
    englishTitle: "Corporate photography",
    group: "photo",
    image: "/demo/ai-brand-founder.jpg",
    priceFrom: "Báo giá theo dự án",
    summary:
      "Hình ảnh đội ngũ, không gian và câu chuyện thương hiệu trong cùng một ngôn ngữ hình ảnh.",
    intro:
      "Từ chân dung nhân sự đến không gian làm việc và những khoảnh khắc hậu trường, Lumora xây dựng bộ ảnh nhất quán để doanh nghiệp dùng được trên website, hồ sơ năng lực và truyền thông.",
    highlights: [
      "Chụp tại địa điểm của bạn",
      "Hình ảnh đồng bộ",
      "Bàn giao theo mục đích sử dụng",
    ],
    plans: [
      {
        name: "Profile đội ngũ",
        price: "Liên hệ",
        duration: "Theo số lượng nhân sự",
        features: [
          "Thiết lập ánh sáng đồng nhất",
          "Hướng dẫn tạo dáng",
          "Ảnh riêng từng nhân sự",
          "File tối ưu cho website",
        ],
      },
      {
        name: "Không gian & con người",
        price: "Liên hệ",
        duration: "Nửa ngày hoặc cả ngày",
        featured: true,
        features: [
          "Chụp văn phòng, showroom",
          "Ảnh hoạt động và đội ngũ",
          "Lên shot list trước buổi chụp",
          "Chỉnh màu đồng bộ",
        ],
      },
      {
        name: "Chiến dịch thương hiệu",
        price: "Liên hệ",
        duration: "Theo dự án",
        features: [
          "Xây dựng moodboard",
          "Đạo diễn hình ảnh",
          "Ekip linh hoạt theo quy mô",
          "Bàn giao nhiều định dạng",
        ],
      },
    ],
    gallery: [
      "/demo/ai-brand-founder.jpg",
      "/landing/corporate.jpg",
      "/demo/web-studio-shoot.jpg",
      "/demo/ai-studio-bts.jpg",
    ],
    steps: photoSteps,
    faqs: commonFaq,
  },
  {
    slug: "anh-the-ho-chieu-visa",
    title: "Ảnh thẻ, hộ chiếu, visa",
    englishTitle: "ID & passport photo",
    group: "photo",
    image: "/landing/id-photo.jpg",
    priceFrom: "Từ 150.000đ",
    summary: "Ảnh hồ sơ đúng kích thước, ánh sáng rõ và diện mạo tự nhiên.",
    intro:
      "Buổi chụp gọn gàng tại studio với bước xem ảnh và chỉnh sửa cơ bản ngay tại chỗ. Hãy cung cấp loại giấy tờ và yêu cầu kích thước để ekip chuẩn bị phù hợp.",
    highlights: [
      "Tư vấn kích thước",
      "Xem và chọn ảnh",
      "Có file số và ảnh in",
    ],
    plans: [
      {
        name: "File số",
        price: "150.000đ",
        duration: "Khoảng 15 phút",
        features: [
          "Chụp và chọn ảnh tại chỗ",
          "Chỉnh sáng, màu cơ bản",
          "1 file số theo kích thước yêu cầu",
        ],
      },
      {
        name: "File số + ảnh in",
        price: "200.000đ",
        duration: "Khoảng 20 phút",
        featured: true,
        features: [
          "Chụp và chọn ảnh tại chỗ",
          "1 file số",
          "Bộ ảnh in tiêu chuẩn",
        ],
      },
      {
        name: "Hồ sơ nhiều loại",
        price: "500.000đ",
        duration: "Khoảng 30 phút",
        features: [
          "Nhiều tỷ lệ ảnh",
          "File số và ảnh in",
          "Hỗ trợ chỉnh phông theo yêu cầu",
        ],
      },
    ],
    gallery: [
      "/landing/id-photo.jpg",
      "/landing/hero.jpg",
      "/landing/studio.jpg",
    ],
    steps: photoSteps,
    faqs: [
      {
        question: "Ảnh visa có cùng quy cách cho mọi quốc gia không?",
        answer:
          "Không. Bạn nên cung cấp quốc gia và loại hồ sơ trước buổi chụp để Lumora kiểm tra yêu cầu phù hợp.",
      },
      {
        question: "Tôi có thể nhận file số và ảnh in không?",
        answer:
          "Có. Bạn có thể chọn gói gồm cả file số và ảnh in trong bảng giá tham khảo.",
      },
      {
        question: "Có được xem ảnh trước khi in không?",
        answer: "Có. Ekip sẽ cùng bạn chọn ảnh phù hợp trước khi hoàn thiện.",
      },
    ],
  },
  {
    slug: "chan-dung-concept",
    title: "Chân dung concept",
    englishTitle: "Portrait & concept art",
    group: "photo",
    image: "/demo/web-portrait-monochrome.jpg",
    priceFrom: "Từ 2.000.000đ",
    summary:
      "Một ý tưởng riêng được kể bằng ánh sáng, trang phục và cảm xúc của bạn.",
    intro:
      "Chân dung concept là nơi bạn thử một góc nhìn mới về chính mình. Lumora hỗ trợ phát triển ý tưởng, chọn moodboard và tạo không gian để bạn tự tin thể hiện.",
    highlights: [
      "Concept cá nhân hóa",
      "Tư vấn trang phục",
      "Hậu kỳ theo moodboard",
    ],
    plans: [
      {
        name: "Khởi đầu",
        price: "2.000.000đ",
        duration: "1 giờ · 1 concept",
        features: [
          "Tư vấn moodboard",
          "Chụp tại studio",
          "8 ảnh chỉnh sửa",
          "File chọn lọc",
        ],
      },
      {
        name: "Dấu ấn",
        price: "3.000.000đ",
        duration: "1,5 giờ · 2 concept",
        featured: true,
        features: [
          "Lên ý tưởng cùng ekip",
          "2 bộ trang phục",
          "15 ảnh chỉnh sửa",
          "Hỗ trợ tạo dáng",
        ],
      },
      {
        name: "Editorial",
        price: "4.000.000đ",
        duration: "2 giờ · 2 concept",
        features: [
          "Định hướng mỹ thuật",
          "Studio hoặc ngoại cảnh",
          "20 ảnh chỉnh sửa",
          "Bộ ảnh đa tỷ lệ",
        ],
      },
    ],
    gallery: [
      "/demo/web-portrait-monochrome.jpg",
      "/landing/editorial.jpg",
      "/demo/ai-portrait-ivory.jpg",
      "/demo/ai-couple-golden.jpg",
    ],
    steps: photoSteps,
    faqs: commonFaq,
  },
  {
    slug: "nhiep-anh-gia-theo-gio",
    title: "Nhiếp ảnh gia theo giờ",
    englishTitle: "Hourly photographer",
    group: "photo",
    image: "/demo/ai-studio-bts.jpg",
    priceFrom: "Từ 400.000đ/giờ",
    summary:
      "Một người cầm máy đồng hành khi bạn cần ghi lại sự kiện hoặc hoạt động nhỏ.",
    intro:
      "Dịch vụ linh hoạt theo số giờ và địa điểm. Bạn cho Lumora biết lịch trình, quy mô và loại hình ảnh cần nhận để chọn nhân sự phù hợp.",
    highlights: [
      "Thời lượng linh hoạt",
      "Chụp tại địa điểm",
      "Tệp ảnh chọn lọc",
    ],
    plans: [
      {
        name: "Cơ bản",
        price: "400.000đ/giờ",
        duration: "Tối thiểu 2 giờ",
        features: [
          "1 nhiếp ảnh gia",
          "Chụp tư liệu sự kiện",
          "File ảnh chọn lọc",
        ],
      },
      {
        name: "Chuyên nghiệp",
        price: "700.000đ/giờ",
        duration: "Tối thiểu 2 giờ",
        featured: true,
        features: [
          "Nhiếp ảnh gia kinh nghiệm",
          "Thiết bị bổ trợ",
          "Chỉnh màu ảnh chọn lọc",
        ],
      },
      {
        name: "Theo dự án",
        price: "Liên hệ",
        duration: "Nửa ngày hoặc cả ngày",
        features: [
          "Kế hoạch khung hình",
          "Lịch trình linh hoạt",
          "Bàn giao theo brief",
        ],
      },
    ],
    gallery: [
      "/demo/ai-studio-bts.jpg",
      "/demo/web-studio-review.jpg",
      "/demo/ai-wedding-reception.jpg",
      "/demo/ai-family-warm.jpg",
    ],
    steps: photoSteps,
    faqs: commonFaq,
  },
  {
    slug: "san-xuat-video",
    title: "Sản xuất video",
    englishTitle: "Video production",
    group: "video",
    image: "/landing/video.jpg",
    priceFrom: "Báo giá theo dự án",
    summary:
      "Từ video ngắn đến phim thương hiệu, kể đúng thông điệp bằng hình ảnh chuyển động.",
    intro:
      "Lumora đồng hành từ brief, kịch bản, ngày quay đến dựng và hoàn thiện. Quy mô ekip được thiết kế theo mục tiêu truyền thông và ngân sách của từng dự án.",
    highlights: [
      "Kịch bản & tiền kỳ",
      "Ekip quay linh hoạt",
      "Dựng, màu và âm thanh",
    ],
    plans: [
      {
        name: "Video ngắn",
        price: "Liên hệ",
        duration: "Dành cho mạng xã hội",
        features: [
          "Tư vấn ý tưởng",
          "1 buổi quay",
          "Dựng bản dọc",
          "Phụ đề cơ bản",
        ],
      },
      {
        name: "Phim thương hiệu",
        price: "Liên hệ",
        duration: "Theo dự án",
        featured: true,
        features: [
          "Kịch bản và shot list",
          "Ekip quay đa vị trí",
          "Dựng và chỉnh màu",
          "Nhiều định dạng bàn giao",
        ],
      },
      {
        name: "Video sự kiện",
        price: "Liên hệ",
        duration: "Theo thời lượng sự kiện",
        features: [
          "Quay tư liệu",
          "Phỏng vấn ngắn",
          "Video highlight",
          "File tư liệu chọn lọc",
        ],
      },
    ],
    gallery: [
      "/landing/video.jpg",
      "/landing/livestream.jpg",
      "/landing/corporate.jpg",
    ],
    steps: videoSteps,
    faqs: commonFaq,
  },
  {
    slug: "livestream-tron-goi",
    title: "Livestream trọn gói",
    englishTitle: "Live production",
    group: "video",
    image: "/landing/livestream.jpg",
    priceFrom: "Từ 4.000.000đ",
    summary:
      "Ekip, máy quay và hệ thống phát trực tiếp cho sự kiện, workshop hoặc buổi trò chuyện.",
    intro:
      "Một buổi livestream mượt mà cần chuẩn bị trước cả nội dung lẫn kỹ thuật. Lumora khảo sát không gian, kiểm tra đường truyền và vận hành hình ảnh trong suốt chương trình.",
    highlights: [
      "Khảo sát & chạy thử",
      "Nhiều góc máy",
      "Ekip vận hành tại chỗ",
    ],
    plans: [
      {
        name: "Live 2 giờ",
        price: "4.000.000đ",
        duration: "Tối đa 2 giờ",
        features: [
          "1–2 góc máy",
          "Thiết bị âm thanh cơ bản",
          "Ekip vận hành",
          "Bản ghi chương trình",
        ],
      },
      {
        name: "Live 4 giờ",
        price: "6.000.000đ",
        duration: "Tối đa 4 giờ",
        featured: true,
        features: [
          "2–3 góc máy",
          "Switcher và đồ họa cơ bản",
          "Chạy thử trước giờ phát",
          "Bản ghi chương trình",
        ],
      },
      {
        name: "Live cả ngày",
        price: "9.500.000đ",
        duration: "Tối đa 8 giờ",
        features: [
          "Ekip nhiều vị trí",
          "Kịch bản chuyển cảnh",
          "Giám sát đường truyền",
          "Bàn giao file gốc",
        ],
      },
    ],
    gallery: [
      "/landing/livestream.jpg",
      "/landing/video.jpg",
      "/landing/studio.jpg",
    ],
    steps: videoSteps,
    faqs: commonFaq,
  },
  {
    slug: "cameraman-theo-gio",
    title: "Cameraman theo giờ",
    englishTitle: "Hourly cameraman",
    group: "video",
    image: "/landing/video.jpg",
    priceFrom: "Từ 3.000.000đ",
    summary:
      "Nhân sự quay phim theo ca để bám sát lịch trình và ghi lại những điểm quan trọng.",
    intro:
      "Giải pháp cho sự kiện, phỏng vấn và các buổi quay cần bổ sung người cầm máy chuyên nghiệp. Lumora tư vấn thiết bị theo bối cảnh thực tế.",
    highlights: [
      "Theo ca hoặc cả ngày",
      "Thiết bị phù hợp",
      "Bàn giao tư liệu quay",
    ],
    plans: [
      {
        name: "Nửa ngày",
        price: "3.000.000đ",
        duration: "Tối đa 4 giờ",
        features: ["1 cameraman", "1 máy quay", "File tư liệu gốc"],
      },
      {
        name: "Cả ngày",
        price: "5.000.000đ",
        duration: "Tối đa 8 giờ",
        featured: true,
        features: [
          "1 cameraman",
          "Thiết bị quay và âm thanh",
          "File tư liệu gốc",
          "Tư vấn shot list",
        ],
      },
      {
        name: "Ekip mở rộng",
        price: "Liên hệ",
        duration: "Theo dự án",
        features: [
          "Nhiều góc máy",
          "Hỗ trợ ánh sáng",
          "Điều phối theo lịch trình",
        ],
      },
    ],
    gallery: [
      "/landing/video.jpg",
      "/landing/livestream.jpg",
      "/landing/corporate.jpg",
    ],
    steps: videoSteps,
    faqs: commonFaq,
  },
  {
    slug: "setup-livestream",
    title: "Setup hệ thống livestream",
    englishTitle: "Studio & system setup",
    group: "video",
    image: "/landing/livestream.jpg",
    priceFrom: "Báo giá theo dự án",
    summary:
      "Thiết kế và lắp đặt hệ thống phát trực tiếp cho studio hoặc doanh nghiệp.",
    intro:
      "Từ camera, ánh sáng, âm thanh đến switcher và phần mềm phát sóng, Lumora hỗ trợ xây dựng quy trình vận hành dễ dùng cho đội ngũ nội bộ.",
    highlights: [
      "Khảo sát hiện trạng",
      "Thiết kế hệ thống",
      "Hướng dẫn vận hành",
    ],
    plans: [
      {
        name: "Tư vấn hệ thống",
        price: "Liên hệ",
        duration: "Theo buổi",
        features: ["Đánh giá nhu cầu", "Sơ đồ thiết bị", "Dự toán đầu tư"],
      },
      {
        name: "Lắp đặt trọn gói",
        price: "Liên hệ",
        duration: "Theo dự án",
        featured: true,
        features: [
          "Thiết kế cấu hình",
          "Lắp đặt và kiểm thử",
          "Hướng dẫn đội ngũ",
          "Tài liệu vận hành",
        ],
      },
    ],
    gallery: [
      "/landing/livestream.jpg",
      "/landing/video.jpg",
      "/landing/studio.jpg",
    ],
    steps: videoSteps,
    faqs: commonFaq,
  },
  {
    slug: "thue-studio",
    title: "Thuê studio",
    englishTitle: "Studio rental",
    group: "studio",
    image: "/demo/ai-studio-bts.jpg",
    priceFrom: "Từ 200.000đ/giờ",
    summary:
      "Không gian linh hoạt cho chụp ảnh, quay video và những buổi sáng tạo nhỏ.",
    intro:
      "Studio có phông nền và hệ thống đèn cơ bản để bạn bắt đầu nhanh. Trao đổi trước về số người, thiết bị và bối cảnh mong muốn để Lumora chuẩn bị không gian phù hợp.",
    highlights: [
      "Không gian linh hoạt",
      "Thiết bị cơ bản",
      "Có thể thuê thêm ekip",
    ],
    plans: [
      {
        name: "Theo giờ",
        price: "200.000đ/giờ",
        duration: "Tối thiểu 2 giờ",
        features: [
          "Sử dụng không gian",
          "Phông nền cơ bản",
          "Điện và khu thay đồ",
        ],
      },
      {
        name: "Nửa ngày",
        price: "700.000đ",
        duration: "4 giờ",
        featured: true,
        features: [
          "Sử dụng không gian",
          "Bộ đèn cơ bản",
          "Khu chuẩn bị",
          "Hỗ trợ setup ban đầu",
        ],
      },
      {
        name: "Cả ngày",
        price: "1.300.000đ",
        duration: "8 giờ",
        features: [
          "Không gian cả ngày",
          "Bộ đèn cơ bản",
          "Khu chuẩn bị",
          "Thời gian setup linh hoạt",
        ],
      },
    ],
    gallery: [
      "/demo/ai-studio-bts.jpg",
      "/demo/web-studio-shoot.jpg",
      "/landing/studio.jpg",
      "/landing/livestream.jpg",
    ],
    steps: [
      {
        title: "Gửi yêu cầu",
        description: "Cho biết lịch, mục đích và số lượng người tham gia.",
      },
      {
        title: "Xác nhận không gian",
        description: "Lumora phản hồi tình trạng phòng và thiết bị đi kèm.",
      },
      {
        title: "Sử dụng studio",
        description: "Đến trước giờ hẹn để chuẩn bị bối cảnh.",
      },
      {
        title: "Hoàn tất",
        description: "Bàn giao lại không gian và thiết bị sau buổi làm việc.",
      },
    ],
    faqs: commonFaq,
  },
  {
    slug: "thiep-moi-online",
    title: "Thiệp mời online",
    englishTitle: "Digital invitation",
    group: "digital",
    image: "/landing/couple.jpg",
    priceFrom: "Từ 99.000đ",
    summary:
      "Một lời mời mang dấu ấn riêng cho ngày cưới, sinh nhật hoặc sự kiện đáng nhớ.",
    intro:
      "Trang thiệp mời đơn giản, đẹp và dễ chia sẻ. Bạn chọn phong cách, gửi nội dung và hình ảnh; Lumora sắp xếp thành một trải nghiệm phù hợp với câu chuyện của buổi lễ.",
    highlights: ["Thiết kế theo mẫu", "Dễ chia sẻ", "Hiển thị trên điện thoại"],
    plans: [
      {
        name: "Tối giản",
        price: "99.000đ",
        duration: "1 mẫu thiệp",
        features: ["Nội dung sự kiện", "Ảnh bìa", "Link chia sẻ"],
      },
      {
        name: "Dấu ấn",
        price: "299.000đ",
        duration: "Thiệp nhiều phần",
        featured: true,
        features: [
          "Ảnh và câu chuyện",
          "Bản đồ địa điểm",
          "Thông tin chương trình",
          "Link chia sẻ",
        ],
      },
      {
        name: "Theo yêu cầu",
        price: "Liên hệ",
        duration: "Thiết kế riêng",
        features: [
          "Moodboard cá nhân",
          "Bố cục riêng",
          "Nhiều nội dung tùy chỉnh",
        ],
      },
    ],
    gallery: [
      "/landing/couple.jpg",
      "/landing/family.jpg",
      "/landing/editorial.jpg",
    ],
    steps: [
      {
        title: "Chọn phong cách",
        description: "Chia sẻ màu sắc và không khí bạn mong muốn.",
      },
      {
        title: "Gửi nội dung",
        description: "Cung cấp tên, thời gian, địa điểm và hình ảnh.",
      },
      {
        title: "Duyệt bản nháp",
        description: "Kiểm tra bố cục và yêu cầu chỉnh sửa nhỏ.",
      },
      {
        title: "Nhận đường dẫn",
        description: "Chia sẻ thiệp với khách mời trên mọi thiết bị.",
      },
    ],
    faqs: commonFaq,
  },
];

export function getServiceTemplate(slug: string) {
  return serviceTemplates.find((service) => service.slug === slug);
}
