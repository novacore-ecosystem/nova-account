import type { shell as en } from "@/shared/i18n/messages/en/shell";
import type { Messages } from "@/shared/i18n/messages/types";

export const shell: Messages<typeof en> = {
  appSwitcher: "Các ứng dụng NovaCore",
  searchPlaceholder: "Tìm hoặc chuyển nhanh đến…",
  toggleTheme: "Đổi giao diện sáng tối",
  lightTheme: "Chuyển sang giao diện sáng",
  darkTheme: "Chuyển sang giao diện tối",
  resetDemo: "Đặt lại dữ liệu mẫu",
  demoReset: "Đã đặt lại dữ liệu mẫu",
  demoReloading: "Đang tải lại không gian mẫu",
  signOut: "Đăng xuất",
  nav: {
    home: "Trang chủ",
    people: "Con người",
    members: "Thành viên",
    roles: "Vai trò và quyền",
    organization: "Tổ chức",
    tenant: "Gói và ứng dụng",
    security: "Bảo mật",
    audit: "Nhật ký kiểm tra",
    developer: "Nhà phát triển",
    details: "Chi tiết",
    new: "Tạo mới",
  },
};
