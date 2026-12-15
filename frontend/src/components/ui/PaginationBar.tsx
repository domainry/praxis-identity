import { ChevronLeft, ChevronRight } from "lucide-react";
import React from "react";
import type { Translator } from "../../i18n";
import { Button, Select, SelectOption } from "./index";

export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;
export type PageSizeOption = (typeof PAGE_SIZE_OPTIONS)[number];
export const DEFAULT_PAGE_SIZE: PageSizeOption = 20;

export interface PaginationBarProps {
  page: number;
  pageSize: number;
  itemCount: number;
  total?: number;
  hasPrevious: boolean;
  hasNext: boolean;
  loading?: boolean;
  i18n: Translator;
  pageSizeOptions?: readonly number[];
  onPrevious(): void;
  onNext(): void;
  onPageSizeChange(nextSize: PageSizeOption): void;
}

export function PaginationBar({
  page,
  pageSize,
  itemCount,
  total,
  hasPrevious,
  hasNext,
  loading = false,
  i18n,
  pageSizeOptions = PAGE_SIZE_OPTIONS,
  onPrevious,
  onNext,
  onPageSizeChange,
}: PaginationBarProps) {
  if (itemCount === 0 && page <= 1) return null;

  const safePage = Math.max(1, page);
  const summary =
    total !== undefined
      ? i18n.text("pageCountTotalSummary", { count: itemCount, total, page: safePage })
      : i18n.text("pageCountSummary", { count: itemCount, page: safePage });
  const pageLabel = i18n.text("pageNumber", { page: safePage });

  return (
    <footer className="pi-pagination">
      <span className="pi-pagination-summary">{summary}</span>
      <div className="pi-pagination-controls">
        <label className="pi-pagination-size">
          <span>{i18n.text("rowsPerPage")}</span>
          <Select
            aria-label={i18n.text("rowsPerPage")}
            className="pi-pagination-select"
            value={String(pageSize)}
            disabled={loading}
            onChange={(event) => {
              const next = Number(event.target.value) as PageSizeOption;
              if (Number.isFinite(next) && next > 0) onPageSizeChange(next);
            }}
          >
            {pageSizeOptions.map((size) => (
              <SelectOption key={size} value={String(size)}>
                {String(size)}
              </SelectOption>
            ))}
          </Select>
        </label>
        <div className="pi-pagination-nav">
          <Button type="button" variant="ghost" disabled={loading || !hasPrevious} onClick={onPrevious}>
            <ChevronLeft aria-hidden="true" size={16} />
            {i18n.text("previousPage")}
          </Button>
          <span className="pi-pagination-page">{pageLabel}</span>
          <Button type="button" variant="ghost" disabled={loading || !hasNext} onClick={onNext}>
            {i18n.text("nextPage")}
            <ChevronRight aria-hidden="true" size={16} />
          </Button>
        </div>
      </div>
    </footer>
  );
}
