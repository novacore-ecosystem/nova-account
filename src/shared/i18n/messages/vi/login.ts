import type { login as en } from "@/shared/i18n/messages/en/login";
import type { Messages } from "@/shared/i18n/messages/types";

export const login: Messages<typeof en> = {
  headline: "Một tài khoản cho mọi ứng dụng NovaCore.",
  intro: "Quản lý nhóm, vai trò, gói và bảo mật tại một nơi.",
  workspace: "Không gian NovaCore",
  signIn: "Đăng nhập",
  signInHint: "Dùng tài khoản NovaCore để mở không gian làm việc.",
  tenant: "Tenant",
  tenantRequired: "Hãy chọn tenant của bạn trước",
  username: "Tên đăng nhập",
  password: "Mật khẩu",
  devAccounts: "Tài khoản phát triển (đăng nhập giả lập, mật khẩu bất kỳ)",
  usernameRequired: "Nhập tên đăng nhập",
  passwordRequired: "Nhập mật khẩu",
  haveInvitation: "Tôi có mã mời",
};
