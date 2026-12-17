# SEO, AEO and GEO checklist

## Per page (enforced in code)
- [x] One H1, descriptive title (brand added by the title template), meta description under 160 characters
- [x] Canonical URL with trailing slash, matching the existing WordPress URLs
- [x] Open Graph and Twitter metadata, default OG image generated at build
- [x] BreadcrumbList JSON-LD on inner pages
- [x] Service pages: Service + FAQPage JSON-LD; home: FAQPage; posts: Article

## Site-wide
- [x] Person, ProfessionalService and WebSite JSON-LD with `sameAs` profiles
- [x] `sitemap.xml`, `robots.txt`, `llms.txt`
- [x] Server-rendered HTML, system-free fonts self-hosted, no layout shift from fonts
- [x] Same name, email, phone and city everywhere (one `siteDefaults` object, overridable in admin)

## Before launch
- [ ] Confirm every number in docs/content-guide.md
- [ ] Replace the monogram with a real portrait at `apps/web/public/images/siam-samin.jpg`
- [ ] Add the existing blog article in /admin/posts with its original slug
- [ ] Deploy to staging and re-run Lighthouse on mobile (a local run of the production build scored 97 performance, 100 accessibility, 100 best practices, 100 SEO on home, about, a service page and contact; real hosting will differ)
- [ ] Run the SEO/GEO/AEO audit skill against staging and fix findings
- [ ] Add a cookie consent banner if EU/UK visitors are in scope, before enabling GA4
- [ ] Switch DNS, check redirects from docs/redirects.csv, submit the sitemap in Search Console
- [ ] Watch Search Console coverage and 404s daily for two weeks
