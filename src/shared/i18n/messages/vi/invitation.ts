import type { invitation as en } from "@/shared/i18n/messages/en/invitation";
import type { Messages } from "@/shared/i18n/messages/types";

export const invitation: Messages<typeof en> = {
  title: "Nhận lời mời",
  hint: "Nhập mã trong email mời và đặt mật khẩu.",
  email: "Email",
  code: "Mã mời",
  password: "Mật khẩu mới",
  confirmPassword: "Nhập lại mật khẩu",
  submit: "Đặt mật khẩu",
  done: "Đã đặt mật khẩu, bạn có thể đăng nhập.",
  backToSignIn: "Quay lại đăng nhập",
  failed: "Mã không đúng hoặc đã hết hạn. Kiểm tra lại email và tenant.",
  emailInvalid: "Nhập email được mời",
  codeRequired: "Nhập mã",
  passwordLength: "Dùng từ 8 đến 200 ký tự",
  passwordMismatch: "Hai mật khẩu không khớp",
};
