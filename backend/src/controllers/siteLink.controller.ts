import type { Request, Response } from "express";
import type { Types } from "mongoose";
import { SiteLink } from "../models/SiteLink.js";

// The shapes the frontend uses (frontend/src/types/common.ts, navigation.ts and footer.ts)
interface LinkItem {
  label: string;
  href: string;
  newTab?: boolean;
}

interface NavItem {
  id: string;
  label: string;
  href?: string;
  newTab?: boolean;
  badge?: string;
  children?: NavItem[];
  searchable?: boolean;
  panel?: string;
  source?: string;
}

interface FooterColumn {
  id: string;
  title: string;
  links: LinkItem[];
}

interface SiteLinkDoc {
  _id: Types.ObjectId;
  menu?: string | null;
  parent?: Types.ObjectId | null;
  kind?: string | null;
  label?: string | null;
  linkType?: string | null;
  href?: string | null;
  icon?: string | null;
  description?: string | null;
  badge?: string | null;
  openInNewTab?: boolean | null;
  searchable?: boolean | null;
  panel?: string | null;
  source?: string | null;
}

// GET /api/site-links: every link list in one response, in the admin's order.
// Only switched-on items are sent; items inside a switched-off group are skipped.
const getSiteLinks = async (_req: Request, res: Response) => {
  const items = await SiteLink.find({ isActive: true }).sort({ order: 1, _id: 1 }).lean<SiteLinkDoc[]>();

  // Items by list and group, in order
  const groups = new Map<string, SiteLinkDoc[]>();
  for (const item of items) {
    const key = `${item.menu}:${item.parent?.toString() ?? ""}`;
    const list = groups.get(key);
    if (list) list.push(item);
    else groups.set(key, [item]);
  }
  const itemsIn = (menu: string, group?: SiteLinkDoc) => groups.get(`${menu}:${group?._id.toString() ?? ""}`) ?? [];

  const isLink = (item: SiteLinkDoc) => item.kind !== "group" && Boolean(item.href);
  // Links to other websites always open in a new tab.
  const opensNewTab = (item: SiteLinkDoc) => item.openInNewTab === true || item.linkType === "external";
  const newTab = (item: SiteLinkDoc) => (opensNewTab(item) ? { newTab: true } : {});
  const toLink = (item: SiteLinkDoc): LinkItem => ({ label: item.label ?? "", href: item.href ?? "", ...newTab(item) });
  const linksIn = (menu: string, group?: SiteLinkDoc) => itemsIn(menu, group).filter(isLink);

  // Nav bar: dropdowns hold links and further dropdowns. An empty dropdown is left out, unless the site fills it
  // (source: "departments").
  const toNavItem = (item: SiteLinkDoc): NavItem | null => {
    const node: NavItem = { id: item._id.toString(), label: item.label ?? "" };

    if (item.kind === "group") {
      const children = itemsIn("navbar", item)
        .map(toNavItem)
        .filter((child): child is NavItem => child !== null);

      if (item.source) node.source = item.source;
      else if (children.length === 0) return null;

      if (children.length) node.children = children;
      if (item.searchable) node.searchable = true;
      if (item.panel) node.panel = item.panel;
      return node;
    }

    if (!item.href) return null;
    node.href = item.href;
    if (opensNewTab(item)) node.newTab = true;
    if (item.badge) node.badge = item.badge;
    return node;
  };

  const footer: FooterColumn[] = itemsIn("footer")
    .filter((item) => item.kind === "group")
    .map((column) => ({ id: column._id.toString(), title: column.label ?? "", links: linksIn("footer", column).map(toLink) }))
    .filter((column) => column.links.length > 0);

  const headerButton = linksIn("header-button")[0];

  res.json({
    navbar: itemsIn("navbar")
      .map(toNavItem)
      .filter((item): item is NavItem => item !== null),
    topBar: linksIn("top-bar").map(toLink),
    // Same shape as QuickLink in frontend/src/types/navigation.ts
    quickLinks: linksIn("quick-links").map((item) => ({ id: item._id.toString(), icon: item.icon ?? "", ...toLink(item) })),
    headerButton: headerButton ? toLink(headerButton) : null,
    // Same shape as LoginOption in frontend/src/types/navigation.ts
    login: linksIn("login").map((item) => ({
      id: item._id.toString(),
      icon: item.icon ?? "",
      ...(item.description ? { description: item.description } : {}),
      ...toLink(item),
    })),
    academicsPanel: linksIn("academics-panel").map(toLink),
    footer,
    footerBottom: linksIn("footer-bottom").map(toLink),
  });
};

export default { getSiteLinks };
