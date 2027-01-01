import Image from "@11ty/eleventy-img";
import fs from "node:fs";
import path from "node:path";

/* Zdjęcie z panelu (/uploads/...) → miniatura 640 px i pełne 1600 px.
   Adres zewnętrzny (https://...) zostaje bez zmian. */
async function photo(src) {
  if (!src) return null;
  if (/^https?:\/\//.test(src)) return { thumb: src, full: src, w: 640, h: 480 };
  const file = path.join("src", src.replace(/^\//, ""));
  if (!fs.existsSync(file)) return null;
  const meta = await Image(file, {
    widths: [640, 1600],
    formats: ["jpeg"],
    outputDir: "_site/img/",
    urlPath: "img/",
    sharpJpegOptions: { quality: 78 },
  });
  const small = meta.jpeg[0], big = meta.jpeg[meta.jpeg.length - 1];
  return { thumb: small.url.replace(/^\//, ""), full: big.url.replace(/^\//, ""), w: small.width, h: small.height };
}

export default function (cfg) {
  cfg.addPassthroughCopy({ "src/assets": "." });
  cfg.addPassthroughCopy("src/admin");
  cfg.addPassthroughCopy({ "src/images": "images" }); // zdjęcia ze starej strony, adresy /images/... muszą zostać
  cfg.ignores.add("src/admin/**");
  cfg.addGlobalData("baseUrl", () => (process.env.URL || "https://qmala.pl").replace(/\/$/, "")); // Netlify podaje adres strony w URL
  cfg.addGlobalData("teraz", () => new Date().getFullYear());

  cfg.addFilter("tel", (n) => "tel:+48" + String(n || "").replace(/\D/g, ""));
  cfg.addFilter("digits", (n) => String(n || "").replace(/\D/g, ""));

  // Netlify podaje podstrony bez ".html"; canonical i mapa strony używają tej samej formy
  cfg.addFilter("adres", (u) => String(u || "/").replace(/index\.html$/, "").replace(/\.html$/, ""));

  // Dane strukturalne firmy (schema.org). Wszystko z src/_data/site.json, więc zmiana w panelu zmienia też je.
  cfg.addFilter("firmaLd", (s, baseUrl, opis) => {
    const [kod, ...miasto] = s.siedziba_miasto.split(" ");
    const kontakt = (telefon, email, typ) => ({ "@type": "ContactPoint", contactType: typ, telephone: "+48 " + telefon, email, areaServed: "PL", availableLanguage: "pl" });
    const ld = {
      "@context": "https://schema.org", "@type": "Electrician", "@id": baseUrl + "/#firma",
      name: "Qmala", legalName: s.nazwa, description: opis, url: baseUrl + "/",
      logo: baseUrl + "/brand/logo-light.png", image: baseUrl + "/brand/og.jpg",
      telephone: "+48 " + s.telefon, email: s.email_biuro,
      address: { "@type": "PostalAddress", streetAddress: s.siedziba_ulica, postalCode: kod, addressLocality: miasto.join(" "), addressCountry: "PL" },
      areaServed: { "@type": "City", name: "Wrocław" },
      foundingDate: "1978", taxID: s.nip,
      identifier: { "@type": "PropertyValue", propertyID: "REGON", value: s.regon },
      contactPoint: [kontakt(s.telefon, s.email_biuro, "biuro"), kontakt(s.telefon_wyceny, s.email_wyceny, "wycena")],
    };
    const profile = [s.facebook, s.instagram].filter(Boolean);
    if (profile.length) ld.sameAs = profile;
    return JSON.stringify(ld).replace(/</g, "\\u003c");
  });

  // FAQ: te same pytania widać na stronie i w danych strukturalnych (FAQPage)
  cfg.addFilter("faqWybor", (lista, tylkoGlowna) => (tylkoGlowna ? lista.filter((p) => p.glowna) : lista));
  cfg.addFilter("faqLd", (lista) => JSON.stringify({
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: lista.map((p) => ({ "@type": "Question", name: p.q, acceptedAnswer: { "@type": "Answer", text: p.a } })),
  }).replace(/</g, "\\u003c"));

  cfg.addFilter("ileZdjec", (items) => items.reduce((n, i) => n + i.data.foto.length, 0));
  cfg.addFilter("lata", (items) => [...new Set(items.map((i) => i.data.rok).filter(Boolean))]);

  cfg.addCollection("realizacje", async (api) => {
    const items = api.getFilteredByGlob("src/realizacje/*.md");
    for (const it of items) {
      const list = Array.isArray(it.data.zdjecia) ? it.data.zdjecia : [];
      it.data.foto = (await Promise.all(list.map(photo))).filter(Boolean);
      it.data.znak = it.data.etykieta || it.data.rok || "";
    }
    items.sort((a, b) => (b.data.rok || 0) - (a.data.rok || 0) || a.inputPath.localeCompare(b.inputPath));
    const seen = new Set();
    for (const it of items) { it.data.pierwszy = !!it.data.rok && !seen.has(it.data.rok); seen.add(it.data.rok); }
    return items;
  });

  return { dir: { input: "src", output: "_site" }, markdownTemplateEngine: false, htmlTemplateEngine: false };
}
