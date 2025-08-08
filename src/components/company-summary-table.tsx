"use client";

import React from "react";

type Nullable<T> = T | null | undefined;

interface CompanyInfo {
  name?: string;
  website?: string;
  sector?: string;
  industry?: string;
  hq?: string;
  founded_year?: string | number;
  type?: string;
  employees?: string | number;
  ticker?: string;
  market_cap?: number | string | null;
  annual_revenue?: number | string | null;
  linkedin_url?: string;
  twitter_url?: string;
  tagline?: string;
}

interface TextWithSource {
  text?: string;
  source?: string;
}

interface CompetitorItem {
  name?: string;
  note?: Nullable<string>;
  source?: string;
}

interface NewsItem {
  title?: string;
  url?: string;
  date?: string;
  source?: string;
}

interface CompanySummaryData {
  company?: CompanyInfo;
  founders_leadership?: {
    people?: TextWithSource[];
    sources?: string[];
  };
  competitors?: {
    list?: CompetitorItem[];
    sources?: string[];
  };
  funding?: {
    total_estimated_usd_millions?: Nullable<number | string>;
    last_round?: Nullable<string>;
    rounds?: TextWithSource[];
    investors?: TextWithSource[];
    sources?: string[];
  };
  web_traffic?: {
    summary?: string;
    trend_snippets?: string[];
    sources?: string[];
  };
  news?: {
    items?: NewsItem[];
    sources?: string[];
  };
}

function normalizeNumber(value: unknown): number | undefined {
  if (typeof value === "number" && isFinite(value)) return value;
  if (typeof value === "string") {
    const cleaned = value.replace(/[^0-9.-]/g, "");
    const n = Number(cleaned);
    if (isFinite(n)) return n;
  }
  return undefined;
}

function formatCurrencyShort(value: unknown): string | undefined {
  const n = normalizeNumber(value);
  if (n === undefined) return undefined;
  const abs = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  if (abs >= 1_000_000_000_000)
    return `${sign}$${(abs / 1_000_000_000_000).toFixed(2)}T`;
  if (abs >= 1_000_000_000)
    return `${sign}$${(abs / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
  return `${sign}$${abs.toLocaleString()}`;
}

function ExternalLink({
  href,
  children,
}: {
  href?: string;
  children: React.ReactNode;
}) {
  if (!href) return <span>{children}</span>;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-blue-400 underline hover:text-blue-300"
    >
      {children}
    </a>
  );
}

function TableRow({
  label,
  value,
}: {
  label: string;
  value?: React.ReactNode;
}) {
  if (value === undefined || value === null || value === "") return null;
  return (
    <tr className="border-b border-white/10">
      <td className="px-3 py-2 text-sm font-medium whitespace-nowrap text-white/80">
        {label}
      </td>
      <td className="px-3 py-2 text-sm text-white/90">{value}</td>
    </tr>
  );
}

export function CompanySummaryTable({ data }: { data: CompanySummaryData }) {
  const company = data.company ?? {};
  const foundersLeadership = data.founders_leadership;
  const competitors = data.competitors;
  const funding = data.funding;
  const webTraffic = data.web_traffic;
  const news = data.news;

  return (
    <div className="mt-3 space-y-6">
      {/* Company Overview */}
      <section className="rounded-md border border-white/10 bg-white/5">
        <div className="border-b border-white/10 px-3 py-2">
          <h3 className="text-sm font-semibold text-white">Company</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full table-auto text-left">
            <tbody>
              <TableRow label="Name" value={company.name} />
              <TableRow
                label="Website"
                value={
                  <ExternalLink href={company.website}>
                    {company.website}
                  </ExternalLink>
                }
              />
              <TableRow label="Sector" value={company.sector} />
              <TableRow label="Industry" value={company.industry} />
              <TableRow label="Headquarters" value={company.hq} />
              <TableRow label="Founded" value={company.founded_year} />
              <TableRow label="Type" value={company.type} />
              <TableRow label="Employees" value={company.employees} />
              <TableRow label="Ticker" value={company.ticker} />
              <TableRow
                label="Market Cap"
                value={formatCurrencyShort(company.market_cap)}
              />
              <TableRow
                label="Annual Revenue"
                value={formatCurrencyShort(company.annual_revenue)}
              />
              <TableRow
                label="LinkedIn"
                value={
                  <ExternalLink href={company.linkedin_url}>
                    {company.linkedin_url}
                  </ExternalLink>
                }
              />
              <TableRow
                label="Twitter/X"
                value={
                  <ExternalLink href={company.twitter_url}>
                    {company.twitter_url}
                  </ExternalLink>
                }
              />
              <TableRow label="Tagline" value={company.tagline} />
            </tbody>
          </table>
        </div>
      </section>

      {/* Founders & Leadership */}
      {foundersLeadership?.people && foundersLeadership.people.length > 0 && (
        <section className="rounded-md border border-white/10 bg-white/5">
          <div className="border-b border-white/10 px-3 py-2">
            <h3 className="text-sm font-semibold text-white">
              Founders & Leadership
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full table-auto text-left">
              <thead>
                <tr className="text-left text-xs tracking-wide text-white/60 uppercase">
                  <th className="px-3 py-2">Person</th>
                  <th className="px-3 py-2">Source</th>
                </tr>
              </thead>
              <tbody>
                {foundersLeadership.people.map((p, i) => (
                  <tr key={i} className="border-t border-white/10">
                    <td className="px-3 py-2 text-sm text-white/90">
                      {p.text}
                    </td>
                    <td className="px-3 py-2 text-sm text-white/90">
                      <ExternalLink href={p.source}>{p.source}</ExternalLink>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Competitors */}
      {competitors?.list && competitors.list.length > 0 && (
        <section className="rounded-md border border-white/10 bg-white/5">
          <div className="border-b border-white/10 px-3 py-2">
            <h3 className="text-sm font-semibold text-white">Competitors</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full table-auto text-left">
              <thead>
                <tr className="text-left text-xs tracking-wide text-white/60 uppercase">
                  <th className="px-3 py-2">Name</th>
                  <th className="px-3 py-2">Note</th>
                  <th className="px-3 py-2">Source</th>
                </tr>
              </thead>
              <tbody>
                {competitors.list.map((c, i) => (
                  <tr key={i} className="border-t border-white/10">
                    <td className="px-3 py-2 text-sm text-white/90">
                      {c.name}
                    </td>
                    <td className="px-3 py-2 text-sm text-white/90">
                      {c.note ?? ""}
                    </td>
                    <td className="px-3 py-2 text-sm text-white/90">
                      <ExternalLink href={c.source}>{c.source}</ExternalLink>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Funding */}
      {(funding?.total_estimated_usd_millions !== undefined ||
        funding?.last_round ||
        (funding?.rounds && funding.rounds.length > 0) ||
        (funding?.investors && funding.investors.length > 0)) && (
        <section className="rounded-md border border-white/10 bg-white/5">
          <div className="border-b border-white/10 px-3 py-2">
            <h3 className="text-sm font-semibold text-white">Funding</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full table-auto text-left">
              <tbody>
                <TableRow
                  label="Total Estimated"
                  value={(() => {
                    const n = normalizeNumber(
                      funding?.total_estimated_usd_millions,
                    );
                    return n !== undefined
                      ? `$${n.toLocaleString()}M`
                      : undefined;
                  })()}
                />
                <TableRow
                  label="Last Round"
                  value={funding?.last_round ?? undefined}
                />
              </tbody>
            </table>
          </div>

          {funding?.rounds && funding.rounds.length > 0 && (
            <div className="mt-2 overflow-x-auto px-1">
              <table className="w-full table-auto text-left">
                <thead>
                  <tr className="text-left text-xs tracking-wide text-white/60 uppercase">
                    <th className="px-3 py-2">Rounds</th>
                    <th className="px-3 py-2">Source</th>
                  </tr>
                </thead>
                <tbody>
                  {funding.rounds.map((r, i) => (
                    <tr key={i} className="border-t border-white/10">
                      <td className="px-3 py-2 text-sm text-white/90">
                        {r.text}
                      </td>
                      <td className="px-3 py-2 text-sm text-white/90">
                        <ExternalLink href={r.source}>{r.source}</ExternalLink>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {funding?.investors && funding.investors.length > 0 && (
            <div className="mt-2 overflow-x-auto px-1">
              <table className="w-full table-auto text-left">
                <thead>
                  <tr className="text-left text-xs tracking-wide text-white/60 uppercase">
                    <th className="px-3 py-2">Investors</th>
                    <th className="px-3 py-2">Source</th>
                  </tr>
                </thead>
                <tbody>
                  {funding.investors.map((inv, i) => (
                    <tr key={i} className="border-t border-white/10">
                      <td className="px-3 py-2 text-sm text-white/90">
                        {inv.text}
                      </td>
                      <td className="px-3 py-2 text-sm text-white/90">
                        <ExternalLink href={inv.source}>
                          {inv.source}
                        </ExternalLink>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Web Traffic */}
      {(webTraffic?.summary ||
        (webTraffic?.sources && webTraffic.sources.length > 0)) && (
        <section className="rounded-md border border-white/10 bg-white/5">
          <div className="border-b border-white/10 px-3 py-2">
            <h3 className="text-sm font-semibold text-white">Web Traffic</h3>
          </div>
          <div className="p-3 text-sm text-white/90">
            {webTraffic?.summary && (
              <p className="mb-2">{webTraffic.summary}</p>
            )}
            {webTraffic?.sources && webTraffic.sources.length > 0 && (
              <div className="text-xs text-white/70">
                Sources:{" "}
                {webTraffic.sources.map((s, i) => (
                  <span key={i} className="mr-2">
                    <ExternalLink href={s}>{s}</ExternalLink>
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* News */}
      {news?.items && news.items.length > 0 && (
        <section className="rounded-md border border-white/10 bg-white/5">
          <div className="border-b border-white/10 px-3 py-2">
            <h3 className="text-sm font-semibold text-white">Recent News</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full table-auto text-left">
              <thead>
                <tr className="text-left text-xs tracking-wide text-white/60 uppercase">
                  <th className="px-3 py-2">Title</th>
                  <th className="px-3 py-2">Source</th>
                  <th className="px-3 py-2">Date</th>
                </tr>
              </thead>
              <tbody>
                {news.items.map((n, i) => (
                  <tr key={i} className="border-t border-white/10">
                    <td className="px-3 py-2 text-sm text-white/90">
                      <ExternalLink href={n.url}>{n.title}</ExternalLink>
                    </td>
                    <td className="px-3 py-2 text-sm text-white/90">
                      {n.source}
                    </td>
                    <td className="px-3 py-2 text-sm text-white/90">
                      {n.date}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

export default CompanySummaryTable;
