/* Mplus Diagnostics site renderer.
   Edit copy and records in data/content.js; edit layout and colors in style.css. */
(function () {
  "use strict";

  const data = window.MPLUS_CONTENT;
  const page = document.body.dataset.page || "home";

  if (!data) {
    document.body.innerHTML = "<main><h1>Site content could not be loaded</h1><p>Check that data/content.js loads before assets/js/main.js.</p></main>";
    return;
  }

  const escapeHTML = (value) => String(value == null ? "" : value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
  const money = (value) => `₹${Number(value).toLocaleString("en-IN")}`;
  const phoneHref = `tel:${data.business.phoneLink}`;
  const whatsappHref = (message) => `https://wa.me/${data.business.whatsappLink}?text=${encodeURIComponent(message || "Hello, I would like to know more about diagnostic services.")}`;
  const mapsHref = (query) => `https://maps.google.com/?q=${encodeURIComponent(query)}`;
  const percentOff = (price, strike) => strike > price ? Math.round((1 - price / strike) * 100) : 0;
  const heading = (eyebrow, title, copy) => `<div class="section-heading"><span class="eyebrow">${escapeHTML(eyebrow)}</span><h2>${escapeHTML(title)}</h2>${copy ? `<p>${escapeHTML(copy)}</p>` : ""}</div>`;
  const pageLink = (href, label, cls = "button") => `<a class="${cls}" href="${href}">${escapeHTML(label)}</a>`;
  const testBookURL = (test) => `book.html?test=${encodeURIComponent(test.name)}`;
  const packageBookURL = (pkg) => `book.html?test=${encodeURIComponent(pkg.name)}`;
  const detailURL = (type, id) => `${type}-details.html?id=${encodeURIComponent(id)}`;
  const CART_KEY = "mplus-diagnostics-cart";

  function readCart() {
    try {
      const value = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      return Array.isArray(value) ? value : [];
    } catch (_) {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }

  function cartItem(item, type) {
    return { id:item.id, name:item.name, price:Number(item.price), type };
  }

  function renderTopbar() {
    return `<div class="topbar"><div class="container topbar-inner">
      <a href="${phoneHref}">☎ ${escapeHTML(data.business.phone)}</a>
      <a href="${whatsappHref()}">WhatsApp</a>
      <a href="mailto:${escapeHTML(data.business.email)}">${escapeHTML(data.business.email)}</a>
      <span>${escapeHTML(data.business.hours)}</span>
      <div class="social-links" aria-label="Social links">${Object.entries(data.business.social).map(([name, url]) => `<a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHTML(name)}">${escapeHTML(name.slice(0, 1).toUpperCase())}</a>`).join("")}</div>
    </div></div>`;
  }

  function renderHeader() {
    return `<a class="skip-link" href="#main-content">Skip to content</a><header class="site-header"><div class="container header-inner">
      <a class="brand" href="index.html"><img src="assets/logo/logo.png" alt="${escapeHTML(data.business.name)} logo"><span><strong>${escapeHTML(data.business.name)}</strong><small>${escapeHTML(data.business.tagline)}</small></span></a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-nav" aria-label="Open navigation"><span></span><span></span><span></span></button>
      <nav class="primary-nav" id="primary-nav" aria-label="Main navigation">
        <a href="packages.html">Health Packages</a><a href="tests.html">Tests</a><a href="tests.html">Health Conditions</a><a href="locations.html">Find Centre</a><a href="download-report.html">Download Report</a><a href="home-collection.html">Home Collection</a><button type="button" class="cart-trigger" data-cart-open aria-label="Open cart">Cart <span data-cart-count>0</span></button><a class="button button-small" href="book.html">Book Appointment</a>
      </nav>
    </div></header>`;
  }

  function renderFooter() {
    const popular = [...data.tests].sort((a,b)=>a.name.localeCompare(b.name)).slice(0, 8);
    return `<footer class="site-footer"><div class="container footer-grid">
      <div class="footer-about"><a class="brand brand-light" href="index.html"><img src="assets/logo/logo-white.png" alt=""><span><strong>${escapeHTML(data.business.name)}</strong><small>${escapeHTML(data.business.tagline)}</small></span></a><p>${escapeHTML(data.business.address)}</p><p><a href="${phoneHref}">${escapeHTML(data.business.phone)}</a><br><a href="mailto:${escapeHTML(data.business.email)}">${escapeHTML(data.business.email)}</a></p><p>${escapeHTML(data.business.hours)}</p>
        <div class="social-links">${Object.entries(data.business.social).map(([name,url])=>`<a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(name)}</a>`).join("")}</div>
      </div>
      <div><h2>Explore</h2><ul>${data.footerLinks.slice(0,8).map(link=>`<li><a href="${escapeHTML(link.href)}">${escapeHTML(link.label)}</a></li>`).join("")}</ul></div>
      <div><h2>Popular tests</h2><ul>${popular.map(test=>`<li><a href="${detailURL("test",test.id)}">${escapeHTML(test.name)}</a></li>`).join("")}</ul></div>
      <div><h2>Patient information</h2><ul>${data.footerLinks.slice(8).map(link=>`<li><a href="${escapeHTML(link.href)}">${escapeHTML(link.label)}</a></li>`).join("")}</ul><h3>Centres</h3><ul>${data.centers.map(center=>`<li><a href="locations.html">${escapeHTML(center.city)} — ${escapeHTML(center.name)}</a></li>`).join("")}</ul></div>
    </div><div class="container footer-bottom"><p>${escapeHTML(data.disclaimer)}</p><p>© <span data-year></span> ${escapeHTML(data.business.name)}. All rights reserved.</p></div></footer>`;
  }

  function floatingButtons() {
    return `<div class="floating-actions" aria-label="Quick actions"><a class="float-whatsapp" href="${whatsappHref()}" aria-label="Chat on WhatsApp">WA</a><a class="float-call" href="${phoneHref}" aria-label="Call us">☎</a><a class="float-book" href="book.html">Book Now</a></div>`;
  }

  function renderCartDrawer() {
    return `<div class="cart-overlay" data-cart-overlay hidden></div><aside class="cart-drawer" data-cart-drawer aria-hidden="true" aria-label="Selected tests and packages"><div class="cart-header"><h2>Your Cart</h2><button type="button" data-cart-close aria-label="Close cart">×</button></div><div class="cart-items" data-cart-items></div><div class="cart-footer"><div class="cart-total"><span>Estimated total</span><strong data-cart-total>₹0</strong></div><a class="button" href="book.html" data-cart-book>Book Selected Items</a></div></aside>`;
  }

  function cardPrice(item) {
    const off = percentOff(item.price, item.strikePrice);
    return `<div class="price-row"><strong>${money(item.price)}</strong><del>${money(item.strikePrice)}</del>${off ? `<span class="discount">${off}% off</span>` : ""}</div>`;
  }

  function testCard(test) {
    return `<article class="listing-card test-card" data-name="${escapeHTML(test.name.toLowerCase())}" data-category="${escapeHTML(test.category)}" data-organ="${escapeHTML(test.organ)}" data-price="${Number(test.price)}">
      <div class="card-topline"><span class="tag">${escapeHTML(test.category)}</span><span class="report-time">◷ ${escapeHTML(test.reportTime)}</span></div>
      <h3><a href="${detailURL("test",test.id)}">${escapeHTML(test.name)}</a></h3><p>${escapeHTML(test.description)}</p><div class="card-bottom">${cardPrice(test)}<div class="card-actions"><button type="button" class="button button-small button-outline" data-cart-add='${escapeHTML(JSON.stringify(cartItem(test,"test")))}'>Add to Cart</button>${pageLink(testBookURL(test),"Book Now","button button-small")}</div></div>
    </article>`;
  }

  function packageCard(pkg) {
    return `<article class="listing-card package-card" data-name="${escapeHTML(pkg.name.toLowerCase())}" data-category="${escapeHTML(pkg.category)}" data-price="${Number(pkg.price)}">
      <div class="card-topline"><span class="tag">${escapeHTML(pkg.category)}</span>${pkg.homeCollection ? `<span class="availability">Home Collection Available</span>` : ""}</div>
      <h3><a href="${detailURL("package",pkg.id)}">${escapeHTML(pkg.name)}</a></h3><p>${escapeHTML(pkg.description)}</p><div class="report-time">◷ ${escapeHTML(pkg.reportTime)}</div><div class="card-bottom">${cardPrice(pkg)}<div class="card-actions"><button type="button" class="button button-small button-outline" data-cart-add='${escapeHTML(JSON.stringify(cartItem(pkg,"package")))}'>Add to Cart</button>${pageLink(packageBookURL(pkg),"Book Now","button button-small")}</div></div>
    </article>`;
  }

  function bannerHTML() {
    return `<section class="hero-carousel" aria-label="Featured information"><div class="hero-slides">${data.bannerSlides.map((slide,index)=>`<article class="hero-slide ${index===0?"is-active":""} tone-${escapeHTML(slide.tone)}" data-slide="${index}" aria-hidden="${index===0?"false":"true"}">
      <div class="hero-copy"><span class="eyebrow">${escapeHTML(slide.eyebrow)}</span><h1>${escapeHTML(slide.headline)}</h1><p>${escapeHTML(slide.text)}</p>${pageLink(slide.href,slide.button,"button")}</div><img src="assets/images/${escapeHTML(slide.image)}" alt="${escapeHTML(slide.headline)}" ${index?"loading=\"lazy\"":""}>
    </article>`).join("")}</div><div class="carousel-controls"><button type="button" data-carousel="prev" aria-label="Previous slide">←</button><div class="carousel-dots">${data.bannerSlides.map((_,i)=>`<button type="button" data-slide-to="${i}" aria-label="Show slide ${i+1}" aria-current="${i===0?"true":"false"}"></button>`).join("")}</div><button type="button" data-carousel="next" aria-label="Next slide">→</button></div></section>`;
  }

  function callbackStrip() {
    return `<section class="callback-strip"><div class="container callback-inner"><div><span class="eyebrow">HERE TO HELP</span><h2>Get a free call back</h2><p>Leave your details and our team will get in touch.</p></div><form class="callback-form"><label class="sr-only" for="callback-name">Your name</label><input id="callback-name" name="name" autocomplete="name" placeholder="Your name" required><label class="sr-only" for="callback-phone">Phone number</label><input id="callback-phone" name="phone" type="tel" autocomplete="tel" placeholder="Phone number" required><button class="button" type="submit">Request a call</button></form></div></section>`;
  }

  function needHelp() {
    const msg = encodeURIComponent("Hello, I would like to upload a prescription and ask about suitable diagnostic tests. I will attach the prescription here.");
    return `<section class="section container">${heading("WE CAN HELP","Need help getting started?","Choose how you would like to speak with our team.")}<div class="help-grid">
      <a class="help-card" href="${whatsappHref("Hello, I would like to share a prescription and ask about diagnostic tests. I will attach it here.")}"><span class="help-icon">↥</span><h3>Upload a prescription</h3><p>Open WhatsApp and attach a photo or file for our team to review.</p><span class="text-link">Send prescription →</span></a>
      <a class="help-card" href="${phoneHref}"><span class="help-icon">☎</span><h3>Call to book</h3><p>Talk to our team about availability and booking.</p><span class="text-link">${escapeHTML(data.business.phone)}</span></a>
      <a class="help-card" href="${whatsappHref()}"><span class="help-icon">◉</span><h3>WhatsApp booking</h3><p>Message us to ask a question or request an appointment.</p><span class="text-link">Chat on WhatsApp →</span></a>
    </div><span class="sr-only">${msg}</span></section>`;
  }

  function liveSearch() {
    return `<section class="search-section container"><div class="search-wrap"><span aria-hidden="true">⌕</span><label class="sr-only" for="site-search">Search tests and packages</label><input id="site-search" type="search" autocomplete="off" placeholder="Search tests and health packages"><div id="search-results" class="search-results" role="listbox" aria-label="Search results" hidden></div></div></section>`;
  }

  function packageSection(title, list, className = "") {
    return `<section class="section container ${className}">${heading("PERSONALIZED OPTIONS",title,"Explore sample profiles and discuss which tests are right for you.")}<div class="card-grid">${list.map(packageCard).join("")}</div></section>`;
  }

  function homePage() {
    const recommendations = data.packages.filter(pkg=>pkg.recommended).slice(0,4);
    const popularTests = data.tests.filter(test=>test.popular).slice(0,6);
    const lifestylePackages = data.packages.filter(pkg=>pkg.category==="Lifestyle");
    const mens = data.packages.filter(pkg=>pkg.category==="Men");
    const womens = data.packages.filter(pkg=>pkg.category==="Women");
    return `${callbackStrip()}<main id="main-content"><div class="container">${bannerHTML()}</div>
      ${needHelp()}${liveSearch()}
      ${packageSection("Recommended packages",recommendations,"soft-section")}
      <section class="section container">${heading("HEALTH GOALS","Lifestyle packages","Browse profiles organized around common health interests.")}<div class="lifestyle-grid">${data.lifestyles.map((label,i)=>`<a class="lifestyle-tile" href="packages.html?category=${encodeURIComponent("Lifestyle")}"><span>${["◉","♡","⌁","◌","✧","◒","◉","✦"][i]}</span><strong>${escapeHTML(label)}</strong><small>Explore packages →</small></a>`).join("")}</div>${lifestylePackages.length?`<div class="card-grid compact-grid">${lifestylePackages.map(packageCard).join("")}</div>`:""}</section>
      ${ageBandSection("Men's health packages",mens)}
      ${ageBandSection("Women's health packages",womens)}
      <section class="section container soft-section">${heading("POPULAR CHOICES","Most booked tests","Common tests with sample prices and estimated report times.")}<div class="card-grid">${popularTests.map(testCard).join("")}</div><div class="section-action">${pageLink("tests.html","See all tests","button button-outline")}</div></section>
      <section class="section container">${heading("EXPLORE BY ORGAN","Tests by body organ","Choose a body area to browse related tests.")}<div class="organ-grid">${data.organs.map(organ=>`<a href="tests.html?organ=${encodeURIComponent(organ.name)}" class="organ-tile"><span aria-hidden="true">${escapeHTML(organ.icon)}</span><strong>${escapeHTML(organ.name)}</strong><small>View related tests →</small></a>`).join("")}</div></section>
      <section class="offer-banner container"><img src="assets/images/${escapeHTML(data.specialOffer.image)}" alt="" loading="lazy"><div><span class="eyebrow">${escapeHTML(data.specialOffer.eyebrow)}</span><h2>${escapeHTML(data.specialOffer.title)}</h2><p>${escapeHTML(data.specialOffer.text)}</p>${pageLink(data.specialOffer.href,data.specialOffer.button,"button")}</div></section>
      ${whyChoose()}${stepsSection()}${qualitySection()}${centersPreview()}${blogsPreview()}${testimonialsSection()}${partnerBanner()}${faqSection()}
      </main>`;
  }

  function ageBandSection(title, list) {
    return `<section class="section container age-section">${heading("WELLNESS BY LIFE STAGE",title,"Age is one factor; your clinician can help you choose appropriate tests.")}<div class="age-bands">${data.ageBands.map(band=>`<a href="packages.html?category=${encodeURIComponent(list[0] ? list[0].category : "Full Body")}"><span>${escapeHTML(band)}</span><strong>Explore options →</strong></a>`).join("")}</div>${list.length?`<div class="card-grid compact-grid">${list.map(packageCard).join("")}</div>`:""}</section>`;
  }

  function whyChoose() {
    return `<section class="section stats-section"><div class="container">${heading("WHY MPLUS","Care that puts people first","Sample service information; replace all figures and claims with verified details.")}<div class="stats-grid">${data.stats.map(stat=>`<div class="stat-card"><strong data-counter="${Number(stat.value)}" data-suffix="${escapeHTML(stat.suffix)}">0</strong><span>${escapeHTML(stat.label)}</span></div>`).join("")}</div><div class="trust-grid">${data.trustPoints.map(point=>`<article><span>${escapeHTML(point.icon)}</span><h3>${escapeHTML(point.title)}</h3><p>${escapeHTML(point.text)}</p></article>`).join("")}</div></div></section>`;
  }

  function stepsSection() {
    const steps = ["Select your test or package","Choose a date and collection type","Visit a centre or welcome a phlebotomist"];
    return `<section class="section container">${heading("SIMPLE FROM START TO FINISH","Easy ordering in 3 steps","Our team will confirm the appointment details with you.")}<div class="steps-grid">${steps.map((step,i)=>`<article class="step-card"><span>0${i+1}</span><h3>${escapeHTML(step)}</h3><p>${["Browse the listings and choose what you would like to ask about.","Pick home collection or a centre and share a preferred time.","Follow the preparation notes and bring any requested information."][i]}</p></article>`).join("")}</div></section>`;
  }

  function qualitySection() {
    const video = data.quality.youtubeVideoId ? `<div class="video-frame"><iframe title="Mplus Diagnostics quality overview" src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(data.quality.youtubeVideoId)}" loading="lazy" allowfullscreen></iframe></div>` : "";
    return `<section class="quality-section"><div class="container quality-inner"><div><span class="eyebrow">QUALITY & OVERSIGHT</span><h2>${escapeHTML(data.quality.title)}</h2><p>${escapeHTML(data.quality.text)}</p><p>${escapeHTML(data.about.accreditationNote)}</p><div class="certificate-row">${data.quality.certificateImages.map(src=>`<img src="assets/images/${escapeHTML(src)}" alt="Placeholder certificate" loading="lazy">`).join("")}</div></div>${video}</div></section>`;
  }

  function centerCard(center) {
    const primaryPhone = center.phone.match(/\+?91[\s-]*\d{5}[\s-]*\d{5}/)?.[0] || center.phone;
    return `<article class="center-card"><span class="tag">${escapeHTML(center.city)}</span><h3>${escapeHTML(center.name)}</h3><p>${escapeHTML(center.address)}</p><p><strong>Hours:</strong> ${escapeHTML(center.hours)}</p><p><a href="tel:${escapeHTML(primaryPhone.replace(/[^+\d]/g,""))}">${escapeHTML(center.phone)}</a></p><a class="text-link" href="${escapeHTML(center.directionsUrl || mapsHref(center.mapQuery))}" target="_blank" rel="noopener noreferrer">Get directions →</a></article>`;
  }

  function centersPreview() {
    return `<section class="section container">${heading("NEAR YOU","Our centres","Find a convenient location to visit.")}<div class="card-grid">${data.centers.map(centerCard).join("")}</div><div class="section-action">${pageLink("locations.html","View all centres","button button-outline")}</div></section>`;
  }

  function blogCard(blog) {
    return `<article class="blog-card"><a href="blog-${escapeHTML(blog.id)}.html"><img src="assets/images/${escapeHTML(blog.image)}" alt="" loading="lazy"></a><div><span class="eyebrow">${escapeHTML(blog.category)} · ${escapeHTML(blog.date)}</span><h3><a href="blog-${escapeHTML(blog.id)}.html">${escapeHTML(blog.title)}</a></h3><p>${escapeHTML(blog.excerpt)}</p><a class="text-link" href="blog-${escapeHTML(blog.id)}.html">Read more →</a></div></article>`;
  }

  function blogsPreview() {
    return `<section class="section container soft-section">${heading("HEALTH NOTES","Ideas for everyday wellbeing","Practical sample articles. For personal advice, speak with a qualified professional.")}<div class="card-grid blog-grid">${data.blogs.slice(0,4).map(blogCard).join("")}</div><div class="section-action">${pageLink("blogs.html","Visit the blog","button button-outline")}</div></section>`;
  }

  function testimonialsSection() {
    return `<section class="section testimonial-section"><div class="container">${heading("KIND WORDS","Experiences shared by our visitors","Placeholder testimonials for layout demonstration; replace with permissioned feedback.")}<div class="testimonial-track">${data.testimonials.map((item,i)=>`<article class="testimonial-card ${i===0?"is-active":""}" data-testimonial="${i}" ${i?"hidden":""}><span class="quote-mark">“</span><blockquote>${escapeHTML(item.text)}</blockquote><strong>${escapeHTML(item.name)}</strong><span>${escapeHTML(item.location)}</span></article>`).join("")}</div><div class="carousel-controls"><button type="button" data-testimonial-step="-1" aria-label="Previous testimonial">←</button><span data-testimonial-count>1 / ${data.testimonials.length}</span><button type="button" data-testimonial-step="1" aria-label="Next testimonial">→</button></div></div></section>`;
  }

  function partnerBanner() {
    const link = data.business.partnerFormUrl || "contact.html";
    return `<section class="partner-banner container"><div><span class="eyebrow">GROW WITH US</span><h2>Partner with Mplus Diagnostics</h2><p>Interested in a centre partnership or franchise conversation? Tell us a little about your plans.</p></div>${pageLink(link,"Start a conversation","button button-light")}</section>`;
  }

  function faqMarkup(items = data.faqs) {
    return `<div class="faq-list">${items.map((faq,i)=>`<details class="faq-item"><summary>${escapeHTML(faq.question)}</summary><p>${escapeHTML(faq.answer)}</p></details>`).join("")}</div>`;
  }

  function faqSection() {
    return `<section class="section container">${heading("GOOD TO KNOW","Frequently asked questions","If you need help with your own situation, contact your clinician or our team.")}${faqMarkup()}<div class="section-action">${pageLink("faq.html","More FAQs","button button-outline")}</div></section>`;
  }

  function pageIntro(kicker, title, copy) {
    return `<section class="page-intro"><div class="container"><span class="eyebrow">${escapeHTML(kicker)}</span><h1>${escapeHTML(title)}</h1><p>${escapeHTML(copy)}</p></div></section>`;
  }

  function filters(type) {
    const isTests = type === "tests";
    const items = isTests ? [...new Set(data.tests.map(item=>item.category))] : ["Lifestyle","Men","Women","Tax Saver","Full Body"];
    return `<div class="listing-tools"><label class="search-field"><span class="sr-only">Search ${type}</span><input type="search" data-list-search placeholder="Search ${type}..." value="${escapeHTML(new URLSearchParams(location.search).get("q") || "")}"></label>
      <label class="select-field">Category <select data-category-filter><option value="">All categories</option>${items.map(item=>`<option value="${escapeHTML(item)}">${escapeHTML(item)}</option>`).join("")}</select></label>
      ${isTests?`<label class="select-field">Body organ <select data-organ-filter><option value="">All organs</option>${data.organs.map(organ=>`<option value="${escapeHTML(organ.name)}">${escapeHTML(organ.name)}</option>`).join("")}</select></label>`:""}
      <label class="select-field">Sort <select data-sort><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name</option></select></label>
    </div><div class="filter-chips">${items.map(item=>`<button type="button" class="filter-chip" data-chip="${escapeHTML(item)}">${escapeHTML(item)}</button>`).join("")}</div><p class="result-count" aria-live="polite"></p>`;
  }

  function listingPage(type) {
    const isTests = type==="tests";
    const title = isTests ? "Explore diagnostic tests" : "Health packages for your goals";
    const copy = isTests ? "Search by test name, category or body organ. Preparation and report estimates are listed for each test." : "Browse sample packages by category. Discuss the right tests for you with your doctor.";
    const listing = isTests
      ? `<div class="card-grid listing-grid" data-listing-grid>${data.tests.map(testCard).join("")}</div>`
      : `<div class="package-category-groups">${["Lifestyle","Men","Women","Tax Saver","Full Body"].map(category=>`<section class="package-group" data-package-group><h2>${escapeHTML(category)} packages</h2><div class="card-grid listing-grid" data-listing-grid>${data.packages.filter(pkg=>pkg.category===category).map(packageCard).join("")}</div></section>`).join("")}</div>`;
    return `<main id="main-content">${pageIntro(isTests?"TEST DIRECTORY":"HEALTH PACKAGES",title,copy)}<section class="section container listing-section">${filters(type)}${listing}<p class="empty-state" hidden>No matching ${type} found. Try a different search or filter.</p></section></main>`;
  }

  function detailPage(type) {
    const isTest=type==="test";
    const id=new URLSearchParams(location.search).get("id");
    const item=(isTest?data.tests:data.packages).find(record=>record.id===id);
    if(!item) return `<main id="main-content">${pageIntro("DETAILS",isTest?"Test details":"Package details","Choose an item from the relevant listing to view details.")}<section class="section container"><div class="notice">We couldn't find that ${isTest?"test":"package"}. It may have been updated.</div>${pageLink(isTest?"tests.html":"packages.html",isTest?"Browse tests":"Browse packages","button")}</section></main>`;
    const included = !isTest && item.testIds ? data.tests.filter(test=>item.testIds.includes(test.id)) : [];
    return `<main id="main-content">${pageIntro(isTest?"TEST DETAILS":"PACKAGE DETAILS",item.name,item.description)}<section class="section container detail-layout"><article class="detail-copy"><span class="tag">${escapeHTML(item.category)}</span><h2>About this ${isTest?"test":"package"}</h2><p>${escapeHTML(item.description)}</p><h3>Preparation</h3><p>${escapeHTML(isTest?item.preparation:"Follow the preparation instructions shown for each included test and confirm with your clinician.")}</p><h3>Sample type</h3><p>${escapeHTML(isTest?item.sample:"A combination of sample types may be required. Confirm during booking.")}</p>${included.length?`<h3>Tests included</h3><ul>${included.map(test=>`<li><a href="${detailURL("test",test.id)}">${escapeHTML(test.name)}</a></li>`).join("")}</ul>`:""}</article><aside class="booking-card"><span class="eyebrow">ESTIMATED REPORT TIME</span><p class="report-time">${escapeHTML(item.reportTime)}</p>${cardPrice(item)}<p>${!isTest&&item.homeCollection?"Home Collection Available":""}</p><button type="button" class="button button-outline" data-cart-add='${escapeHTML(JSON.stringify(cartItem(item,isTest?"test":"package")))}'>Add to Cart</button>${pageLink(isTest?testBookURL(item):packageBookURL(item),"Book Now","button")}<p class="fine-print">${escapeHTML(data.disclaimer)}</p></aside></section></main>`;
  }

  function bookPage() {
    const initial = new URLSearchParams(location.search).get("test") || "";
    const cart = readCart();
    const cartNames = cart.map(item=>item.name);
    const selectedNames = initial ? [initial,...cartNames.filter(name=>name!==initial)] : cartNames;
    const selectedText = selectedNames.join(", ");
    const total = cart.reduce((sum,item)=>sum+Number(item.price||0),0);
    const cartSummary = cart.length
      ? `<div class="booking-cart"><h2>Selected items</h2>${cart.map(item=>`<div><span>${escapeHTML(item.name)}</span><strong>${money(item.price)}</strong></div>`).join("")}<div class="booking-cart-total"><span>Estimated total</span><strong>${money(total)}</strong></div></div>`
      : "";
    const entryId=data.googleFormTestFieldEntryId.trim();
    let iframeUrl=data.googleFormEmbedUrl;
    if(selectedText && entryId) iframeUrl += `${iframeUrl.includes("?")?"&":"?"}entry.${encodeURIComponent(entryId)}=${encodeURIComponent(selectedText)}`;
    const embedReady = iframeUrl && !iframeUrl.includes("YOUR_FORM_ID");
    return `<main id="main-content">${pageIntro("APPOINTMENTS","Book an appointment","Share your details using our secure Google Form. Our team will call to confirm your appointment.")}<section class="section container book-layout"><div class="form-card">${cartSummary}${embedReady?`<iframe class="google-form" title="Mplus Diagnostics appointment request form" src="${escapeHTML(iframeUrl)}" loading="lazy">Loading form…</iframe>`:`<div class="form-placeholder"><span class="placeholder-icon">✎</span><h2>Appointment form setup</h2><p>Add your Google Forms embed URL in <code>data/content.js</code> to display your booking form here.</p><p>For now, contact our team using the options alongside.</p></div>`}
      <div class="form-actions">${data.googleFormUrl&&!data.googleFormUrl.includes("YOUR_FORM_ID")?`<a class="button button-outline" href="${escapeHTML(data.googleFormUrl)}" target="_blank" rel="noopener noreferrer">Open form in new tab</a>`:`<button class="button button-outline" type="button" disabled title="Add your Google Form URL in data/content.js">Open form in new tab</button>`}<a class="text-link" href="${whatsappHref(`Hello, I would like to book an appointment${selectedText?` for ${selectedText}`:""}.`)}">Book by WhatsApp →</a><a class="text-link" href="${phoneHref}">Call ${escapeHTML(data.business.phone)}</a></div></div><aside class="booking-aside"><h2>What happens next?</h2><p>We will call you to confirm your appointment and preferred collection details.</p><ul><li>Keep your phone available after submitting.</li><li>Share any home-collection address details.</li><li>Follow test-specific preparation guidance.</li></ul><p class="fine-print">${escapeHTML(data.disclaimer)}</p></aside></section></main>`;
  }

  function homeCollectionPage() {
    return `<main id="main-content">${pageIntro("AT-HOME SERVICES","Home sample collection","Convenient collection at home may be available in selected service areas.")}<section class="section container two-column"><div><h2>How it works</h2><ol class="numbered-list">${data.homeCollection.steps.map(step=>`<li>${escapeHTML(step)}</li>`).join("")}</ol><h2>Service areas</h2><div class="area-chips">${data.serviceAreas.map(area=>`<span>${escapeHTML(area)}</span>`).join("")}</div></div><aside class="info-panel"><h2>Collection information</h2><p><strong>Timings:</strong> ${escapeHTML(data.homeCollection.timings)}</p><p><strong>Charges:</strong> ${escapeHTML(data.homeCollection.charges)}</p>${pageLink("book.html","Book home collection","button")}</aside></section></main>`;
  }

  function locationsPage() {
    const cards=data.centers.map(center=>`${centerCard(center)}<div class="map-frame"><iframe title="Map for ${escapeHTML(center.name)}" loading="lazy" src="https://maps.google.com/maps?q=${encodeURIComponent(center.mapQuery)}&output=embed"></iframe></div>`).join("");
    return `<main id="main-content">${pageIntro("VISIT US","Find a centre","Centre details shown here are placeholders. Confirm addresses and opening hours before visiting.")}<section class="section container"><div class="locations-grid">${cards}</div></section></main>`;
  }

  function downloadPage() {
    const portal=data.reportPortalUrl && !data.reportPortalUrl.includes("YOUR_") ? pageLink(data.reportPortalUrl,"Open report portal","button") : `<p class="notice">Add your secure report portal URL to <code>data/content.js</code> when ready.</p>`;
    return `<main id="main-content">${pageIntro("REPORT ACCESS","Download your report","We will help you access your report using the contact details associated with your booking.")}<section class="section container two-column"><article><h2>How to request a report</h2><ol class="numbered-list">${data.downloadInstructions.map(item=>`<li>${escapeHTML(item)}</li>`).join("")}</ol>${portal}</article><aside class="info-panel"><h2>Need assistance?</h2><p>Contact our team for help with report access.</p><p><a href="${phoneHref}">${escapeHTML(data.business.phone)}</a></p><p><a href="mailto:${escapeHTML(data.business.email)}">${escapeHTML(data.business.email)}</a></p><a class="button" href="${whatsappHref("Hello, I need help accessing my diagnostic report.")}">Ask on WhatsApp</a></aside></section></main>`;
  }

  function aboutPage() {
    return `<main id="main-content">${pageIntro("ABOUT US","Diagnostics with care at the centre","Replace sample information below with verified details about your organization.")}<section class="section container two-column"><article><h2>Our story</h2><p>${escapeHTML(data.about.story)}</p><h2>Our mission</h2><p>${escapeHTML(data.about.mission)}</p><h2>Quality and accreditation</h2><p>${escapeHTML(data.about.accreditationNote)}</p></article><aside class="info-panel"><h2>Our approach</h2><p>${escapeHTML(data.trustPoints[0].text)}</p>${pageLink("contact.html","Get in touch","button button-outline")}</aside></section><section class="section container">${heading("OUR PEOPLE","Meet the sample team","Names and profiles below are fictional placeholders.")}<div class="card-grid team-grid">${data.team.map(person=>`<article class="team-card"><img src="assets/images/${escapeHTML(person.photo)}" alt="Placeholder portrait for ${escapeHTML(person.name)}" loading="lazy"><h3>${escapeHTML(person.name)}</h3><p>${escapeHTML(person.designation)}</p></article>`).join("")}</div></section></main>`;
  }

  function contactPage() {
    const map=mapsHref(data.business.mapQuery);
    const form=data.callbackFormUrl ? pageLink(data.callbackFormUrl,"Open contact form","button") : `<a class="button" href="mailto:${escapeHTML(data.business.email)}?subject=${encodeURIComponent("Mplus Diagnostics enquiry")}">Email our team</a>`;
    return `<main id="main-content">${pageIntro("CONTACT","Talk to our team","We are happy to help with booking, centre information and general service questions.")}<section class="section container contact-grid"><article class="info-panel"><h2>Contact details</h2><p><strong>Phone:</strong> <a href="${phoneHref}">${escapeHTML(data.business.phone)}</a></p><p><strong>Email:</strong> <a href="mailto:${escapeHTML(data.business.email)}">${escapeHTML(data.business.email)}</a></p><p><strong>Address:</strong> ${escapeHTML(data.business.address)}</p><p><strong>Hours:</strong> ${escapeHTML(data.business.hours)}</p><p><a href="${whatsappHref()}">Message us on WhatsApp</a></p>${form}</article><div class="map-frame map-contact"><iframe title="Map showing Mplus Diagnostics" loading="lazy" src="https://maps.google.com/maps?q=${encodeURIComponent(data.business.mapQuery)}&output=embed"></iframe></div></section></main>`;
  }

  function testimonialsPage() {
    return `<main id="main-content">${pageIntro("VISITOR FEEDBACK","Experiences shared by our visitors","The following entries are fictional layout placeholders and not real patient reviews.")}<section class="section container card-grid">${data.testimonials.map(item=>`<article class="testimonial-card testimonial-static"><span class="quote-mark">“</span><blockquote>${escapeHTML(item.text)}</blockquote><strong>${escapeHTML(item.name)}</strong><span>${escapeHTML(item.location)}</span></article>`).join("")}</section></main>`;
  }

  function blogsPage() {
    return `<main id="main-content">${pageIntro("HEALTH NOTES","Articles and patient guides","Sample educational content only; it is not medical advice.")}<section class="section container card-grid blog-grid">${data.blogs.map(blogCard).join("")}</section></main>`;
  }

  function blogDetailPage() {
    const id=document.body.dataset.blog;
    const blog=data.blogs.find(item=>item.id===id);
    if(!blog) return `<main id="main-content">${pageIntro("HEALTH NOTES","Article not found","Browse our sample patient guides.")}${pageLink("blogs.html","View all articles","button")}</main>`;
    return `<main id="main-content">${pageIntro(blog.category,blog.title,blog.excerpt)}<article class="article-body container"><img class="article-image" src="assets/images/${escapeHTML(blog.image)}" alt="" loading="lazy"><p class="article-date">${escapeHTML(blog.date)}</p>${blog.body.map(paragraph=>`<p>${escapeHTML(paragraph)}</p>`).join("")}<p class="notice">${escapeHTML(data.disclaimer)}</p>${pageLink("blogs.html","Back to articles","button button-outline")}</article></main>`;
  }

  function legalPage(kind) {
    const copy={
      terms:{title:"Terms and conditions",intro:"These sample terms must be reviewed and replaced with terms appropriate for your organization.",sections:[["Using this website","Website content is provided for general information and is not a substitute for professional medical advice."],["Appointments and pricing","Displayed prices and service availability are illustrative placeholders and may change. Confirm details when booking."],["Clinical decisions","A qualified healthcare professional should guide decisions about tests and treatment."]]},
      privacy:{title:"Privacy policy",intro:"This sample privacy notice is not legal advice. Replace it with a policy reviewed for your organization and applicable laws.",sections:[["Information you provide","When you follow a booking or contact link, information may be handled by the external service you choose."],["How information is used","Explain how your organization collects, uses, stores and protects personal information before publishing."],["Questions","Use the contact details on this website to ask about privacy practices."]]},
      consent:{title:"Patient consent information",intro:"Please read the information provided by your healthcare professional and ask questions before a test.",sections:[["Understanding the procedure","Sample collection and laboratory procedures should be explained by qualified staff."],["Use and sharing of results","Explain who may access results and how information is handled under your actual policies."],["Questions and choice","Ask the care team about benefits, limitations, alternatives and any concerns before proceeding."]]}
    }[kind];
    return `<main id="main-content">${pageIntro("PATIENT INFORMATION",copy.title,copy.intro)}<article class="article-body container">${copy.sections.map(section=>`<h2>${escapeHTML(section[0])}</h2><p>${escapeHTML(section[1])}</p>`).join("")}<p class="notice">${escapeHTML(data.disclaimer)}</p></article></main>`;
  }

  function faqPage() {
    return `<main id="main-content">${pageIntro("HELP CENTRE","Frequently asked questions","General information about booking and sample collection.")}<section class="section container narrow">${faqMarkup()}</section></main>`;
  }

  const renderers = {
    home:homePage, tests:()=>listingPage("tests"), packages:()=>listingPage("packages"),
    "test-details":()=>detailPage("test"), "package-details":()=>detailPage("package"),
    book:bookPage, "home-collection":homeCollectionPage, locations:locationsPage,
    "download-report":downloadPage, about:aboutPage, contact:contactPage,
    faq:faqPage, blogs:blogsPage, testimonials:testimonialsPage,
    terms:()=>legalPage("terms"), privacy:()=>legalPage("privacy"), "patient-consent":()=>legalPage("consent"),
    "blog-detail":blogDetailPage
  };

  document.body.insertAdjacentHTML("afterbegin", renderTopbar()+renderHeader());
  document.body.insertAdjacentHTML("beforeend", renderFooter()+floatingButtons()+renderCartDrawer());
  const target=document.querySelector("[data-page-content]");
  if(target) target.innerHTML=(renderers[page] || homePage)();
  document.querySelectorAll("[data-year]").forEach(node=>node.textContent=new Date().getFullYear());
  const pageTitles={
    home:data.business.tagline,
    tests:"Diagnostic Tests",
    packages:"Health Packages",
    "test-details":"Test Details",
    "package-details":"Package Details",
    "home-collection":"Home Collection",
    "download-report":"Download Report",
    locations:"Find a Centre",
    book:"Book an Appointment",
    about:"About Us",
    contact:"Contact",
    faq:"Frequently Asked Questions",
    blogs:"Health Notes",
    "blog-detail":"Health Notes",
    testimonials:"Visitor Experiences",
    terms:"Terms and Conditions",
    privacy:"Privacy",
    "patient-consent":"Patient Consent"
  };
  const pageTitle=pageTitles[page] || pageTitles.home;
  const contentHeading=target && target.querySelector("main h1") ? target.querySelector("main h1").textContent.trim() : "";
  document.title=`${data.business.name} | ${page==="blog-detail" || page==="test-details" || page==="package-details" ? contentHeading : pageTitle}`;
  const description=document.querySelector('meta[name="description"]');
  if(description) description.content=`${data.business.name} — ${data.business.tagline} Explore diagnostic tests, health packages and convenient booking options.`;
  const openGraphTitle=document.querySelector('meta[property="og:title"]');
  const openGraphDescription=document.querySelector('meta[property="og:description"]');
  let openGraphImage=document.querySelector('meta[property="og:image"]');
  if(!openGraphImage) {
    openGraphImage=document.createElement("meta");
    openGraphImage.setAttribute("property","og:image");
    document.head.appendChild(openGraphImage);
  }
  openGraphImage.content=`assets/images/${data.bannerSlides[0].image}`;
  const openGraphType=document.querySelector('meta[property="og:type"]');
  if(openGraphTitle) openGraphTitle.content=document.title;
  if(openGraphDescription) openGraphDescription.content=description ? description.content : data.business.tagline;
  if(openGraphType && page==="blog-detail") openGraphType.content="article";
  const schema=document.createElement("script");
  schema.type="application/ld+json";
  schema.textContent=JSON.stringify({
    "@context":"https://schema.org",
    "@type":"MedicalBusiness",
    name:data.business.name,
    description:data.business.tagline,
    telephone:data.business.phone,
    email:data.business.email,
    address:{"@type":"PostalAddress","streetAddress":data.business.address},
    openingHours:data.business.hours,
    image:"assets/logo/logo.png",
    sameAs:Object.values(data.business.social)
  });
  document.head.appendChild(schema);

  function wireMenu() {
    const toggle=document.querySelector(".menu-toggle");
    const nav=document.querySelector(".primary-nav");
    if(!toggle||!nav) return;
    toggle.addEventListener("click",()=>{
      const open=toggle.getAttribute("aria-expanded")==="true";
      toggle.setAttribute("aria-expanded",String(!open));
      toggle.setAttribute("aria-label",open?"Open navigation":"Close navigation");
      nav.classList.toggle("is-open",!open);
    });
    nav.addEventListener("click",event=>{
      if(event.target.closest("a")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded","false");
        toggle.setAttribute("aria-label","Open navigation");
      }
    });
  }

  function wireCarousel() {
    const slides=[...document.querySelectorAll(".hero-slide")];
    if(slides.length<2) return;
    let active=0;
    const show=(index)=>{
      active=(index+slides.length)%slides.length;
      slides.forEach((slide,i)=>{slide.classList.toggle("is-active",i===active);slide.setAttribute("aria-hidden",String(i!==active));});
      document.querySelectorAll("[data-slide-to]").forEach((button,i)=>button.setAttribute("aria-current",String(i===active)));
    };
    document.querySelectorAll("[data-carousel]").forEach(button=>button.addEventListener("click",()=>show(active+(button.dataset.carousel==="next"?1:-1))));
    document.querySelectorAll("[data-slide-to]").forEach(button=>button.addEventListener("click",()=>show(Number(button.dataset.slideTo))));
    let startX=0;
    const carousel=document.querySelector(".hero-carousel");
    carousel.addEventListener("touchstart",event=>{startX=event.changedTouches[0].screenX;},{passive:true});
    carousel.addEventListener("touchend",event=>{const delta=event.changedTouches[0].screenX-startX;if(Math.abs(delta)>50) show(active+(delta<0?1:-1));},{passive:true});
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer=window.setInterval(()=>show(active+1),6500);
    carousel.addEventListener("mouseenter",()=>window.clearInterval(timer));
    carousel.addEventListener("mouseleave",()=>{timer=window.setInterval(()=>show(active+1),6500);});
  }

  function wireTestimonials() {
    const cards=[...document.querySelectorAll("[data-testimonial]")];
    if(cards.length<2) return;
    let index=0;
    document.querySelectorAll("[data-testimonial-step]").forEach(button=>button.addEventListener("click",()=>{
      index=(index+Number(button.dataset.testimonialStep)+cards.length)%cards.length;
      cards.forEach((card,i)=>{card.hidden=i!==index;card.classList.toggle("is-active",i===index);});
      const count=document.querySelector("[data-testimonial-count]");
      if(count) count.textContent=`${index+1} / ${cards.length}`;
    }));
  }

  function wireCounters() {
    const counters=document.querySelectorAll("[data-counter]");
    if(!("IntersectionObserver" in window)) {
      counters.forEach(node=>node.textContent=Number(node.dataset.counter).toLocaleString("en-IN")+node.dataset.suffix);
      return;
    }
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(!entry.isIntersecting) return;
      const node=entry.target;
      const targetNumber=Number(node.dataset.counter);
      const start=performance.now();
      const duration=850;
      const tick=now=>{
        const progress=Math.min((now-start)/duration,1);
        node.textContent=Math.floor(targetNumber*progress).toLocaleString("en-IN")+node.dataset.suffix;
        if(progress<1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      observer.unobserve(node);
    }),{threshold:.35});
    counters.forEach(node=>observer.observe(node));
  }

  function wireSearch() {
    const input=document.querySelector("#site-search");
    const results=document.querySelector("#search-results");
    if(!input||!results) return;
    const doSearch=()=>{
      const query=input.value.trim().toLowerCase();
      if(query.length<2){results.hidden=true;results.innerHTML="";return;}
      const found=[
        ...data.tests.filter(item=>`${item.name} ${item.category} ${item.organ}`.toLowerCase().includes(query)).slice(0,5).map(item=>({name:item.name,type:"Test",href:detailURL("test",item.id),price:item.price})),
        ...data.packages.filter(item=>`${item.name} ${item.category}`.toLowerCase().includes(query)).slice(0,4).map(item=>({name:item.name,type:"Package",href:detailURL("package",item.id),price:item.price}))
      ];
      results.innerHTML=found.length?found.map(item=>`<a role="option" class="search-result" href="${item.href}"><span><strong>${escapeHTML(item.name)}</strong><small>${escapeHTML(item.type)}</small></span><b>${money(item.price)}</b></a>`).join(""):`<p class="no-search-results">No matches found. Try another search.</p>`;
      results.hidden=false;
    };
    input.addEventListener("input",doSearch);
    input.addEventListener("keydown",event=>{if(event.key==="Escape"){results.hidden=true;input.blur();}if(event.key==="ArrowDown"){const first=results.querySelector("a");if(first){event.preventDefault();first.focus();}}});
    document.addEventListener("click",event=>{if(!event.target.closest(".search-wrap")) results.hidden=true;});
  }

  function wireListing() {
    const grids=[...document.querySelectorAll("[data-listing-grid]")];
    if(!grids.length) return;
    const cards=[...document.querySelectorAll("[data-listing-grid] .listing-card")];
    const search=document.querySelector("[data-list-search]");
    const category=document.querySelector("[data-category-filter]");
    const organ=document.querySelector("[data-organ-filter]");
    const sort=document.querySelector("[data-sort]");
    const empty=document.querySelector(".empty-state");
    const count=document.querySelector(".result-count");
    const params=new URLSearchParams(location.search);
    if(category&&params.get("category")) category.value=params.get("category");
    if(organ&&params.get("organ")) organ.value=params.get("organ");
    if(search&&params.get("q")) search.value=params.get("q");
    const update=()=>{
      const term=(search?.value||"").trim().toLowerCase();
      const cat=category?.value||"";
      const selectedOrgan=organ?.value||"";
      const matching=cards.filter(card=>{
        const ok=card.dataset.name.includes(term)&&(!cat||card.dataset.category===cat)&&(!selectedOrgan||card.dataset.organ===selectedOrgan);
        card.hidden=!ok;
        return ok;
      });
      if(sort) grids.forEach(grid=>{
        const ordered=[...grid.querySelectorAll(".listing-card")].sort((a,b)=>{
          if(sort.value==="price-low") return Number(a.dataset.price)-Number(b.dataset.price);
          if(sort.value==="price-high") return Number(b.dataset.price)-Number(a.dataset.price);
          if(sort.value==="name") return a.dataset.name.localeCompare(b.dataset.name);
          return 0;
        });
        ordered.forEach(card=>grid.appendChild(card));
      });
      document.querySelectorAll("[data-package-group]").forEach(group=>{
        group.hidden=![...group.querySelectorAll(".listing-card")].some(card=>!card.hidden);
      });
      if(empty) empty.hidden=matching.length>0;
      if(count) count.textContent=`Showing ${matching.length} of ${cards.length} items`;
    };
    [search,category,organ,sort].filter(Boolean).forEach(control=>control.addEventListener("input",update));
    document.querySelectorAll("[data-chip]").forEach(button=>button.addEventListener("click",()=>{
      if(category) category.value=category.value===button.dataset.chip?"":button.dataset.chip;
      update();
      category?.focus();
    }));
    update();
  }

  function wireCart() {
    const drawer=document.querySelector("[data-cart-drawer]");
    const overlay=document.querySelector("[data-cart-overlay]");
    if(!drawer||!overlay) return;

    const close=()=>{
      drawer.classList.remove("is-open");
      drawer.setAttribute("aria-hidden","true");
      overlay.hidden=true;
      document.body.classList.remove("cart-open");
    };
    const open=()=>{
      drawer.classList.add("is-open");
      drawer.setAttribute("aria-hidden","false");
      overlay.hidden=false;
      document.body.classList.add("cart-open");
    };
    const update=()=>{
      const cart=readCart();
      const count=cart.length;
      document.querySelectorAll("[data-cart-count]").forEach(node=>node.textContent=count);
      const items=document.querySelector("[data-cart-items]");
      const total=document.querySelector("[data-cart-total]");
      if(items) items.innerHTML=count ? cart.map(item=>`<div class="cart-item"><div><strong>${escapeHTML(item.name)}</strong><span>${escapeHTML(item.type==="package"?"Health package":"Diagnostic test")}</span></div><div class="cart-item-end"><strong>${money(item.price)}</strong><button type="button" data-cart-remove="${escapeHTML(item.id)}" aria-label="Remove ${escapeHTML(item.name)}">Remove</button></div></div>`).join("") : `<div class="cart-empty"><strong>Your cart is empty</strong><p>Add tests or packages to book multiple services together.</p></div>`;
      if(total) total.textContent=money(cart.reduce((sum,item)=>sum+Number(item.price||0),0));
      const book=document.querySelector("[data-cart-book]");
      if(book) book.classList.toggle("is-disabled",count===0);
    };

    document.querySelectorAll("[data-cart-add]").forEach(button=>{
      button.addEventListener("click",()=>{
        const item=JSON.parse(button.dataset.cartAdd);
        const cart=readCart();
        if(!cart.some(existing=>existing.id===item.id)) cart.push(item);
        saveCart(cart);
        update();
        open();
      });
    });
    document.querySelectorAll("[data-cart-open]").forEach(button=>button.addEventListener("click",open));
    document.querySelector("[data-cart-close]")?.addEventListener("click",close);
    overlay.addEventListener("click",close);
    document.addEventListener("keydown",event=>{if(event.key==="Escape") close();});
    drawer.addEventListener("click",event=>{
      const remove=event.target.closest("[data-cart-remove]");
      if(!remove) return;
      saveCart(readCart().filter(item=>item.id!==remove.dataset.cartRemove));
      update();
    });
    update();
  }

  function wireCallback() {
    const form=document.querySelector(".callback-form");
    if(!form) return;
    form.addEventListener("submit",event=>{
      event.preventDefault();
      const formData=new FormData(form);
      const name=String(formData.get("name")||"").trim();
      const phone=String(formData.get("phone")||"").trim();
      const message=`Hello, I would like a call back. My name is ${name}; my phone number is ${phone}.`;
      const callbackUrl=data.callbackFormUrl;
      if(callbackUrl && !callbackUrl.includes("YOUR_FORM_ID")) window.open(callbackUrl,"_blank","noopener");
      else window.location.href=whatsappHref(message);
    });
  }

  wireMenu();
  wireCarousel();
  wireTestimonials();
  wireCounters();
  wireSearch();
  wireListing();
  wireCart();
  wireCallback();
})();
