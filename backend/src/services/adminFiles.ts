/** A file the admin uploaded (an /uploads/... path on the admin server), as a full address; nothing when there is none. */
export const uploadUrl = (stored?: string | null) => {
  const file = stored?.trim();
  return file?.startsWith("/uploads/") ? `${process.env.ADMIN_URL}${file}` : undefined;
};
