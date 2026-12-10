# Qmala — strona firmy elektroinstalacyjnej (wersja 1)

Strona Zakładu Elektro-Instalacyjnego Wojciech Kumala (od 1978): oferta, realizacje, referencje, historia firmy i ogłoszenia o pracę. Właściciel sam dodaje realizacje i zdjęcia przez panel `/admin`, bez znajomości kodu.

> Wersja 2 powstaje w [`qmala_v2`](https://github.com/FabianAdrianW/qmala_v2).

> *EN: Website for an electrical-installation company with a Git-based CMS: the owner edits content in a web panel, each save rebuilds the static site. Eleventy, Sveltia CMS (Decap-compatible), GitHub Actions → GitHub Pages / Netlify. Zero monthly cost, no database.*

## Stack

- [Eleventy 3](https://www.11ty.dev/) (szablony Nunjucks w `src/`), `@11ty/eleventy-img` do zdjęć
- Panel treści w `src/admin/` (Git-based CMS): zapis do repo → automatyczna przebudowa
- Deploy: `.github/workflows/deploy.yml` (GitHub Pages) lub `netlify.toml` (Netlify)
- Fonty Newsreader + Geist hostowane lokalnie

## Uruchomienie

```bash
npm ci
npm start        # podgląd lokalny
npm run build    # gotowa strona w _site/
```

## Dokumentacja

- [`DESIGN.md`](DESIGN.md) — źródło prawdy dla UI (tokeny, rytm, ruch)
- [`BRAND.md`](BRAND.md) — marka
- [`WDROZENIE.md`](WDROZENIE.md) — wdrożenie, domena, logowanie do panelu, obsługa przez właściciela
