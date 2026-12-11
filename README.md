# Probability Distributions — an interactive visual guide

A static website for exploring probability distributions. Each distribution has
its own page with an interactive figure, a short introduction, the mathematical
formulation, and its attributes and properties.

## What is included

- **26 distributions**
  - Discrete (7): Bernoulli, binomial, geometric, negative binomial,
    hypergeometric, Poisson, discrete uniform
  - Continuous (15): uniform, normal, log-normal, exponential, gamma, beta,
    chi-square, Student's t, F, Weibull, Cauchy, Laplace, Pareto, logistic,
    Rayleigh
  - Two-dimensional (4): bivariate normal, bivariate t, Dirichlet, trinomial
- **On every page**
  - sliders for each parameter, with the PDF/PMF and CDF updating live
  - a probability calculator with draggable bounds, and a quantile lookup
  - random sampling, with the histogram drawn over the theoretical curve
  - pinned curves, to compare up to three parameter settings with the current one
  - formulas (rendered with KaTeX), a table of attributes with current values,
    key properties, typical applications and related distributions
  - a worked example in Python (SciPy and NumPy) and, where Excel has a built-in
    function for the distribution, in Excel (Microsoft 365)
- **Two-dimensional pages** add a heat map with contours, the marginal
  distributions, and a conditional slice.
- **Tools**: a clickable map of how the distributions relate, and a central
  limit theorem demonstration.
- Light and dark themes, a mobile layout, and parameters stored in the URL so a
  particular view can be shared.
- **Two languages**: English and Simplified Chinese (简体中文). The site starts
  in the browser's language and can be switched from the header; the choice is
  remembered. In Chinese, each distribution also shows its English name, and
  search matches either.

## Run it locally

Requires Node.js 22 or later.

```bash
npm install
npm run dev        # start a development server
npm test           # run the tests
npm run build      # type-check and build the site into dist/
npm run preview    # serve the built site locally
```

## Deploy to GitHub Pages

The workflow in `.github/workflows/deploy.yml` tests, builds and publishes the
site on every push to `main`.

1. Create a repository on GitHub and push this project to its `main` branch.
2. In the repository, open **Settings → Pages** and set **Source** to
   **GitHub Actions**.
3. Push to `main` (or run the workflow by hand from the **Actions** tab).
   The site appears at `https://<user>.github.io/<repository>/`.

The build uses relative asset paths and hash-based routing, so it works under
any repository name without configuration.

## Project structure

```
src/
  math/            special functions, random number generation, numeric helpers
  distributions/   one file per distribution, plus the registry, relationships
                   and the Python / Excel examples
  i18n/            the translation layer and the English text
  components/      charts and panels
  pages/           the page for each kind of content
tests/             numerical and content checks
```

## Add a distribution

1. Create a definition in `src/distributions/continuous/`, `discrete/` or
   `bivariate/`. It holds the parameters, the density, the CDF, the summary
   statistics and the LaTeX formulas. Use an existing file as a template.
2. Register it in `src/distributions/index.ts`.
3. Add its text (name, introduction, examples, properties) to every locale in
   `src/i18n/locales/` (`en` and `zh`). If its formulas use new words inside
   `\text{…}`, add their translations to `zh/texPhrases.ts`.
4. Give it a position in `mapLayout`, and optionally some relationships, in
   `src/distributions/relationships.ts`.
5. Add its Python example, and its Excel formulas if Excel has a built-in
   function for it, to `src/distributions/usage.ts`.
6. Run `npm test`. The tests check every registered distribution automatically:
   that the density integrates to the CDF, that the stated moments match
   numerical integration, that samples have the right mean, that all formulas
   are valid LaTeX, and that no text or code example is missing.

## Add a language

All prose lives in `src/i18n/locales/`. Formulas are written once in LaTeX and
shared by every language; the few English words they contain (inside
`\text{…}`) are translated through a small dictionary.

1. Copy `src/i18n/locales/zh` to a new folder and translate the strings,
   including `texPhrases.ts`, which maps each English phrase used inside a
   formula to its translation.
2. Register the bundle in `locales` in `src/i18n/index.tsx`, and in `bundles` in
   `tests/content.test.ts`.
3. Run `npm test`. It reports any missing interface string, distribution text,
   relationship or formula phrase, and checks that translated formulas still
   render.

## Conventions used

- The geometric distribution counts trials (support 1, 2, 3, …); the negative
  binomial counts failures before the r-th success.
- The gamma distribution uses shape α and rate β; the exponential uses rate λ.
- Kurtosis is reported as excess kurtosis, and entropy in nats.
