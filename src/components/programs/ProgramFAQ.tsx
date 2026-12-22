import { FaqSection } from "@/components/ui/FaqSection";

const FAQS = [
  {
    q: "Tôi chưa từng tham gia hoạt động nào như vậy, có phù hợp không?",
    a: "Có. Nhiều học viên đến với Sunshine Center lần đầu và còn nhiều băn khoăn. Mỗi chương trình đều có người dẫn dắt đồng hành, và bạn có thể chọn mức độ tham gia phù hợp với mình.",
  },
  {
    q: "Làm sao để biết chương trình nào hợp với mình?",
    a: "Bạn có thể lọc theo loại chương trình và trạng thái ở phía trên, hoặc để lại thông tin để đội ngũ lắng nghe mong muốn của bạn và gợi ý hướng đi phù hợp.",
  },
  {
    q: "Chương trình diễn ra trực tiếp hay trực tuyến?",
    a: "Tùy từng chương trình. Hình thức tham gia được ghi rõ ngay trên thẻ chương trình và trong trang chi tiết, để bạn dễ cân nhắc trước khi đăng ký.",
  },
  {
    q: "Tôi muốn đăng ký hoặc hỏi thêm thì liên hệ ở đâu?",
    a: "Với chương trình đang mở đăng ký, trang chi tiết có thông tin liên hệ trực tiếp. Bạn cũng có thể gửi câu hỏi qua mục liên hệ ở trang chủ, đội ngũ sẽ phản hồi sớm nhất có thể.",
  },
  {
    q: "Các chương trình đã diễn ra có còn xem được không?",
    a: "Có. Bạn có thể xem lại hình ảnh và điểm nổi bật của những chương trình đã diễn ra trong mục “Đã diễn ra” để hình dung rõ hơn về trải nghiệm.",
  },
];

export function ProgramFAQ() {
  return <FaqSection idPrefix="program-faq" title="Trước khi bạn lên đường" items={FAQS} />;
}
