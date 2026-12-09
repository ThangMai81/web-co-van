import type { Metadata } from "next";
import { SignIn } from "@/app/sign-in/SignInPage";

export const metadata: Metadata = {
  title: "Đăng nhập",
  robots: { index: false, follow: true },
};

export default function Page() {
  return <SignIn />;
}
