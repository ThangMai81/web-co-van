import { BookOpen, GraduationCap, MessageCircle, Phone } from "lucide-react";
import { ClosingPaths } from "@/components/ui/ClosingPaths";
import { contactHref, courseAskAbout } from "@/lib/contactHref";
import { telHref } from "@/lib/phone";

export function CourseClosingCTA({ courseTitle }: { courseTitle?: string } = {}) {
  return (
    <ClosingPaths
      id="course-closing-heading"
      icon={GraduationCap}
      shareTitle={courseTitle}
      title="Bước tiếp theo trên hành trình học"
      lead="Chưa chắc khóa nào hợp với mình? Chọn một cách bên dưới — đội ngũ Sunshine Center sẽ gợi ý cùng bạn."
      paths={[
        // Trang danh sách khóa học không có courseTitle: đừng mời khách "xem tất cả khóa học" khi họ đang ở đó.
        courseTitle
          ? {
              icon: GraduationCap,
              title: "Xem tất cả khóa học",
              desc: "Coach, chữa lành và các khóa dành riêng cho trẻ em.",
              href: "/courses",
            }
          : {
              icon: BookOpen,
              title: "Đọc chuyện học viên",
              desc: "Nghe chính học viên kể về những thay đổi sau khi học.",
              href: "/stories",
            },
        {
          icon: MessageCircle,
          title: "Gửi câu hỏi",
          desc: "Kể mong muốn của bạn, đội ngũ sẽ gợi ý khóa học phù hợp.",
          href: contactHref({ askAbout: courseAskAbout(courseTitle) }),
        },
        {
          icon: Phone,
          title: "Gọi 0935 626 186",
          desc: "Hỏi trực tiếp về lịch học, hình thức và cách đăng ký.",
          href: telHref("0935626186"),
          external: true,
        },
      ]}
    />
  );
}
