import type { Metadata } from "next";
import { MissionPage } from "./MissionPage";

export const metadata: Metadata = {
  alternates: { canonical: "/mission" },
  title: "Sứ mệnh",
  description:
    "Sứ mệnh của Sunshine Center: khai tâm mở lối, giúp mỗi người tìm lại chính mình và lan toả ánh sáng bên trong.",
};

export default function Page() {
  return <MissionPage />;
}
