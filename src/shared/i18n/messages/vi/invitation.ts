import type { invitation as en } from "@/shared/i18n/messages/en/invitation";
import type { Messages } from "@/shared/i18n/messages/types";

export const invitation: Messages<typeof en> = {
  title: "Nhận lời mời",
  hint: "Đặt mật khẩu để hoàn tất.",
  existingHint: "Bạn đã có tài khoản. Chấp nhận để liên kết với ứng dụng này.",
  keepPassword: "Không bắt buộc: để trống nếu giữ mật khẩu cũ",
  invalidLink: "Link mời không đầy đủ. Hãy mở lại từ email.",
  email: "Email",
  password: "Mật khẩu",
  confirmPassword: "Nhập lại mật khẩu",
  submit: "Chấp nhận lời mời",
  done: "Đã chấp nhận lời mời, bạn có thể đăng nhập.",
  backToSignIn: "Quay lại đăng nhập",
  failed: "Link không đúng hoặc đã hết hạn. Hãy xin lời mời mới.",
  passwordLength: "Dùng từ 8 đến 200 ký tự",
  passwordMismatch: "Hai mật khẩu không khớp",
};
