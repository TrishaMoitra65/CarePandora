// The server returns every value as a string (MySQL rows) and the API document has no response samples,
// so these JSDoc typedefs only name the fields we saw in real replies. Everything is optional on purpose.
// Editors (VS Code) use them for hover help; nothing here runs.

/** @typedef {Record<string, any>} Rec */

/** @typedef {{ id: string, state: string, status?: string }} State */

/** getcity returns capitalised keys (a different table from `state`).
 * @typedef {{ id: string, State?: string, District?: string, City: string, Pincode?: string }} City */

/** @typedef {{ id: string, name?: string, email?: string, phone?: string, gender?: string, dob?: string,
 *   address?: string, state?: string, city?: string, pincode?: string, image?: string, user_type?: string } & Rec} User */

/** @typedef {{ id: string, plan_type_id?: string, plan_name: string, person_covered?: string,
 *   half_yearly_price?: string, annual_price?: string, discount?: string, service_area?: string,
 *   health_card?: string, description?: string, plan_type_name?: string } & Rec} Plan */

/** @typedef {{ id: string, image: string, type?: string }} Slide */

/** Doctor / medical shop / nursing home / diagnostic centre (same table).
 * @typedef {{ id: string, name: string, phone?: string, alt_phone?: string, email?: string, address?: string,
 *   state?: string, city?: string, pincode?: string, image?: string, user_type?: string,
 *   doctor_degree?: string | null, specialist?: string | null, exp?: string | null,
 *   experience?: Rec[], schedule?: Rec[] } & Rec} Provider */

/** @typedef {{ id: string, auto_gen_id?: string, user_name?: string, father_name?: string, phone?: string,
 *   alt_phone?: string, email?: string, gender?: string, dob?: string, address?: string, state?: string,
 *   city?: string, pincode?: string, image?: string, aadhar_front?: string, aadhar_back?: string,
 *   card_image?: string | null, status?: string } & Rec} Member */

/** One plan purchase. plan_duration is in DAYS.
 * @typedef {{ id: string, plan_id?: string, plan_name?: string, person_covered?: string, plan_duration?: string,
 *   plan_purchase_date?: string, plan_expire_date?: string, progress_day?: string, status?: string } & Rec} Subscription */

/** @typedef {{ id: string, title?: string, message?: string } & Rec} AppNotification */

/** @typedef {'doctor' | 'medical_shop' | 'nursing_home' | 'diagnostic_center'} UserType */

/** Fields shared by registration and profile update.
 * @typedef {{ name: string, email: string, phone: string, gender: string, dob: string, address: string,
 *   state: string, city: string, pincode: string }} UserFields */

/** Fields shared by member add / member update.
 * @typedef {{ user_name: string, father_name: string, phone: string, alt_phone: string, email: string,
 *   gender: string, dob: string, address: string, state: string, city: string, pincode: string }} MemberFields */

/** A file picked on the device, ready to upload as multipart.
 * @typedef {{ uri: string, name: string, type: string }} UploadFile */

export {};
