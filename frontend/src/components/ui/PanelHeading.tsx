import type { ReactNode } from "react";

interface PanelHeadingProps {
  title: string;
  description?: string;
  /** Shown on the same row as the title, at the right (e.g. a search box). */
  action?: ReactNode;
  /** Extra classes for the description (e.g. a text colour). */
  descriptionClassName?: string;
}

/** Heading at the top of a section shown beside a side menu (department tabs, admission sections). */
export function PanelHeading({
  title,
  description,
  action,
  descriptionClassName = "",
}: PanelHeadingProps) {
  return (
    <div className="mb-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <h2 className="text-2xl sm:text-3xl">{title}</h2>
        {action}
      </div>
      {description && <p className={`mt-2 ${descriptionClassName}`}>{description}</p>}
    </div>
  );
}
