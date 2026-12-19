export interface MilestoneItem {
  id: number;
  year: string;
  title: string;
  caption: string;
  description: string;
  side: 'left' | 'right';
  illustration: 'campus-rain' | 'library-night' | 'hill-friends' | 'grad-lights';
}

export interface TimelineItem {
  time: string;
  title: string;
  description: string;
}

export interface InfoCardItem {
  label: string;
  text: string;
}

export interface DressCodePalette {
  id: string;
  name: string;
  hex: string;
  dressColor: string;
  suitColor: string;
  tieColor: string;
  labelLine: string;
}

export const GRADUATION_CONFIG = {
  monogram: 'M · A',
  graduateName: 'Nguyễn Minh Anh',
  shortName: 'Minh Anh',
  degree: 'Cử nhân Khoa học Máy tính',
  university: 'Đại học Bách Khoa · TP. Hồ Chí Minh',
  classYear: 'KHÓA 2022 – 2026',

  // Target ceremony date (ISO string for live countdown - set ~4 months ahead of current date or June 2027)
  // Using a future date so the live countdown always ticks cleanly!
  eventDateISO: '2027-06-19T08:30:00+07:00',
  dateDisplayCompact: '19 · 06 · 2027',
  dateDisplayFull: 'Thứ Bảy, ngày 19 tháng 06 năm 2027',
  timeDisplay: '08:30 SÁNG',
  venueShort: 'Hội trường A5 · ĐH Bách Khoa',
  venueTitle: 'Hội trường A5 · Nhà Điều Hành',
  venueAddress: '268 Lý Thường Kiệt, Phường 14, Quận 10, TP. Hồ Chí Minh',
  mapsUrl: 'https://maps.google.com/?q=268+Ly+Thuong+Kiet+Quan+10+TP+HCM',
  hashtag: '#MinhAnhGrad2027',
  rsvpDeadline: '10 tháng 06, 2027',

  heroEyebrow: 'TRÂN TRỌNG KÍNH MỜI',
  heroTitleStart: 'Một lá thư,',
  heroTitleItalic: 'gửi trao niềm tự hào',
  heroScrollHint: 'CUỘN XUỐNG ĐỂ MỞ THIỆP',
  envelopeStoryNote:
    'Bên trong là bốn năm thanh xuân đáng nhớ, và một lời hẹn mình mong có bạn góp mặt.',

  quote:
    '“Hành trình bốn năm thật đẹp không chỉ bởi khoảnh khắc chạm tay vào tấm bằng, mà vì có những người thương yêu đã luôn đồng hành.”',
  quoteAuthor: 'LỜI CẢM ƠN TỪ MINH ANH',

  milestones: [
    {
      id: 1,
      year: '2023',
      title: 'Ngày đầu qua cổng trường',
      caption: 'Ngày đầu nhập học',
      description:
        'Buổi sáng đầu tiên dưới cơn mưa thu, hai đứa trú chung chiếc ô ở trạm xe buýt — khởi đầu cho bốn năm đại học đầy bất ngờ.',
      side: 'right',
      illustration: 'campus-rain',
    },
    {
      id: 2,
      year: '2024',
      title: 'Những đêm đèn thư viện',
      caption: 'Mùa thi & những chuyến tàu',
      description:
        'Những trang ghi chép, ly cà phê lúc nửa đêm và những chuyến xe buýt cuối ngày đã dạy mình cách kiên nhẫn với ước mơ của chính mình.',
      side: 'left',
      illustration: 'library-night',
    },
    {
      id: 3,
      year: '2025',
      title: 'Đồ án & những người bạn',
      caption: 'Dưới tán cây sân trường',
      description:
        'Chiều hoàng hôn trên đồi cỏ sau buổi bảo vệ thành công — khoảnh khắc nhận ra mọi nỗ lực đều thật xứng đáng.',
      side: 'right',
      illustration: 'hill-friends',
    },
    {
      id: 4,
      year: '2027',
      title: 'Khoảnh khắc trưởng thành',
      caption: 'Ngày lễ tốt nghiệp',
      description:
        'Mình rất mong được cùng bạn lưu lại những bức ảnh rực rỡ nhất ngày khoác lên chiếc áo cử nhân, khép lại chương thanh xuân thật trọn vẹn.',
      side: 'left',
      illustration: 'grad-lights',
    },
  ] as MilestoneItem[],

  timeline: [
    {
      time: '08:00 AM',
      title: 'Đón khách & Check-in',
      description:
        'Hẹn gặp nhau tại sảnh chính Hội trường A5. Có bàn ký tên kỷ niệm và góc chụp ảnh nhỏ đón mọi người.',
    },
    {
      time: '08:30 AM',
      title: 'Nghi thức Lễ Tốt Nghiệp',
      description:
        'Lễ trao bằng cử nhân, nghi thức tung mũ tốt nghiệp và chia sẻ cảm xúc từ đại diện tân cử nhân.',
    },
    {
      time: '10:30 AM',
      title: 'Chụp ảnh kỷ niệm sân trường',
      description:
        'Mình sẽ đứng ở khu vực hàng cây trước tòa A1 & sân cỏ chính để chụp hình cùng gia đình và bạn bè.',
    },
    {
      time: '12:00 PM',
      title: 'Tiệc trưa thân mật',
      description:
        'Bữa trưa ấm cúng cùng những câu chuyện vui, vài tấm ảnh Polaroid kỷ niệm và lời cảm ơn chân thành nhất.',
    },
  ] as TimelineItem[],

  infoCards: [
    {
      label: 'GỬI XE',
      text: 'Cổng Lý Thường Kiệt có bãi giữ xe máy & ô tô ngay cạnh nhà A5. Bạn đi sớm 10 phút để di chuyển thong thả nhé.',
    },
    {
      label: 'GIÀY DÉP',
      text: 'Phần chụp ảnh diễn ra ngoài sân cỏ và hành lang đá, nên ưu tiên giày thoải mái hoặc gót thấp để dễ di chuyển.',
    },
    {
      label: 'LIÊN HỆ NHANH',
      text: 'Khi đến nơi nếu không thấy mình trong hội trường, gọi ngay số 0901 234 567 hoặc nhắn tin để mình ra đón liền.',
    },
    {
      label: 'LỜI NHẮN NHỎ',
      text: 'Sự hiện diện của bạn chính là món quà quý giá nhất. Không cần hoa quà cầu kỳ — chỉ cần nụ cười thật tươi thôi!',
    },
  ] as InfoCardItem[],

  dressCodePalettes: [
    {
      id: 'sage',
      name: 'XANH SAGE',
      hex: '#92A08A',
      dressColor: '#8B9A83',
      suitColor: '#3A3E42',
      tieColor: '#E4D4B7',
      labelLine: 'Váy xanh sage · Cà vạt champagne · Vest than chì',
    },
    {
      id: 'rose',
      name: 'HỒNG BỤI',
      hex: '#C49A9A',
      dressColor: '#BE9293',
      suitColor: '#3B373B',
      tieColor: '#C49A9A',
      labelLine: 'Váy hồng bụi · Cà vạt đồng điệu · Vest xám đậm',
    },
    {
      id: 'champagne',
      name: 'CHAMPAGNE',
      hex: '#DCC8A6',
      dressColor: '#D6C19D',
      suitColor: '#4A453F',
      tieColor: '#DCC8A6',
      labelLine: 'Váy kem champagne · Sơ mi trắng · Vest nâu trầm',
    },
    {
      id: 'blue',
      name: 'XANH KHÓI',
      hex: '#8FA2B2',
      dressColor: '#8599AA',
      suitColor: '#2B3544',
      tieColor: '#D9CBAF',
      labelLine: 'Váy xanh khói · Nơ cổ champagne · Vest navy',
    },
  ] as DressCodePalette[],
};
