import type { Metadata } from "next";
import { preload } from "react-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { SignIn } from "@/app/sign-in/SignInPage";

const GOOGLE_GSI_SCRIPT = "https://accounts.google.com/gsi/client";

export const metadata: Metadata = {
  title: "Đăng nhập",
  robots: { index: false, follow: true },
};

export default function Page() {
  // Script đăng nhập Google chỉ tải ở trang này (trước đây tải trên mọi trang qua layout gốc).
  // preload: khi mở thẳng /sign-in, trình duyệt bắt đầu tải script ngay từ HTML thay vì chờ React chạy xong.
  preload(GOOGLE_GSI_SCRIPT, { as: "script" });
  return (
    <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID as string}>
      <SignIn />
    </GoogleOAuthProvider>
  );
}
