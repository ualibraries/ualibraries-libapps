export const proxyList = [
  {
    prefix: "/db",
    target: "https://libguides.library.arizona.edu/az/databases",
  },
  {
    prefix: "/lg-home",
    target: "https://libguides.library.arizona.edu/library-guides?bs5=1",
  },
  {
    prefix: "/lg-subject-asian",
    target: "https://libguides.library.arizona.edu/asian_studies?bs5=1",
  },
  {
    prefix: "/lg-guide-learn-tutorials",
    target: "https://libguides.library.arizona.edu/learn-tutorials?bs5=1",
  },
  {
    prefix: "/lg-guide-art",
    target: "https://libguides.library.arizona.edu/art?bs5=1",
  },
  {
    prefix: "/lg-guide-faq",
    target: "https://libguides.library.arizona.edu/faq?bs5=1",
  },
  {
    prefix: "/lg-guide-lar",
    target: "https://libguides.library.arizona.edu/lar496a?bs5=1",
  },
  {
    prefix: "/lg-guide-arc",
    target: "https://libguides.library.arizona.edu/arc101/articles?bs5=1",
  },
  {
    prefix: "/lg-guide-spring-share-redesign",
    target: "https://libguides.library.arizona.edu/design-reference?bs5=1",
  },
  {
    prefix: "/lg-guide-tps",
    target: "https://libguides.library.arizona.edu/tps/home?bs5=1",
  },
  {
    prefix: "/lg-guide-tps-multilingual",
    target: "https://libguides.library.arizona.edu/tps/multilingual-education?bs5=1",
  },
  {
    prefix: "/lg-guide-tps-search",
    target: "https://libguides.library.arizona.edu/tps/search?bs5=1",
  },
  {
    prefix: "/lg-guide-er",
    target: "https://libguides.library.arizona.edu/er.php?b=t&bs5=1",
  },
  {
    prefix: "/lg-guide-prf",
    target: "https://libguides.library.arizona.edu/prf.php?bs5=1",
  },
// Example of individual staff profile
  {
    prefix: "/lg-guide-prf-indv",
    target: "https://libguides.library.arizona.edu/prf.php?id=599ff1a1-7cdb-11ed-9922-0ad758b798c3&bs5=1",
  },
  // Both entries point at srch.php. Adding default_lg=1 scopes the search to
  // LibGuides, which renders the results list and its facet sidebar; without it
  // srch.php renders the search landing page, listing each source separately.
  {
    prefix: "/lg-search-with-filters",
    target: "https://libguides.library.arizona.edu/srch.php?default_lg=1&bs5=1",
  },
  {
    prefix: "/lg-search-home",
    target: "https://libguides.library.arizona.edu/srch.php?bs5=1",
  },
];
