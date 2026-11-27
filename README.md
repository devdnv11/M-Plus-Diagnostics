# Mplus Diagnostics static website

This is a static HTML, CSS and vanilla JavaScript site. It has no backend, database, framework, build step, login or cart. Open `index.html` in a browser to preview it, or publish the folder on GitHub Pages.

> **Before publishing:** the contact details, prices, statistics, centres, team, testimonials, accreditation statements and sample articles in `data/content.js` are placeholders. Replace them with accurate information you are authorized to publish. The sample testimonials and team profiles are fictional. Have clinical, privacy and legal copy reviewed by qualified professionals.

## Edit site content

Open `data/content.js` in a text editor. The single `window.MPLUS_CONTENT` object contains the business details, phone/WhatsApp/email, opening hours, social links, stats, 40 sample tests, 10 sample packages, banners, FAQs, testimonials, articles, centres, team, Google Form URLs and disclaimer.

- **Text and contact details:** edit `business`, `about`, `trustPoints`, `quality`, `homeCollection`, `serviceAreas`, `downloadInstructions` and `disclaimer`. When changing a phone number, also update its dial-ready `phoneLink` and digits-only `whatsappLink` values.
- **Tests:** edit or add records in `tests`. Keep each `id` unique; detail links use it. Prices and strike-through prices are sample values in rupees.
- **Packages:** edit or add records in `packages`. Use a unique `id` and add test IDs to `testIds` to list package inclusions. Set `recommended: true` to show a package on the home page.
- **Banners and offers:** edit `bannerSlides` and `specialOffer`. Use existing image filenames or add your own assets.
- **Testimonials, FAQs, centres and articles:** edit the matching arrays. Keep blog `id` values aligned with the article page's `data-blog` attribute if adding a new standalone article page.
- **Colors:** edit the CSS custom properties at the very top of `assets/css/style.css`.

The shared navigation and footer are rendered once from `assets/js/main.js`; do not copy them into each HTML page. The page templates use the `data-page` attribute to choose their renderer.

## Replace logos and images

Replace assets with files of the same name to update them without changing page data. Use optimized, appropriately licensed images and meaningful alt text where applicable.

- Logos: `assets/logo/logo.png`, `assets/logo/logo-white.png`, and `assets/logo/favicon.png`.
- Banner art: `assets/images/banner-1.svg` through `banner-4.svg`.
- Test and package placeholders: `assets/images/test-placeholder.svg` and `package-executive.svg` (available for future card artwork).
- Blog art: `assets/images/blog-1.svg` through `blog-4.svg`.
- Team placeholders: `assets/images/doctor-1.svg` through `doctor-3.svg`.
- Certificate sample: `assets/images/certificate-placeholder.svg`.

The existing SVG files are original, replaceable placeholders. If you change an image filename, also update the related record in `data/content.js`. Keep files reasonably small for fast mobile loading.

## Google Forms appointment setup

1. Create a Google Form with these fields: **Full Name, Phone, Email, Age, Gender, Test/Package Required, Collection Type (Visit Center / Home Collection), Preferred Date, Preferred Time Slot, Address (for home collection), Notes**.
2. In Google Forms, open **Responses** and enable email notifications for new responses using the response menu. Use **Link to Sheets** to create or choose a spreadsheet for responses.
3. Use **Send → Embed HTML** and copy the iframe URL from its `src` attribute to `googleFormEmbedUrl` in `data/content.js`. Set `googleFormUrl` to the regular form URL for the “Open form in new tab” link.
4. To prefill the requested test/package, open the form's more menu and choose **Get pre-filled link**. Fill in the Test/Package Required field and create the link. Copy its `entry.########` number into `googleFormTestFieldEntryId` (enter only the numeric ID). The appointment page appends that value to the embedded form when opened with `book.html?test=Test%20Name`. Leave the ID blank to skip prefill.
5. To use a separate Google Form for the home-page callback strip, set `callbackFormUrl` in the content object. If it is blank, the form opens a WhatsApp message with the visitor's name and phone number. The WhatsApp action is a link, not a backend submission.
6. To connect a report portal or partner enquiry form, set `reportPortalUrl` or `business.partnerFormUrl` in `data/content.js`.

Google Forms is an external service. Review its privacy and data handling settings before collecting personal or health-related information.

## Add or edit tests and packages

Duplicate a test or package object in `data/content.js`, choose a unique URL-safe ID, and change the name, category, sample prices, report estimate and descriptive fields. Package `testIds` must match the IDs of tests already in the tests array. Existing listing, search and detail pages read these arrays automatically.

## Deploy on GitHub Pages

1. Put the complete project folder in a GitHub repository.
2. In the repository, open **Settings → Pages**.
3. Select deployment from the `main` branch and the repository root folder, then save.
4. Open the published Pages URL after deployment completes.

All local page, image, stylesheet and script links are relative, so deployment works from a repository subpath. Google Fonts, Maps, WhatsApp and Google Forms are optional external services and require an internet connection.

## Pages

`index.html`, `book.html`, `tests.html`, `packages.html`, `test-details.html`, `package-details.html`, `home-collection.html`, `locations.html`, `download-report.html`, `about.html`, `contact.html`, `faq.html`, `blogs.html`, `testimonials.html`, `terms.html`, `privacy.html`, `patient-consent.html`, and four sample blog articles.

**Medical disclaimer:** Test results should be interpreted by a qualified doctor.
