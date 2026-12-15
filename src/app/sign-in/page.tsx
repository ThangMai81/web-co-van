import type { Metadata } from "next";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { SignIn } from "@/app/sign-in/SignInPage";

export const metadata: Metadata = {
  title: "Đăng nhập",
  robots: { index: false, follow: true },
};

export default function Page() {
  // Script đăng nhập Google chỉ tải ở trang này (trước đây tải trên mọi trang qua layout gốc).
  // Không dùng preload(): gợi ý preload nằm trong dữ liệu trang mà Next prefetch từ nút "Đăng nhập" ở header,
  // nên mọi trang có nút đó vẫn tải ngầm script 107 KB (đã đo trên prod).
  return (
    <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID as string}>
      <SignIn />
    </GoogleOAuthProvider>
  );
}
