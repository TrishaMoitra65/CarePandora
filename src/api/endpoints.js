import { request, requestList } from './client';
/**
 * One function per API in the document ("Care Pandora" API list).
 * The comment on each shows the document's number and server function name.
 * Spelling such as `subcription` / `incative` is the server's own — do not "fix" it.
 */
export const api = {
  // 1) state — GET
  states: () => requestList('state', 'GET'),
  // 2) getcity — POST(state). The server wants the state NAME, not the id.
  cities: (stateName) => requestList('getcity', 'POST', { state: stateName }),
  // 3) user_registration — POST
  register: (f) => request('user_registration', 'POST', { ...f, plan_through: f.plan_through ?? '' }),
  // 4) user_login — POST
  login: (p) => request('user_login', 'POST', p),
  // 5) user_login_otp_check — POST
  loginOtpCheck: (p) => request('user_login_otp_check', 'POST', p),
  // 6) get_plan — GET
  plans: () => requestList('get_plan', 'GET'),
  // 7) choose_duration_price — POST(plan_category_id)
  //    NOTE: currently fails on the server (SQL error "Unknown column plan_category_id").
  //    get_plan already returns half_yearly_price / annual_price, so the app does not use this.
  planPriceAndDuration: (plan_category_id) => request('choose_duration_price', 'POST', { plan_category_id }),
  // 8) forgot_password_send_otp — POST(phone)
  forgotPasswordSendOtp: (phone) => request('forgot_password_send_otp', 'POST', { phone }),
  // 9) change_forgot_password — POST
  changeForgotPassword: (p) => request('change_forgot_password', 'POST', p),
  // 10) get_slider — GET
  sliders: () => requestList('get_slider', 'GET'),
  // 11) plan_subscription — POST
  subscribePlan: (p) => request('plan_subscription', 'POST', p),
  // 12) subcription_user_registration — POST (multipart: aadhar_front, aadhar_back, image)
  addMember: (p) => request('subcription_user_registration', 'POST', p),
  // 13) view_plan_subscription_details — POST(user_id)
  viewPlanSubscriptionDetails: (user_id) => requestList('view_plan_subscription_details', 'POST', { user_id }),
  // 14) view_subscribed_member — POST(subcription_id, user_id)
  viewSubscribedMembers: (p) => requestList('view_subscribed_member', 'POST', p),
  // 15) subcription_user_reg_upd — POST (multipart)
  updateMember: (p) => request('subcription_user_reg_upd', 'POST', p),
  // 16) view_all_member — POST(user_id) — active and inactive
  viewAllMembers: (user_id) => requestList('view_all_member', 'POST', { user_id }),
  // 17) restore_member — POST(member_id, user_id, subcription_id) — add back to current plan
  restoreMember: (p) => request('restore_member', 'POST', p),
  // 18) view_doctor — GET
  doctors: () => requestList('view_doctor', 'GET'),
  // 19) member_incative — POST(member_id)
  deactivateMember: (member_id) => request('member_incative', 'POST', { member_id }),
  // 20) check_upgrade_plan — POST(user_id, choosed_plan_id)
  checkUpgradePlan: (p) => request('check_upgrade_plan', 'POST', p),
  // 21) member_inactive_all — POST(user_id)
  deactivateAllMembers: (user_id) => request('member_inactive_all', 'POST', { user_id }),
  // 22) subcription_user_idcard_upload — POST(member_id, card_image)
  uploadMemberIdCard: (p) => request('subcription_user_idcard_upload', 'POST', p),
  // 23) view_service_provider — POST(user_type)
  serviceProviders: (user_type) => requestList('view_service_provider', 'POST', { user_type }),
  // 24) common_search — POST(search)
  search: (search) => requestList('common_search', 'POST', { search }),
  // 25) user_reg_upd — POST(user_id + registration fields)
  updateUser: (p) => request('user_reg_upd', 'POST', p),
  // 26) user_image_update — POST(user_id, image) multipart
  updateUserImage: (p) => request('user_image_update', 'POST', p),
  // 27) user_logout — POST(user_id)
  logout: (user_id) => request('user_logout', 'POST', { user_id }),
  // 28) view_user_profile — POST(user_id)
  profile: (user_id) => request('view_user_profile', 'POST', { user_id }),
  // 29) cashfree — POST  (payment is skipped for now; wrapper kept for later)
  cashfreeCreateOrder: (p) => request('cashfree', 'POST', p),
  // 30) cashfree_verify_payment — POST(order_id)
  cashfreeVerify: (order_id) => request('cashfree_verify_payment', 'POST', { order_id }),
  // 31) view_transaction_details — POST(user_id)
  transactions: (user_id) => requestList('view_transaction_details', 'POST', { user_id }),
  // 32) get_customer_care_no — GET
  customerCare: () => request('get_customer_care_no', 'GET'),
  // 33) count_notification — POST(user_id)
  notificationCount: (user_id) => request('count_notification', 'POST', { user_id }),
  // 34) view_notification — POST(user_id, page, limit)
  notifications: (p) => requestList('view_notification', 'POST', p),
  // 35) read_notification — POST(user_id)
  readNotifications: (user_id) => request('read_notification', 'POST', { user_id }),
  // 36) delete_notification — POST(notification_id)
  deleteNotification: (notification_id) => request('delete_notification', 'POST', { notification_id }),
  // 37) restore_notification — POST(notification_id)
  restoreNotification: (notification_id) => request('restore_notification', 'POST', { notification_id }),
};
