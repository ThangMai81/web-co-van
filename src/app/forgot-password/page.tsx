import type { Metadata } from "next";
import { ForgotPassword } from "@/components/auth/ForgotPassword";

export const metadata: Metadata = {
  title: "Quên mật khẩu",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <ForgotPassword />;
}
