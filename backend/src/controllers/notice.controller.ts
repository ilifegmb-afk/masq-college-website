import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { Request, Response } from "express";
import { isValidObjectId } from "mongoose";
import type { Types } from "mongoose";
import { Announcement } from "../models/Announcement.js";
import { Noticeboard } from "../models/Noticeboard.js";

const TIME_ZONE = "Asia/Kolkata";
/** A notice shows the "New" badge for this long after it was posted in the admin. */
const NEW_FOR_MS = 7 * 24 * 60 * 60 * 1000;

interface StoredDocument {
  _id: Types.ObjectId;
  description?: string | null;
  expiryDate?: Date | null;
  document?: string | null;
  documentName?: string | null;
  coverImage?: string | null;
  createdAt?: Date | null;
}

interface AnnouncementDoc extends StoredDocument {
  announcementName?: string | null;
  announcementDate?: Date | null;
}

interface NoticeDoc extends StoredDocument {
  category?: string | null;
  noticeName?: string | null;
  noticeDate?: Date | null;
}

/** An announcement or a notice, whichever list it comes from. */
interface Entry extends StoredDocument {
  title: string;
  date?: Date | null | undefined;
  /** The noticeboard's group, e.g. "students"; announcements have none. */
  category?: string | null | undefined;
}

const fromAnnouncement = (doc: AnnouncementDoc): Entry => ({
  ...doc,
  title: doc.announcementName?.trim() ?? "",
  date: doc.announcementDate,
});

const fromNotice = (doc: NoticeDoc): Entry => ({ ...doc, title: doc.noticeName?.trim() ?? "", date: doc.noticeDate });

// Only the fields the website uses: older announcements still hold a category from before the admin dropped it.
const ANNOUNCEMENT_FIELDS = "announcementName description announcementDate document documentName coverImage createdAt";
const NOTICE_FIELDS = "category noticeName description noticeDate document documentName coverImage createdAt";

/** The file's kind by its extension, as the website's AttachmentType. */
const ATTACHMENT_TYPES: Record<string, string> = {
  ".pdf": "pdf",
  ".doc": "doc",
  ".docx": "doc",
  ".xls": "sheet",
  ".xlsx": "sheet",
  ".csv": "sheet",
  ".jpg": "image",
  ".jpeg": "image",
  ".png": "image",
  ".webp": "image",
};

/** A stored file's path on the admin server, only when it is one of the admin's uploads. */
const uploadPath = (stored?: string | null) => {
  const file = stored?.trim();
  return file?.startsWith("/uploads/") ? file : null;
};

const documentPath = (entry: Entry) => uploadPath(entry.document);

/** The name the file is saved under: its original name, with the stored file's extension. */
const fileNameOf = (entry: Entry, document: string) => {
  const extension = path.extname(document).toLowerCase();
  const name = entry.documentName?.trim() || entry.title || "document";
  return path.extname(name).toLowerCase() === extension ? name : `${name}${extension}`;
};

// Same shape as Notice in frontend/src/types/common.ts. The frontend adds each document's download link.
const toNotice = (entry: Entry) => {
  const document = documentPath(entry);
  const cover = uploadPath(entry.coverImage);
  const description = entry.description?.trim();
  const posted = entry.createdAt?.getTime() ?? 0;

  return {
    id: entry._id.toString(),
    title: entry.title,
    date: (entry.date ?? entry.createdAt ?? new Date()).toLocaleDateString("en-CA", { timeZone: TIME_ZONE }), // 2026-12-10
    ...(Date.now() - posted < NEW_FOR_MS ? { isNew: true } : {}),
    // The lists show the cover in place of the date tile; without one, the date tile as before.
    ...(cover ? { imageUrl: `${process.env.ADMIN_URL}${cover}` } : {}),
    ...(description ? { description } : {}),
    ...(entry.category ? { groups: [entry.category] } : {}),
    ...(document
      ? {
          attachments: [
            {
              id: "document",
              name: fileNameOf(entry, document),
              url: `${process.env.ADMIN_URL}${document}`,
              type: ATTACHMENT_TYPES[path.extname(document).toLowerCase()] ?? "other",
            },
          ],
        }
      : {}),
  };
};

/** Switched on, ticked "Show on home page", and not past its expiry date (none means it never expires). */
const onHomePage = () => ({
  isActive: true,
  showOnHomePage: true,
  $or: [{ expiryDate: null }, { expiryDate: { $gte: new Date() } }],
});

/** A search longer than this is cut short. */
const MAX_SEARCH_LENGTH = 100;

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Announcements whose title, description or file name contain the text, in any case. */
const announcementMatches = (search: string) => {
  const pattern = { $regex: escapeRegex(search), $options: "i" };
  return { $or: [{ announcementName: pattern }, { description: pattern }, { documentName: pattern }] };
};

const findAnnouncements = async (filter: object) => {
  const docs = await Announcement.find(filter).select(ANNOUNCEMENT_FIELDS).sort({ announcementDate: -1, _id: -1 }).lean<AnnouncementDoc[]>();
  return docs.map((doc) => toNotice(fromAnnouncement(doc)));
};

const findNotices = async (filter: object) => {
  const docs = await Noticeboard.find(filter).select(NOTICE_FIELDS).sort({ noticeDate: -1, _id: -1 }).lean<NoticeDoc[]>();
  return docs.map((doc) => toNotice(fromNotice(doc)));
};

// GET /api/notices/home: the home page's two lists, newest first.
const getHomeNotices = async (_req: Request, res: Response) => {
  const [announcements, noticeboard] = await Promise.all([findAnnouncements(onHomePage()), findNotices(onHomePage())]);
  res.json({ announcements, noticeboard });
};

// GET /api/notices/announcements: every switched-on announcement, expired ones too, for the Announcements page.
// ?search=fees: only those whose title, description or file name contain it (the search boxes ask as you type).
// ?home=true: only the home page's (see onHomePage), for the home noticeboard's search box.
const getAnnouncements = async (req: Request, res: Response) => {
  const { search, home } = req.query;
  const text = typeof search === "string" ? search.trim().slice(0, MAX_SEARCH_LENGTH) : "";
  const filter = {
    ...(home === "true" ? onHomePage() : { isActive: true }),
    // In $and, so it does not replace onHomePage's own $or
    ...(text ? { $and: [announcementMatches(text)] } : {}),
  };
  res.json({ items: await findAnnouncements(filter) });
};

// GET /api/notices/noticeboard: every switched-on notice, expired ones too, for the Noticeboard page.
const getNoticeboard = async (_req: Request, res: Response) => {
  res.json({ items: await findNotices({ isActive: true }) });
};

/**
 * Sends the entry's document as a download, saved under its original name. The file is on the admin server, another
 * origin, where a link cannot make the browser save it rather than open it; this answer can.
 */
const sendDocument = async (entry: Entry | null, res: Response) => {
  const document = entry && documentPath(entry);
  if (!entry || !document) {
    res.status(404).json({ message: "Document not found" });
    return;
  }

  const file = await fetch(`${process.env.ADMIN_URL}${document}`);
  if (!file.ok || !file.body) {
    res.status(404).json({ message: "Document not found" });
    return;
  }

  res.attachment(fileNameOf(entry, document));
  const length = file.headers.get("content-length");
  if (length) res.setHeader("Content-Length", length);
  await pipeline(Readable.fromWeb(file.body), res);
};

// GET /api/notices/announcements/:id/document
const downloadAnnouncement = async (req: Request<{ id: string }>, res: Response) => {
  const { id } = req.params;
  const doc = isValidObjectId(id) ? await Announcement.findOne({ _id: id, isActive: true }).select(ANNOUNCEMENT_FIELDS).lean<AnnouncementDoc>() : null;
  await sendDocument(doc && fromAnnouncement(doc), res);
};

// GET /api/notices/noticeboard/:id/document
const downloadNotice = async (req: Request<{ id: string }>, res: Response) => {
  const { id } = req.params;
  const doc = isValidObjectId(id) ? await Noticeboard.findOne({ _id: id, isActive: true }).select(NOTICE_FIELDS).lean<NoticeDoc>() : null;
  await sendDocument(doc && fromNotice(doc), res);
};

export default { getHomeNotices, getAnnouncements, getNoticeboard, downloadAnnouncement, downloadNotice };
