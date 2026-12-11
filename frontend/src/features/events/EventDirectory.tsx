import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FiChevronDown, FiSliders, FiX } from "react-icons/fi";
import { EventCard } from "@/components/cards";
import { BlurFade, WatchLinks } from "@/components/ui";
import { useSite } from "@/context/site-context";
import { useFormatters } from "@/hooks";
import { academicYearOf, cn, easeSmooth } from "@/lib";
import type { EventItem } from "@/types/home";
import type { Video } from "@/types/video";
import { EventFilterPanel } from "./EventFilterPanel";
import type { FacetGroup, FacetOption } from "./EventFilterPanel";
import {
  COLLEGE_WIDE,
  activeCount,
  categoriesOf,
  countBy,
  departmentOf,
  matches,
  noFilters,
  recentAcademicYears,
  sortEvents,
  sortOrders,
} from "./eventFilters";
import type { EventFilters, FilterGroupKey, SortOrder } from "./eventFilters";

/**
 * Every event, past and upcoming, as a grid of the home page's event cards, with a shop-style filter panel on the
 * left (see EventFilterPanel): a search box (title, description, venue, category, department and tags), then academic
 * year, department, category and date, each choice with its number of events. Above the cards: the number shown, the
 * sort order, and the choices in force as chips that remove themselves when clicked. On phones and tablets the panel
 * opens as a drawer from a "Filters" button. At the top left, Live and Videos open the Videos page (WatchLinks, as
 * beside the home page's "Our Events" title).
 */
export function EventDirectory({
  events,
  videos = [],
}: {
  events: EventItem[];
  videos?: Video[];
}) {
  // An event that has a video on the Videos page opens there (/videos/:id), not on the event's own page.
  const videoOf = new Map(videos.flatMap((video) => (video.eventId ? [[video.eventId, video.id] as const] : [])));
  const { date: formatDate } = useFormatters();
  const { navigation } = useSite();
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<EventFilters>(noFilters);
  const [order, setOrder] = useState<SortOrder>("upcoming");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const term = query.trim().toLowerCase();
  const shown = sortEvents(
    events.filter((event) => matches(event, filters, term)),
    order,
  );

  // Each group's choices, counted against the other groups' choices.
  const others = (skip: FilterGroupKey) =>
    events.filter((event) => matches(event, filters, term, skip));
  const facet = (
    values: string[],
    skip: FilterGroupKey,
    valueOf: (event: EventItem) => string | string[],
  ): FacetOption[] => {
    const counts = countBy(others(skip), valueOf);
    return values.map((value) => ({
      value,
      label: value,
      count: counts.get(value) ?? 0,
    }));
  };
  const unique = (values: string[]) => [...new Set(values)];

  // Every category and tag the events have (Seminar, Workshop, Conference, Science, ...), by name.
  const categories = facet(
    unique(events.flatMap(categoriesOf)).sort((a, b) => a.localeCompare(b)),
    "categories",
    categoriesOf,
  );
  // Always the current academic year and the four before it, with or without events.
  const years = facet(recentAcademicYears(), "year", (event) =>
    academicYearOf(event.date),
  );
  // Every department of the college, by stream as in the Academics menu, whether or not it has events yet; college-wide
  // events first, and last any department an event names that the menu does not list.
  const departmentCounts = countBy(others("departments"), departmentOf);
  const toOption = (name: string): FacetOption => ({
    value: name,
    label: name,
    count: departmentCounts.get(name) ?? 0,
  });
  const streamGroups = navigation.academicsPanel.departmentGroups.map(
    (group) => ({
      id: group.id,
      label: group.label,
      options: group.items.map((item) => toOption(item.label)),
    }),
  );
  const listed = new Set(
    streamGroups.flatMap((group) =>
      group.options.map((option) => option.value),
    ),
  );
  const unlisted = unique(events.map(departmentOf)).filter(
    (name) => name !== COLLEGE_WIDE && !listed.has(name),
  );
  const departments: FacetGroup[] = [
    { id: "college-wide", options: [toOption(COLLEGE_WIDE)] },
    ...streamGroups,
    ...(unlisted.length > 0
      ? [
          {
            id: "other",
            label: "Other",
            options: unlisted.sort().map(toOption),
          },
        ]
      : []),
  ];

  const active = activeCount(filters) + (term ? 1 : 0);
  const filtered = active > 0 || Boolean(term);
  const clearAll = () => {
    setFilters(noFilters);
    setQuery("");
  };

  // The choices in force, as chips above the cards.
  const dateLabel = [
    filters.from && `From ${formatDate(filters.from)}`,
    filters.to && `to ${formatDate(filters.to)}`,
  ]
    .filter(Boolean)
    .join(" ");
  const chips = [
    ...(term
      ? [
          {
            key: "search",
            label: `"${query.trim()}"`,
            onRemove: () => setQuery(""),
          },
        ]
      : []),
    ...(filters.year
      ? [
          {
            key: "year",
            label: `Academic year ${filters.year}`,
            onRemove: () => setFilters({ ...filters, year: "" }),
          },
        ]
      : []),
    ...filters.departments.map((value) => ({
      key: `d-${value}`,
      label: value,
      onRemove: () =>
        setFilters({
          ...filters,
          departments: filters.departments.filter((item) => item !== value),
        }),
    })),
    ...filters.categories.map((value) => ({
      key: `c-${value}`,
      label: value,
      onRemove: () =>
        setFilters({
          ...filters,
          categories: filters.categories.filter((item) => item !== value),
        }),
    })),
    ...(dateLabel
      ? [
          {
            key: "date",
            label: dateLabel,
            onRemove: () => setFilters({ ...filters, from: "", to: "" }),
          },
        ]
      : []),
  ];

  const panelProps = {
    query,
    onQueryChange: setQuery,
    filters,
    onChange: setFilters,
    onReset: clearAll,
    categories,
    years,
    departments,
    shown: shown.length,
    total: events.length,
  };

  if (events.length === 0) {
    return (
      <div className="rounded-2xl bg-surface px-6 py-12 text-center">
        <p>There are no events right now. Please check back soon.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-10">
      {/* Wide screens: the panel beside the cards, staying in view while the page scrolls. */}
      <aside aria-label="Event filters" className="hidden lg:block">
        <EventFilterPanel
          {...panelProps}
          className="sticky top-20 max-h-[calc(100vh-6rem)]"
        />
      </aside>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-expanded={drawerOpen}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-medium text-heading transition-colors hover:border-primary hover:text-primary lg:hidden"
          >
            <FiSliders aria-hidden />
            Filters
            {active > 0 && (
              <span className="rounded-full bg-primary px-1.5 py-0.5 text-[0.65rem] leading-none font-bold text-white">
                {active}
              </span>
            )}
          </button>

          {/* Top left: Live and Videos, which open the Videos page. */}
          <WatchLinks />

          <div className="ml-auto flex flex-wrap items-center gap-4">
            <p aria-live="polite" className="hidden text-sm sm:block">
              {filtered ? (
                <>
                  Showing{" "}
                  <span className="font-semibold text-heading">
                    {shown.length}
                  </span>{" "}
                  of {events.length}
                </>
              ) : (
                <>
                  <span className="font-semibold text-heading">
                    {events.length}
                  </span>{" "}
                  events
                </>
              )}
            </p>
            <div className="relative">
              <select
                value={order}
                onChange={(event) => setOrder(event.target.value as SortOrder)}
                aria-label="Sort events"
                className="h-11 cursor-pointer appearance-none rounded-full border border-line bg-white pr-10 pl-4 text-sm text-heading transition-colors focus:border-primary focus:outline-none"
              >
                {sortOrders.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <FiChevronDown
                aria-hidden
                className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-body"
              />
            </div>
          </div>
        </div>

        <>
          {/* The choices in force. */}
          {chips.length > 0 && (
            <ul
              aria-label="Active filters"
              className="mt-4 flex flex-wrap items-center gap-2"
            >
              {chips.map((chip) => (
                <li key={chip.key}>
                  <button
                    type="button"
                    onClick={chip.onRemove}
                    aria-label={`Remove filter: ${chip.label}`}
                    className="group inline-flex items-center gap-1.5 rounded-full bg-primary/8 py-1.5 pr-2 pl-3 text-xs font-medium text-primary ring-1 ring-primary/15 transition-colors hover:bg-primary hover:text-white"
                  >
                    {chip.label}
                    <FiX
                      aria-hidden
                      className="text-sm opacity-70 group-hover:opacity-100"
                    />
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={clearAll}
                  className="px-1 text-xs font-semibold text-body underline-offset-2 hover:text-primary hover:underline"
                >
                  Clear all
                </button>
              </li>
            </ul>
          )}

          {shown.length === 0 ? (
            <div className="mt-6 rounded-2xl bg-surface px-6 py-12 text-center">
              <p>No events match your filters.</p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
              >
                <FiX aria-hidden />
                Clear filters
              </button>
            </div>
          ) : (
            // relative: popLayout takes leaving cards out of the grid and places them against this list.
            <ul className="relative mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {shown.map((event, index) => (
                  <motion.li
                    key={event.id}
                    layout="position"
                    exit={{ opacity: 0, transition: { duration: 0.15 } }}
                    transition={{ duration: 0.4, ease: easeSmooth }}
                  >
                    {/* Cards in the same row of three start a little after each other. */}
                    <BlurFade delay={(index % 3) * 0.1} className="h-full">
                      <EventCard
                        event={
                          videoOf.has(event.id)
                            ? { ...event, href: `/videos/${videoOf.get(event.id)}` }
                            : event
                        }
                        tall
                      />
                    </BlurFade>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </>
      </div>

      <FilterDrawer
        open={drawerOpen}
        onClose={closeDrawer}
        shown={shown.length}
      >
        <EventFilterPanel
          {...panelProps}
          onClose={closeDrawer}
          className="h-full rounded-none shadow-none ring-0"
        />
      </FilterDrawer>
    </div>
  );
}

interface FilterDrawerProps {
  open: boolean;
  onClose: () => void;
  shown: number;
  children: ReactNode;
}

/**
 * Phones and tablets: the filter panel slides in from the left over a dimmed page, with a "Show N events" button at
 * the bottom. Like the mobile menu it stays mounted and is `invisible` while closed, so nothing in it can be focused.
 */
function FilterDrawer({ open, onClose, shown, children }: FilterDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Event filters"
      className={cn(
        "fixed inset-0 z-50 transition-[visibility] duration-500 motion-reduce:transition-none lg:hidden",
        open ? "visible" : "invisible",
      )}
    >
      <div
        className={cn(
          "absolute inset-0 bg-heading/50 transition-opacity duration-500 ease-smooth motion-reduce:transition-none",
          open ? "opacity-100" : "opacity-0",
        )}
        onClick={onClose}
      />
      <div
        className={cn(
          "absolute inset-y-0 left-0 flex w-full max-w-sm flex-col bg-white shadow-2xl transition-transform duration-500 ease-smooth motion-reduce:transition-none",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="min-h-0 flex-1">{children}</div>
        <div className="shrink-0 border-t border-line p-4">
          <button
            type="button"
            onClick={onClose}
            className="h-11 w-full rounded-full bg-linear-to-r from-primary to-secondary text-sm font-semibold text-white shadow-md shadow-primary/25 transition-opacity hover:opacity-90"
          >
            Show {shown} {shown === 1 ? "event" : "events"}
          </button>
        </div>
      </div>
    </div>
  );
}
