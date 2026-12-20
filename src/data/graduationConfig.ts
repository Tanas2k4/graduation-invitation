export interface MilestoneItem {
  id: number;
  year: string;
  caption: string;
  illustration:
    | 'campus-rain'
    | 'library-night'
    | 'coffee-code'
    | 'friends-trip'
    | 'hill-friends'
    | 'sunset-campus'
    | 'confetti-sky'
    | 'grad-lights';
  /** Optional: drop a real photo in public/ (e.g. '/photos/1.jpg') to replace the illustration */
  imageUrl?: string;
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

export const GRADUATION_CONFIG = {
  sealInitials: 'TT',
  graduateName: 'Trần Trọng Tấn',
  degree: 'Kỹ sư Kỹ thuật phần mềm',
  university: 'Đại học Công nghệ TP.HCM',

  // Target ceremony date (ISO string for live countdown)
  eventDateISO: '2027-01-16T10:30:00+07:00',
  dateDisplayCompact: '16 · 01 · 2027',
  dateDisplayFull: 'Thứ Bảy, ngày 16 tháng 01 năm 2027',
  timeDisplay: '10:30 SÁNG',
  venueShort: 'Sân ngoài trời E4 · Thủ Đức Campus',
  venueTitle: 'Sân ngoài trời E4 · Thủ Đức Campus',
  venueAddress:
    'Khu Công nghệ cao TP.HCM, Xa lộ Hà Nội, Phường Tăng Nhơn Phú, TP.HCM',
  venueCardSubline: 'Đại học Công nghệ TP.HCM · Khu Công nghệ cao',
  mapsUrl:
    'https://maps.google.com/?q=HUTECH+Thu+Duc+Campus+Khu+Cong+nghe+cao+Xa+lo+Ha+Noi+Tang+Nhon+Phu+TPHCM',
  /** Đặt file MP3 (vd: Thanh Xuân - Da LAB Piano cover) tại public/music.mp3 */
  musicUrl: './music.mp3',

  quote:
    '“Hành trình bốn năm thật đẹp không chỉ bởi khoảnh khắc chạm tay vào tấm bằng, mà vì có những người thương yêu đã luôn đồng hành.”',
  quoteAuthor: 'Trần Tấn',

  milestones: [
    { id: 1, year: '2022', caption: 'Ngày đầu nhập học', illustration: 'campus-rain' },
    { id: 2, year: '2023', caption: 'Cà phê & những dòng code', illustration: 'coffee-code' },
    { id: 3, year: '2023', caption: 'Chiều muộn trên chuyến xe', illustration: 'library-night' },
    { id: 4, year: '2024', caption: 'Chuyến đi tuổi đôi mươi', illustration: 'friends-trip' },
    { id: 5, year: '2025', caption: 'Chiều nắng Thủ Đức Campus', illustration: 'hill-friends' },
    { id: 6, year: '2025', caption: 'Mùa bảo vệ đồ án', illustration: 'sunset-campus' },
    { id: 7, year: '2026', caption: 'Chạm tay vào ước mơ', illustration: 'confetti-sky' },
    { id: 8, year: '2027', caption: 'Ngày lễ tốt nghiệp', illustration: 'grad-lights' },
  ] as MilestoneItem[],

  timeline: [
    {
      time: '08:00 AM',
      title: 'Đón khách & Check-in',
      description:
        'Hẹn gặp nhau tại khu vực sân ngoài trời E4, Thủ Đức Campus. Có góc chụp ảnh lưu niệm đón mọi người.',
    },
    {
      time: '08:30 AM',
      title: 'Nghi thức Lễ Tốt Nghiệp',
      description:
        'Lễ trao bằng kỹ sư, nghi thức tung mũ tốt nghiệp và chia sẻ cảm xúc cùng thầy cô, bạn bè.',
    },
    {
      time: '10:30 AM',
      title: 'Chụp ảnh kỷ niệm sân trường',
      description:
        'Mình sẽ đứng tại khu vực sân ngoài trời E4 & khuôn viên Thủ Đức Campus để chụp hình cùng gia đình và bạn bè.',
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
      text: 'Thủ Đức Campus (Khu Công nghệ cao, Xa lộ Hà Nội) có bãi giữ xe rộng ngay trong khuôn viên gần khu E4. Bạn đến sớm 10 phút để di chuyển thong thả nhé.',
    },
    {
      label: 'GIÀY DÉP',
      text: 'Phần chụp ảnh diễn ra tại sân ngoài trời E4 và khuôn viên trường, nên ưu tiên giày thoải mái hoặc gót thấp để dễ di chuyển.',
    },
    {
      label: 'LIÊN HỆ NHANH',
      text: 'Khi đến nơi nếu chưa thấy mình tại khu vực E4, cứ gọi điện hoặc nhắn tin để mình ra đón ngay nhé.',
    },
    {
      label: 'LỜI NHẮN NHỎ',
      text: 'Sự hiện diện của bạn chính là món quà quý giá nhất. Không cần hoa quà cầu kỳ — chỉ cần nụ cười thật tươi thôi!',
    },
  ] as InfoCardItem[],
};
