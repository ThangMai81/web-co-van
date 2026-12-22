import { Compass, MessageCircle, Phone } from "lucide-react";
import { ClosingPaths } from "@/components/ui/ClosingPaths";
import { contactHref } from "@/lib/contactHref";
import { telHref } from "@/lib/phone";

export function ProgramClosingCTA({ programTitle, isPast = false }: { programTitle?: string; isPast?: boolean } = {}) {
  return (
    <ClosingPaths
      id="program-closing-heading"
      icon={Compass}
      shareTitle={programTitle}
      title="Hành trình tiếp theo đang chờ bạn"
      lead="Chọn một bước nhỏ để bắt đầu — đội ngũ Sunshine Center luôn sẵn sàng đồng hành cùng bạn."
      paths={[
        {
          icon: Compass,
          title: "Xem thêm chương trình",
          desc: "Trại hè, leo núi, workshop và những buổi off chữa lành.",
          href: "/programs",
        },
        {
          icon: MessageCircle,
          title: "Gửi câu hỏi",
          desc: "Để lại lời nhắn, đội ngũ sẽ lắng nghe và gợi ý hướng phù hợp.",
          // Chọn sẵn mối quan tâm như nút ở mục Đăng ký (ProgramRegistration): khách không phải chọn lại mới gửi được.
          href: contactHref({
            concern: "chuyen_di_trai_nghiem",
            askAbout: programTitle ? `chương trình ${programTitle}` : undefined,
          }),
        },
        {
          icon: Phone,
          title: "Gọi 0935 626 186",
          // Chương trình đã diễn ra thì không còn "chỗ trống" để hỏi: gợi ý hỏi về chuyến tiếp theo.
          desc: isPast
            ? "Hỏi về chuyến tiếp theo và lịch các chương trình sắp tới."
            : "Trao đổi trực tiếp về lịch trình, chỗ còn trống và cách đăng ký.",
          href: telHref("0935626186"),
          external: true,
        },
      ]}
    />
  );
}
