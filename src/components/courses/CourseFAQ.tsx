import { FaqSection, type FaqItem } from "@/components/ui/FaqSection";
import { contactHref } from "@/lib/contactHref";

// Chỉ trả lời bằng thông tin đang có trong dữ liệu 5 khóa học (hình thức, lịch, đối tượng).
// Thêm khóa mới hoặc đổi lịch thì xem lại các câu có nhắc tên khóa.
const FAQS: FaqItem[] = [
  {
    q: "Khóa học diễn ra trực tuyến hay trực tiếp?",
    a: "Các khóa hiện nay đều học trực tuyến, nên bạn ở đâu cũng tham gia được. Hình thức và lịch học ghi ngay trên thẻ của từng khóa.",
  },
  {
    q: "Tôi đi làm cả ngày thì học vào lúc nào?",
    a: "Mỗi khóa có lịch cố định hằng tuần. Khóa Khai Phóng Bản Thân học tối Thứ 5, khóa Khai Vấn học tối Thứ 4, còn khóa After Kiến Thức học buổi trưa trong tuần.",
  },
  {
    q: "Con tôi có thể học khóa nào?",
    a: "Khai Tâm Định Vị là khóa dành cho trẻ từ 7–14 tuổi, học sáng Chủ nhật: giúp con xây gốc rễ giá trị sống, biết đặt và theo đuổi mục tiêu.",
    link: { href: "/courses/khai-tam-dinh-vi", label: "Xem khóa Khai Tâm Định Vị" },
  },
  {
    q: "Tôi muốn học làm coach thì các khóa khác nhau thế nào?",
    a: "Khóa Khai Vấn trao cho bạn quy trình coach để giúp đỡ gia đình, người thân. Khóa Coach Thực Chiến đi sâu vào kiến thức và thực hành, có sửa lỗi trực tiếp. Khóa After Kiến Thức dành cho học viên đã học Coach Chữa Lành, Coach Nâng Tầm muốn hệ thống lại và gỡ vướng mắc.",
  },
  {
    q: "Học phí và lịch khai giảng đợt tới thế nào?",
    a: "Sunshine Center trao đổi trực tiếp với bạn về học phí và lịch của đợt gần nhất, để gợi ý đúng khóa bạn cần.",
    link: { href: contactHref({ askAbout: "học phí và lịch khai giảng các khóa học" }), label: "Hỏi học phí và lịch" },
  },
];

export function CourseFAQ() {
  return <FaqSection idPrefix="course-faq" title="Trước khi bạn chọn khóa học" items={FAQS} />;
}
